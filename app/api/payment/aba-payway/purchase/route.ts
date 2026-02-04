import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { 
  createPurchaseRequest, 
  generateTransactionId,
  getPayWayConfig,
} from '@/lib/aba-payway';
import { insertPaymentLog } from '@/lib/payments';

// Helper to normalize number-like values
function toNumberSafe(value: any): number {
  if (typeof value === 'number') return value;
  if (value == null) return 0;
  try {
    if (typeof value.toNumber === 'function') return value.toNumber();
    const n = Number(value);
    if (Number.isFinite(n)) return n;
    return parseFloat(String(value)) || 0;
  } catch {
    return parseFloat(String(value)) || 0;
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { bookingId, bookingType, returnUrl } = body;

    // Validate booking ID
    const bookingIdInt = Number(bookingId);
    if (!Number.isInteger(bookingIdInt) || bookingIdInt <= 0) {
      return NextResponse.json(
        { success: false, error: 'Invalid booking ID. Expected a positive integer.' },
        { status: 400 }
      );
    }

    if (!bookingType) {
      return NextResponse.json(
        { success: false, error: 'Booking type is required' },
        { status: 400 }
      );
    }

    // Fetch booking details based on type
    let booking: any;
    let amount: number;
    let description: string;
    let isLegacyBooking = false;

    if (bookingType === 'tour') {
      // Check both legacy 'bookings' table and newer 'booking_tours'
      let legacyBooking = await prisma.bookings.findUnique({
        where: { id: bookingIdInt },
        include: {
          tours: {
            include: { destinations: true },
          },
        },
      });

      if (legacyBooking) {
        booking = legacyBooking;
        isLegacyBooking = true;
        amount = toNumberSafe(booking.totalPrice);
        description = `Tour: ${booking.tours?.title || 'Tour'} - ${booking.tours?.destinations?.name || 'Cambodia'}`;
      } else {
        booking = await prisma.booking_tours.findUnique({
          where: { id: bookingIdInt },
          include: {
            tours: {
              include: { destinations: true },
            },
          },
        });

        if (!booking) {
          return NextResponse.json(
            { success: false, error: 'Tour booking not found' },
            { status: 404 }
          );
        }

        amount = toNumberSafe(booking.totalPrice);
        description = `Tour: ${booking.tours?.title || 'Tour'} - ${booking.tours?.destinations?.name || 'Cambodia'}`;
      }
    } else if (bookingType === 'experience') {
      booking = await prisma.booking_experiences.findUnique({
        where: { id: bookingIdInt },
        include: {
          experiences: {
            include: { destinations: true },
          },
        },
      });

      if (!booking) {
        return NextResponse.json(
          { success: false, error: 'Experience booking not found' },
          { status: 404 }
        );
      }

      amount = toNumberSafe(booking.totalPrice);
      description = `Experience: ${booking.experiences?.title || 'Experience'} - ${booking.experiences?.destinations?.name || 'Cambodia'}`;
    } else if (bookingType === 'destination') {
      booking = await prisma.booking_destinations.findUnique({
        where: { id: bookingIdInt },
        include: { destinations: true },
      });

      if (!booking) {
        return NextResponse.json(
          { success: false, error: 'Destination booking not found' },
          { status: 404 }
        );
      }

      amount = toNumberSafe(booking.totalPrice);
      description = `Destination: ${booking.destinations?.name || 'Destination'}`;
    } else {
      return NextResponse.json(
        { success: false, error: 'Invalid booking type' },
        { status: 400 }
      );
    }

    // Check if booking is already paid
    if (booking.status !== 'pending') {
      return NextResponse.json(
        { success: false, error: 'Booking is not in pending status' },
        { status: 400 }
      );
    }

    // Validate amount
    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { success: false, error: 'Invalid booking amount' },
        { status: 400 }
      );
    }

    // Generate unique transaction ID
    const transactionId = generateTransactionId();

    // Get base URL for callbacks
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 
                    (request.headers.get('origin') || 'http://localhost:3000');

    // Ensure phone number is in correct format (digits only, no +, spaces, dashes, etc.)
    const cleanPhone = (booking.phone || '')
      .replace(/[^\d]/g, '') // Remove all non-digit characters
      .replace(/^0+/, '')     // Remove leading zeros
      .substring(0, 15) ||    // Limit to 15 digits
      '855123456789';         // Default if still empty

    // Validate and clean email
    const cleanEmail = (booking.email || 'guest@example.com').trim();

    // Validate and clean names (no numbers or special chars)
    const cleanFirstName = (booking.firstName || 'Guest')
      .replace(/[^a-zA-Z\s]/g, '')
      .substring(0, 20) || 'Guest';
    
    const cleanLastName = (booking.lastName || 'User')
      .replace(/[^a-zA-Z\s]/g, '')
      .substring(0, 20) || 'User';

    // Create ABA PayWay purchase request
    const result = await createPurchaseRequest({
      transactionId,
      amount,
      currency: 'USD',
      firstName: cleanFirstName,
      lastName: cleanLastName,
      email: cleanEmail,
      phone: cleanPhone,
      items: description,
      returnUrl: returnUrl || `${baseUrl}/checkout/success?bookingId=${bookingId}&type=${bookingType}&tran_id=${transactionId}`,
      cancelUrl: `${baseUrl}/checkout/${bookingId}?type=${bookingType}&cancelled=true`,
      continueSuccessUrl: `${baseUrl}/checkout/success?bookingId=${bookingId}&type=${bookingType}&tran_id=${transactionId}`,
      returnParams: JSON.stringify({ bookingId, bookingType }),
      custom_fields: {
        booking_id: String(bookingId),
        booking_type: bookingType,
      },
    });

    if (!result.success || !result.data) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to create payment request' },
        { status: 500 }
      );
    }

    // Debug logging (remove in production)
    console.log('✅ ABA PayWay request created:', {
      transactionId,
      amount,
      description,
      formDataKeys: Object.keys(result.data.formData),
      checkoutUrl: result.data.checkoutUrl,
      cleanedData: {
        firstName: cleanFirstName,
        lastName: cleanLastName,
        email: cleanEmail,
        phone: cleanPhone,
      },
    });

    // Save payment record to database
    if (bookingType === 'tour' && isLegacyBooking) {
      await prisma.payments.create({
        data: {
          bookingId: bookingIdInt,
          userId: booking.userId || null,
          amount,
          currency: 'USD',
          paymentMethod: 'aba_payway',
          transactionId,
          status: 'pending',
          gatewayResponse: {
            provider: 'aba_payway',
            checkoutUrl: result.data.checkoutUrl,
            ...result.data.formData,
          },
        },
      });
    }

    // Log the payment attempt
    try {
      await insertPaymentLog({
        bookingId: bookingIdInt,
        bookingType,
        amount,
        currency: 'USD',
        paymentMethod: 'aba_payway',
        transactionId,
        status: 'pending',
        gatewayResponse: {
          provider: 'aba_payway',
          sandbox: getPayWayConfig().isSandbox,
        },
      });
    } catch (logErr) {
      console.warn('Failed to insert payment log:', logErr);
    }

    return NextResponse.json({
      success: true,
      data: {
        transactionId,
        checkoutUrl: result.data.checkoutUrl,
        formData: result.data.formData,
        amount,
        currency: 'USD',
        description,
        isSandbox: getPayWayConfig().isSandbox,
      },
    });
  } catch (error: any) {
    console.error('Error creating ABA PayWay payment:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create payment' },
      { status: 500 }
    );
  }
}
