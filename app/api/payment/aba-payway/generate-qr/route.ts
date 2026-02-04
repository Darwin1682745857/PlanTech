/**
 * ABA PayWay QR Code Generation API
 * 
 * This endpoint generates a QR code that users can scan with their banking app
 * to complete payment. Supports KHQR, ABA Pay, WeChat, and Alipay.
 */

import { NextRequest, NextResponse } from 'next/server';
import { generatePayWayQR, generateTransactionId } from '@/lib/aba-payway';
import { prisma } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { bookingId, bookingType, paymentOption = 'abapay_khqr' } = body;

    if (!bookingId || !bookingType) {
      return NextResponse.json({
        success: false,
        error: 'Missing required parameters: bookingId and bookingType',
      }, { status: 400 });
    }

    // Get booking details from database
    let booking = null;
    let amount = 0;
    let itemDescription = '';

    switch (bookingType) {
      case 'tour':
        booking = await prisma.booking_tours.findUnique({
          where: { id: parseInt(bookingId) },
          include: { tours: true },
        });
        if (booking) {
          amount = Number(booking.totalPrice);
          itemDescription = `Tour: ${booking.tours?.title || 'Cambodia Tour'}`;
        }
        break;

      case 'experience':
        booking = await prisma.booking_experiences.findUnique({
          where: { id: parseInt(bookingId) },
          include: { experiences: true },
        });
        if (booking) {
          amount = Number(booking.totalPrice);
          itemDescription = `Experience: ${booking.experiences?.title || 'Cambodia Experience'}`;
        }
        break;

      case 'destination':
        booking = await prisma.booking_destinations.findUnique({
          where: { id: parseInt(bookingId) },
          include: { destinations: true },
        });
        if (booking) {
          amount = Number(booking.totalPrice);
          itemDescription = `Destination: ${booking.destinations?.name || 'Cambodia Destination'}`;
        }
        break;

      default:
        return NextResponse.json({
          success: false,
          error: `Invalid booking type: ${bookingType}`,
        }, { status: 400 });
    }

    if (!booking) {
      return NextResponse.json({
        success: false,
        error: `Booking not found: ${bookingType} #${bookingId}`,
      }, { status: 404 });
    }

    // Validate amount
    if (!amount || amount <= 0) {
      return NextResponse.json({
        success: false,
        error: 'Invalid booking amount',
      }, { status: 400 });
    }

    // Extract customer details
    const firstName = (booking.firstName || 'Customer').replace(/[^a-zA-Z\s]/g, '') || 'Customer';
    const lastName = (booking.lastName || 'Guest').replace(/[^a-zA-Z\s]/g, '') || 'Guest';
    const email = booking.email || 'customer@example.com';
    // Clean phone number - remove all non-digits
    let phone = (booking.phone || '0123456789').replace(/[^\d]/g, '');
    // Remove country code if it starts with 855
    if (phone.startsWith('855')) {
      phone = phone.substring(3);
    }
    // Ensure it starts with 0 for Cambodia numbers
    if (!phone.startsWith('0') && phone.length < 10) {
      phone = '0' + phone;
    }

    // Generate unique transaction ID
    const transactionId = generateTransactionId();

    // Generate the QR code
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    const returnUrl = `${baseUrl}/checkout/success?bookingId=${bookingId}&type=${bookingType}`;

    console.log('🎯 Generating QR code:', {
      transactionId,
      amount,
      bookingId,
      bookingType,
      paymentOption,
      customerName: `${firstName} ${lastName}`,
    });

    const qrResult = await generatePayWayQR({
      transactionId,
      amount,
      currency: 'USD',
      firstName,
      lastName,
      email,
      phone,
      items: itemDescription,
      paymentOption,
      returnUrl,
    });

    if (!qrResult.success) {
      console.error('❌ QR generation failed:', qrResult.error);
      return NextResponse.json({
        success: false,
        error: qrResult.error || 'Failed to generate QR code',
      }, { status: 500 });
    }

    // Update booking with transaction ID
    const updateData = {
      status: 'pending_payment',
    };

    switch (bookingType) {
      case 'tour':
        await prisma.booking_tours.update({
          where: { id: parseInt(bookingId) },
          data: updateData,
        });
        break;
      case 'experience':
        await prisma.booking_experiences.update({
          where: { id: parseInt(bookingId) },
          data: updateData,
        });
        break;
      case 'destination':
        await prisma.booking_destinations.update({
          where: { id: parseInt(bookingId) },
          data: updateData,
        });
        break;
    }

    console.log('✅ QR code generated successfully:', {
      transactionId,
      hasQrImage: !!qrResult.data?.qrImage,
      hasQrString: !!qrResult.data?.qrString,
    });

    return NextResponse.json({
      success: true,
      data: {
        transactionId: qrResult.data?.transactionId,
        qrString: qrResult.data?.qrString,
        qrImage: qrResult.data?.qrImage,
        abapayDeeplink: qrResult.data?.abapayDeeplink,
        amount: qrResult.data?.amount,
        currency: qrResult.data?.currency,
        expiresAt: qrResult.data?.expiresAt,
        bookingId,
        bookingType,
      },
    });

  } catch (error: any) {
    console.error('❌ QR generation API error:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Internal server error',
    }, { status: 500 });
  }
}
