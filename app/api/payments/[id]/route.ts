import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') // 'destination', 'tour', or 'experience'
    const { id: paramId } = await params
    const id = parseInt(paramId, 10)

    if (isNaN(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid booking ID' },
        { status: 400 }
      )
    }

    // For now, since payment is linked to old bookings table,
    // we check if this is from a new booking table or old
    // The admin bookings page should handle missing payments gracefully
    
    // Try to find payment from legacy bookings first
    const payment = await prisma.payments.findUnique({
      where: { bookingId: id },
    })

    if (payment) {
      return NextResponse.json({
        success: true,
        payment: {
          id: payment.id,
          status: payment.status,
          amount: payment.amount,
          currency: payment.currency,
          paymentMethod: payment.paymentMethod,
          transactionId: payment.transactionId,
          paidAt: payment.paidAt,
          createdAt: payment.createdAt,
        },
      })
    }

    // No payment found - this is expected for new booking types
    // Return success with null payment to avoid errors
    return NextResponse.json({
      success: true,
      payment: null,
    })
  } catch (error) {
    console.error('Error fetching payment:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch payment' },
      { status: 500 }
    )
  }
}
