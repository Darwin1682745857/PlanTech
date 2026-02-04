import { NextResponse } from 'next/server';
import Stripe from 'stripe';

function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error('Stripe secret key not configured (STRIPE_SECRET_KEY).');
  return new Stripe(key, {});
}

export async function GET(request: Request) {
  try {
    // Only allow verification in development to avoid exposing account info in production
    if (process.env.NODE_ENV !== 'development') {
      return NextResponse.json({ error: 'Not allowed' }, { status: 403 });
    }

    const stripe = getStripe();

    // Retrieve basic account information to validate the key
    const account = await stripe.accounts.retrieve();

    return NextResponse.json({
      success: true,
      account: {
        id: account.id,
        email: account.email || null,
        country: account.country || null,
        business_type: (account as any).business_type || null,
      },
    });
  } catch (err: any) {
    console.error('Stripe verification failed:', err?.message || err);
    return NextResponse.json({ success: false, error: err?.message || String(err) }, { status: 500 });
  }
}