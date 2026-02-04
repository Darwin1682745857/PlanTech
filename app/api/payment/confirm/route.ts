import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import Stripe from 'stripe';

const prisma = new PrismaClient();

// Helper to normalize number-like values
function toNumberSafe(value: any): number {
  if (typeof value === 'number') return value
  if (value == null) return 0
  try {
    if (typeof value.toNumber === 'function') return value.toNumber()
    const n = Number(value)
    if (Number.isFinite(n)) return n
    return parseFloat(String(value)) || 0
  } catch {
    return parseFloat(String(value)) || 0
  }
}

function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error('Stripe secret key not configured (STRIPE_SECRET_KEY).');
  return new Stripe(key, {});
}

// Helper function to send booking confirmation email
async function sendBookingConfirmation(
  customerEmail: string,
  customerName: string,
  bookingDetails: string,
  bookingId: string,
  amount: number
) {
  // This would integrate with your email service (SendGrid, AWS SES, etc.)
  console.log(`📧 Sending confirmation email to ${customerEmail}`);
  console.log(`Booking ID: ${bookingId}`);
  console.log(`Amount: $${amount}`);
  console.log(`Details: ${bookingDetails}`);
  // TODO: Implement actual email sending
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { paymentIntentId, bookingId, bookingType } = body;

    if (!paymentIntentId || !bookingId || !bookingType) {
      return NextResponse.json(
        { error: 'Payment intent ID, booking ID, and type are required' },
        { status: 400 }
      );
    }

    // Ensure bookingId is integer for Prisma
    const bookingIdInt = Number(bookingId);
    if (!Number.isInteger(bookingIdInt) || bookingIdInt <= 0) {
      return NextResponse.json({ error: 'Invalid booking ID. Expected a positive integer.' }, { status: 400 });
    }

    // Initialize Stripe client
    let stripeClient: Stripe;
    try {
      stripeClient = getStripe();
    } catch (err: any) {
      console.error('Stripe initialization error:', err?.message || err);
      return NextResponse.json({ error: 'Stripe not configured. Set STRIPE_SECRET_KEY.' }, { status: 500 });
    }

    // Verify payment with Stripe
    const paymentIntent = await stripeClient.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status !== 'succeeded') {
      return NextResponse.json(
        { error: 'Payment has not been completed', status: paymentIntent.status },
        { status: 400 }
      );
    }

    // Get booking details
    let booking: any;
    let tableName: string;

    let isLegacyBooking = false

    if (bookingType === 'tour') {
      // Prefer legacy booking row if present (backwards compatibility)
      const legacy = await prisma.bookings.findUnique({ where: { id: bookingIdInt } })
      if (legacy) {
        booking = legacy
        tableName = 'bookings'
        isLegacyBooking = true
      } else {
        booking = await prisma.booking_tours.findUnique({
          where: { id: bookingIdInt },
          include: {
            tours: {
              include: {
                destinations: true,
              },
            },
          },
        })
        tableName = 'booking_tours'
      }
    } else if (bookingType === 'experience') {
      booking = await prisma.booking_experiences.findUnique({
        where: { id: bookingIdInt },
        include: {
          experiences: {
            include: {
              destinations: true,
            },
          },
        },
      });
      tableName = 'booking_experiences';
    } else if (bookingType === 'destination') {
      booking = await prisma.booking_destinations.findUnique({
        where: { id: bookingIdInt },
        include: {
          destinations: true,
        },
      });
      tableName = 'booking_destinations';
    } else {
      return NextResponse.json(
        { error: 'Invalid booking type' },
        { status: 400 }
      );
    }

    if (!booking) {
      return NextResponse.json(
        { error: 'Booking not found' },
        { status: 404 }
      );
    }

    // Create payment record and update booking status in transaction
    let result: any = null;

    if (bookingType === 'tour') {
      if (isLegacyBooking) {
        // Legacy booking record exists in 'bookings' table - create payment and update legacy booking
        result = await prisma.$transaction(async (tx) => {
          const payment = await tx.payments.create({
            data: {
              bookingId: bookingIdInt,
              amount: toNumberSafe(booking.totalPrice),
              currency: 'USD',
              paymentMethod: paymentIntent.payment_method_types[0] || 'card',
              transactionId: paymentIntent.id,
              status: 'completed',
              gatewayResponse: paymentIntent as any,
            },
          });

          const updatedBooking = await tx.bookings.update({
            where: { id: bookingIdInt },
            data: { status: 'confirmed' },
          });

          return { payment, updatedBooking };
        });
      } else {
        // New-style tour booking (booking_tours) - update the booking and log the payment (no payments FK)
        result = await prisma.$transaction(async (tx) => {
          const updatedBooking = await tx.booking_tours.update({
            where: { id: bookingIdInt },
            data: { status: 'confirmed' },
          });

          await tx.activity_logs.create({
            data: {
              action: 'payment_confirmed',
              entity: 'booking_tours',
              entityId: bookingIdInt,
              details: {
                paymentProvider: 'stripe',
                paymentIntentId: paymentIntent.id,
                amount: toNumberSafe(booking.totalPrice),
                bookingType,
              },
            },
          });

          return { payment: null, updatedBooking };
        });
      }
    } else {
      // For experience/destination bookings we update the booking status but avoid creating a payments record
      result = await prisma.$transaction(async (tx) => {
        let updatedBooking;
        if (bookingType === 'experience') {
          updatedBooking = await tx.booking_experiences.update({
            where: { id: bookingIdInt },
            data: { status: 'confirmed' },
          });
        } else {
          updatedBooking = await tx.booking_destinations.update({
            where: { id: bookingIdInt },
            data: { status: 'confirmed' },
          });
        }

        // Log payment verification details to activity_logs for auditability (no FK to payments table)
        await tx.activity_logs.create({
          data: {
            action: 'payment_confirmed',
            entity: 'booking',
            entityId: bookingIdInt,
            details: {
              paymentProvider: 'stripe',
              paymentIntentId: paymentIntent.id,
              amount: toNumberSafe(booking.totalPrice),
              bookingType,
            },
          },
        });

        // Also insert a payment_logs row for unified visibility across booking types
        try {
          const { insertPaymentLog } = await import('@/lib/payments');
          await insertPaymentLog({
            bookingId: bookingIdInt,
            bookingType,
            amount: toNumberSafe(booking.totalPrice),
            currency: 'USD',
            paymentMethod: paymentIntent.payment_method_types[0] || 'card',
            transactionId: paymentIntent.id,
            status: 'completed',
            gatewayResponse: paymentIntent,
          });
        } catch (err) {
          console.warn('Failed to insert payment log during confirm for non-legacy booking:', err);
        }

        return { payment: null, updatedBooking };
      });
    }

    // Send confirmation email
    const bookingDescription = bookingType === 'tour'
      ? `${booking.tours?.title || ''} - ${booking.tours?.destinations?.name || 'Cambodia'}`
      : bookingType === 'experience'
      ? `${booking.experiences?.title || ''} - ${booking.experiences?.destinations?.name || 'Cambodia'}`
      : `${booking.destinations?.name || ''}`;

    await sendBookingConfirmation(
      booking.email,
      `${booking.firstName || ''} ${booking.lastName || ''}`.trim(),
      bookingDescription,
      String(bookingIdInt),
      toNumberSafe(booking.totalPrice)
    );

    return NextResponse.json({
      success: true,
      message: 'Payment confirmed and booking updated',
      payment: result.payment,
      bookings: result.updatedBooking,
    });
  } catch (error: any) {
    console.error('Error confirming payment:', error);
    return NextResponse.json(
      { error: 'Failed to confirm payment', details: error.message },
      { status: 500 }
    );
  }
}
