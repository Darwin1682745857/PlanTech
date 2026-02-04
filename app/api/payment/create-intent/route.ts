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
  // Instantiate without a hard-coded apiVersion to avoid TypeScript literal mismatch
  return new Stripe(key, {});
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    let { bookingId, bookingType } = body;

    // Ensure bookingId is an integer (Prisma expects Int)
    const bookingIdInt = Number(bookingId);
    if (!Number.isInteger(bookingIdInt) || bookingIdInt <= 0) {
      return NextResponse.json(
        { error: 'Invalid booking ID. Expected a positive integer.' },
        { status: 400 }
      );
    }

    if (!bookingType) {
      return NextResponse.json(
        { error: 'Booking type is required' },
        { status: 400 }
      );
    }

    // Fetch booking details based on type
    let booking: any;
    let amount: number;
    let description: string;

    if (bookingType === 'tour') {
      booking = await prisma.booking_tours.findUnique({
        where: { id: bookingIdInt },
        include: {
          tours: {
            include: {
              destinations: true,
            },
          },
        },
      });

      if (!booking) {
        return NextResponse.json(
          { error: 'Tour booking not found' },
          { status: 404 }
        );
      }

      amount = toNumberSafe(booking.totalPrice);
      description = `Tour: ${booking.tours.title} - ${booking.tours.destinations?.name || 'Cambodia'}`;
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

      if (!booking) {
        return NextResponse.json(
          { error: 'Experience booking not found' },
          { status: 404 }
        );
      }

      amount = toNumberSafe(booking.totalPrice);
      description = `Experience: ${booking.experiences?.title || 'Experience'} - ${booking.experiences?.destinations?.name || 'Cambodia'}`;
    } else if (bookingType === 'destination') {
      booking = await prisma.booking_destinations.findUnique({
        where: { id: bookingIdInt },
        include: {
          destinations: true,
        },
      });

      if (!booking) {
        return NextResponse.json(
          { error: 'Destination booking not found' },
          { status: 404 }
        );
      }

      amount = toNumberSafe(booking.totalPrice);
      description = `Destination: ${booking.destinations.name}`;
    } else {
      return NextResponse.json(
        { error: 'Invalid booking type' },
        { status: 400 }
      );
    }

    // Check if booking is already paid
    if (booking.status !== 'pending') {
      return NextResponse.json(
        { error: 'Booking is not in pending status' },
        { status: 400 }
      );
    }

    // Convert amount to cents (Stripe requires smallest currency unit)
    const amountInCents = Math.round(amount * 100);

    // Validate amount
    if (!Number.isFinite(amount) || amount <= 0) {
      console.error('Invalid booking amount', { bookingId, bookingType, amount });
      return NextResponse.json(
        { error: 'Invalid booking amount', details: `Amount must be a positive number, got: ${amount}` },
        { status: 400 }
      );
    }

    // Create Stripe payment intent (ensure Stripe secret key present)
    let stripeClient: Stripe;
    try {
      stripeClient = getStripe();
    } catch (err: any) {
      console.error('Stripe initialization error:', err?.message || err);
      return NextResponse.json({ error: 'Stripe not configured. Set STRIPE_SECRET_KEY.' }, { status: 500 });
    }

    try {
      const paymentIntent = await stripeClient.paymentIntents.create({
        amount: amountInCents,
        currency: 'usd',
        description,
        metadata: {
          bookingId: String(bookingId),
          bookingType,
          customerName: `${booking.firstName || ''} ${booking.lastName || ''}`.trim(),
          customerEmail: booking.email,
        },
        automatic_payment_methods: {
          enabled: true,
        },
      });

      return NextResponse.json({
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
        amount: amount,
        currency: 'USD',
        description,
      });
    } catch (stripeErr: any) {
      console.error('Stripe create payment intent error:', stripeErr);
      // Return helpful error message in development, but still include a friendly message in production
      const safeMessage = stripeErr?.message || 'Stripe API error while creating payment intent';
      const details = process.env.NODE_ENV === 'development' ? (stripeErr?.raw || stripeErr) : undefined;
      return NextResponse.json({ error: `Stripe error: ${safeMessage}`, details }, { status: 502 });
    }
  } catch (error: any) {
    console.error('Error creating payment intent:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to create payment intent', details: error?.stack || null },
      { status: 500 }
    );
  }
}
