import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import QRCode from 'qrcode'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { bookingId, amount, currency = 'KHR', bookingType = 'tour' } = body

    if (!bookingId || !amount) {
      return NextResponse.json({ success: false, error: 'Missing bookingId or amount' }, { status: 400 })
    }

    // Validate booking exists for the provided type
    const numericBookingId = Number(bookingId)
    if (Number.isNaN(numericBookingId)) {
      return NextResponse.json({ success: false, error: 'Invalid bookingId' }, { status: 400 })
    }

    let bookingExists = false
    let isLegacyBooking = false

    if (bookingType === 'tour') {
      // Accept both legacy 'bookings' table and newer 'booking_tours'
      const legacy = await prisma.bookings.findUnique({ where: { id: numericBookingId } })
      const newTour = await prisma.booking_tours.findUnique({ where: { id: numericBookingId } })
      bookingExists = !!(legacy || newTour)
      isLegacyBooking = !!legacy
    } else if (bookingType === 'experience') {
      bookingExists = !!(await prisma.booking_experiences.findUnique({ where: { id: numericBookingId } }))
    } else if (bookingType === 'destination') {
      bookingExists = !!(await prisma.booking_destinations.findUnique({ where: { id: numericBookingId } }))
    } else {
      return NextResponse.json({ success: false, error: `Invalid bookingType: ${bookingType}` }, { status: 400 })
    }

    if (!bookingExists) {
      return NextResponse.json({ success: false, error: 'Booking not found for provided bookingId/type' }, { status: 404 })
    }

    // Generate a sandbox transaction id
    const txId = typeof crypto !== 'undefined' && typeof (crypto as any).randomUUID === 'function'
      ? (crypto as any).randomUUID()
      : Math.random().toString(36).slice(2, 12)

    // Build a sandbox payload (real integration should follow EMV/KHQR spec)
    const payloadObj = {
      provider: 'bakong-sandbox',
      amount: Number(amount),
      currency,
      bookingId: String(bookingId),
      bookingType,
      transactionId: txId,
      issuedAt: new Date().toISOString(),
    }

    const payload = JSON.stringify(payloadObj)

    // Generate QR code data URL
    const dataUrl = await QRCode.toDataURL(payload)

    // Save a payments record only for legacy 'bookings' entries which the payments table supports
    let payment: any = null
    if (bookingType === 'tour' && isLegacyBooking) {
      payment = await prisma.payments.create({
        data: {
          bookingId: numericBookingId,
          userId: null,
          amount: Number(amount),
          currency,
          paymentMethod: 'bakong_khqr',
          transactionId: txId,
          status: 'pending',
          gatewayResponse: payloadObj,
        },
      })

      // also add a payment log for auditing
      try {
        const { insertPaymentLog } = await import('@/lib/payments');
        await insertPaymentLog({
          bookingId: numericBookingId,
          bookingType,
          amount: Number(amount),
          currency,
          paymentMethod: 'bakong_khqr',
          transactionId: txId,
          status: 'pending',
          gatewayResponse: payloadObj,
        });
      } catch (err) {
        console.warn('Failed to insert payment log after creating payments row:', err);
      }
    } else {
      // For experience/destination or new-style tour bookings we avoid creating a payments row to prevent FK errors.
      // Instead create a payment_logs entry for observability.
      console.warn(`KHQR created for booking type=${bookingType} (legacyBooking=${isLegacyBooking}); payments row not created to avoid FK error.`)
      try {
        const { insertPaymentLog } = await import('@/lib/payments');
        await insertPaymentLog({
          bookingId: isNaN(numericBookingId) ? null : numericBookingId,
          bookingType,
          amount: Number(amount),
          currency,
          paymentMethod: 'bakong_khqr',
          transactionId: txId,
          status: 'pending',
          gatewayResponse: payloadObj,
        });
      } catch (err) {
        console.warn('Failed to insert payment log for non-legacy booking:', err);
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        qrDataUrl: dataUrl,
        transactionId: txId,
        paymentId: payment?.id || null,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(), // 15 minutes
      },
    })
  } catch (error) {
    console.error('Error creating KHQR:', error)
    return NextResponse.json({ success: false, error: 'Failed to create KHQR' }, { status: 500 })
  }
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const txId = url.searchParams.get('transactionId')

    if (!txId) {
      return NextResponse.json({ success: false, error: 'Missing transactionId' }, { status: 400 })
    }

    const payment = await prisma.payments.findUnique({ where: { transactionId: txId } })

    // If no payments record exists (e.g., non-tour booking), return a pending status and null payment
    if (!payment) {
      return NextResponse.json({ success: true, data: { status: 'pending', payment: null } })
    }

    return NextResponse.json({ success: true, data: { status: payment.status, payment } })
  } catch (error) {
    console.error('Error checking KHQR status:', error)
    return NextResponse.json({ success: false, error: 'Failed to check status' }, { status: 500 })
  }
}
