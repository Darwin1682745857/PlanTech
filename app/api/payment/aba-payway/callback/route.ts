import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { parsePushbackData, mapPayWayStatus } from '@/lib/aba-payway';
import { insertPaymentLog } from '@/lib/payments';

/**
 * ABA PayWay Callback/Pushback Handler
 * 
 * This endpoint receives payment notifications from ABA PayWay
 * when a transaction status changes (approved, declined, etc.)
 */
export async function POST(request: NextRequest) {
  try {
    // Parse form data or JSON body
    let data: Record<string, any>;
    
    const contentType = request.headers.get('content-type') || '';
    
    if (contentType.includes('application/x-www-form-urlencoded') || contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      data = Object.fromEntries(formData.entries());
    } else {
      data = await request.json();
    }

    console.log('ABA PayWay callback received:', JSON.stringify(data, null, 2));

    // Parse and validate the pushback data
    const parsed = parsePushbackData(data);

    if (!parsed.valid) {
      console.error('Invalid ABA PayWay callback:', parsed.error);
      return NextResponse.json(
        { success: false, error: parsed.error },
        { status: 400 }
      );
    }

    const { transactionId, status, amount, apv } = parsed;
    const internalStatus = mapPayWayStatus(status!);

    // Find the payment record
    let payment = await prisma.payments.findUnique({
      where: { transactionId },
      include: { bookings: true },
    });

    // Extract booking info from return_params if available
    let bookingId: number | null = null;
    let bookingType: string = 'tour';

    if (data.return_params) {
      try {
        const returnParams = JSON.parse(data.return_params);
        bookingId = Number(returnParams.bookingId) || null;
        bookingType = returnParams.bookingType || 'tour';
      } catch (e) {
        console.warn('Failed to parse return_params:', e);
      }
    }

    // Update payment record if exists
    if (payment) {
      await prisma.payments.update({
        where: { id: payment.id },
        data: {
          status: internalStatus,
          paidAt: internalStatus === 'completed' ? new Date() : null,
          gatewayResponse: {
            ...((payment.gatewayResponse as object) || {}),
            callback_status: status,
            callback_apv: apv,
            callback_amount: amount,
            callback_received_at: new Date().toISOString(),
          },
        },
      });

      // Update booking status if payment succeeded
      if (internalStatus === 'completed' && payment.bookingId) {
        await prisma.bookings.update({
          where: { id: payment.bookingId },
          data: { status: 'confirmed' },
        });
      }

      bookingId = bookingId || payment.bookingId;
    }

    // If no payment record found, try to find by custom fields
    if (!payment && bookingId && bookingType) {
      // Update the appropriate booking table based on type
      if (bookingType === 'tour') {
        // Try booking_tours first
        const tourBooking = await prisma.booking_tours.findUnique({
          where: { id: bookingId },
        });

        if (tourBooking && internalStatus === 'completed') {
          await prisma.booking_tours.update({
            where: { id: bookingId },
            data: { status: 'confirmed' },
          });
        }
      } else if (bookingType === 'experience') {
        const expBooking = await prisma.booking_experiences.findUnique({
          where: { id: bookingId },
        });

        if (expBooking && internalStatus === 'completed') {
          await prisma.booking_experiences.update({
            where: { id: bookingId },
            data: { status: 'confirmed' },
          });
        }
      } else if (bookingType === 'destination') {
        const destBooking = await prisma.booking_destinations.findUnique({
          where: { id: bookingId },
        });

        if (destBooking && internalStatus === 'completed') {
          await prisma.booking_destinations.update({
            where: { id: bookingId },
            data: { status: 'confirmed' },
          });
        }
      }
    }

    // Log the callback
    try {
      await insertPaymentLog({
        bookingId,
        bookingType,
        amount: amount || 0,
        currency: 'USD',
        paymentMethod: 'aba_payway',
        transactionId: transactionId!,
        status: internalStatus,
        gatewayResponse: {
          callback_type: 'pushback',
          raw_status: status,
          apv,
          raw_data: data,
        },
      });
    } catch (logErr) {
      console.warn('Failed to insert callback payment log:', logErr);
    }

    // Return success response (ABA PayWay expects a specific response)
    return NextResponse.json({
      success: true,
      status: 'OK',
      message: 'Callback processed successfully',
    });
  } catch (error: any) {
    console.error('Error processing ABA PayWay callback:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to process callback' },
      { status: 500 }
    );
  }
}

// Also support GET for return URL redirects
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const params = Object.fromEntries(url.searchParams.entries());

  console.log('ABA PayWay return redirect:', params);

  // Extract transaction info
  const transactionId = params.tran_id;
  const status = params.status;

  if (!transactionId) {
    return NextResponse.redirect(new URL('/checkout?error=missing_transaction', request.url));
  }

  // Find booking info from return_params or payment record
  let bookingId = params.bookingId;
  let bookingType = params.type || 'tour';

  if (params.return_params) {
    try {
      const returnParams = JSON.parse(params.return_params);
      bookingId = bookingId || returnParams.bookingId;
      bookingType = returnParams.bookingType || bookingType;
    } catch (e) {
      console.warn('Failed to parse return_params:', e);
    }
  }

  // If payment successful, redirect to success page
  if (status === '0' || status === 'APPROVED') {
    const successUrl = new URL('/checkout/success', request.url);
    successUrl.searchParams.set('bookingId', bookingId || '');
    successUrl.searchParams.set('type', bookingType);
    successUrl.searchParams.set('tran_id', transactionId);
    successUrl.searchParams.set('payment_method', 'aba_payway');
    return NextResponse.redirect(successUrl);
  }

  // Otherwise redirect back to checkout with error
  const checkoutUrl = new URL(`/checkout/${bookingId || ''}`, request.url);
  checkoutUrl.searchParams.set('type', bookingType);
  checkoutUrl.searchParams.set('error', 'payment_failed');
  checkoutUrl.searchParams.set('status', status || 'unknown');
  return NextResponse.redirect(checkoutUrl);
}
