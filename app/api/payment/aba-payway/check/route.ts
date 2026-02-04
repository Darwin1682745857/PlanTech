import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { checkTransactionStatus, mapPayWayStatus } from '@/lib/aba-payway';
import { insertPaymentLog } from '@/lib/payments';

/**
 * Check ABA PayWay Transaction Status
 * 
 * This endpoint checks the status of a transaction with ABA PayWay
 * and updates the local payment/booking record accordingly.
 */
export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const transactionId = url.searchParams.get('tran_id') || url.searchParams.get('transactionId');
    const bookingId = url.searchParams.get('bookingId');
    const bookingType = url.searchParams.get('type') || 'tour';

    if (!transactionId) {
      return NextResponse.json(
        { success: false, error: 'Transaction ID is required' },
        { status: 400 }
      );
    }

    // Check transaction status with ABA PayWay API
    const payWayResponse = await checkTransactionStatus(transactionId);

    console.log('ABA PayWay check status response:', payWayResponse);

    // Map to internal status
    const internalStatus = mapPayWayStatus(payWayResponse.payment_status || String(payWayResponse.status));

    // Find and update payment record
    let payment = await prisma.payments.findUnique({
      where: { transactionId },
    });

    const numericBookingId = bookingId ? Number(bookingId) : null;

    if (payment) {
      // Update payment record with latest status
      await prisma.payments.update({
        where: { id: payment.id },
        data: {
          status: internalStatus,
          paidAt: internalStatus === 'completed' ? new Date() : payment.paidAt,
          gatewayResponse: {
            ...((payment.gatewayResponse as Record<string, unknown>) || {}),
            last_check_response: JSON.parse(JSON.stringify(payWayResponse)),
            last_checked_at: new Date().toISOString(),
          },
        },
      });

      // Update booking status if payment is completed
      if (internalStatus === 'completed' && payment.bookingId) {
        await prisma.bookings.update({
          where: { id: payment.bookingId },
          data: { status: 'confirmed' },
        });
      }
    } else if (numericBookingId && internalStatus === 'completed') {
      // If no payment record but we have booking ID, update the appropriate booking table
      if (bookingType === 'tour') {
        await prisma.booking_tours.update({
          where: { id: numericBookingId },
          data: { status: 'confirmed' },
        }).catch(() => {
          // Try legacy bookings table
          return prisma.bookings.update({
            where: { id: numericBookingId },
            data: { status: 'confirmed' },
          });
        });
      } else if (bookingType === 'experience') {
        await prisma.booking_experiences.update({
          where: { id: numericBookingId },
          data: { status: 'confirmed' },
        }).catch(console.warn);
      } else if (bookingType === 'destination') {
        await prisma.booking_destinations.update({
          where: { id: numericBookingId },
          data: { status: 'confirmed' },
        }).catch(console.warn);
      }
    }

    // Log the status check
    try {
      await insertPaymentLog({
        bookingId: numericBookingId,
        bookingType,
        amount: payWayResponse.amount || 0,
        currency: 'USD',
        paymentMethod: 'aba_payway',
        transactionId,
        status: internalStatus,
        gatewayResponse: {
          check_type: 'manual_verification',
          payway_response: payWayResponse,
        },
      });
    } catch (logErr) {
      console.warn('Failed to insert status check log:', logErr);
    }

    return NextResponse.json({
      success: true,
      data: {
        transactionId,
        status: internalStatus,
        payWayStatus: payWayResponse.payment_status || payWayResponse.status,
        amount: payWayResponse.amount,
        apv: payWayResponse.apv,
        datetime: payWayResponse.datetime,
        description: payWayResponse.description,
        bookingUpdated: internalStatus === 'completed',
      },
    });
  } catch (error: any) {
    console.error('Error checking ABA PayWay status:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to check transaction status' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  // Support POST method too for flexibility
  const body = await request.json();
  const url = new URL(request.url);
  
  // Add body params to URL for GET handler
  if (body.transactionId) url.searchParams.set('transactionId', body.transactionId);
  if (body.tran_id) url.searchParams.set('tran_id', body.tran_id);
  if (body.bookingId) url.searchParams.set('bookingId', body.bookingId);
  if (body.type) url.searchParams.set('type', body.type);

  // Create a new request with updated URL
  const newRequest = new NextRequest(url, { method: 'GET' });
  return GET(newRequest);
}
