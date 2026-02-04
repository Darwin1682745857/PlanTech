import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { sendBookingConfirmation } from '@/lib/email'

interface Params {
  params: {
    id: string
  }
}

// GET: Get a single destination booking
export async function GET(request: Request, { params }: Params) {
  try {
    const bookingId = parseInt(params.id)

    const booking = await prisma.booking_destinations.findUnique({
      where: { id: bookingId },
      include: {
        destinations: {
          select: {
            id: true,
            name: true,
            location: true,
            image: true,
            price: true,
          },
        },
        users: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    })

    if (!booking) {
      return NextResponse.json(
        { success: false, error: 'Booking not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: booking,
    })
  } catch (error) {
    console.error('Error fetching bookings:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch booking' },
      { status: 500 }
    )
  }
}

// PUT: Update destination booking (status, details)
export async function PUT(request: Request, { params }: Params) {
  try {
    const bookingId = parseInt(params.id)
    const body = await request.json()
    const { status, sendEmail } = body

    // Get existing booking
    const existingBooking = await prisma.booking_destinations.findUnique({
      where: { id: bookingId },
      include: {
        destinations: true,
      },
    })

    if (!existingBooking) {
      return NextResponse.json(
        { success: false, error: 'Booking not found' },
        { status: 404 }
      )
    }

    // Update booking
    const updatedBooking = await prisma.booking_destinations.update({
      where: { id: bookingId },
      data: {
        status: status || existingBooking.status,
        updatedAt: new Date(),
      },
      include: {
        destinations: true,
      },
    })

    // Send confirmation email if requested and status is confirmed
    if (sendEmail && status === 'confirmed') {
      try {
        await sendBookingConfirmation({
          email: updatedBooking.email,
          firstName: updatedBooking.firstName,
          lastName: updatedBooking.lastName,
          tourTitle: updatedBooking.destinations.name,
          destinationName: updatedBooking.destinations.location || updatedBooking.destinations.name,
          date: updatedBooking.checkInDate.toISOString(),
          guests: updatedBooking.guests,
          totalPrice: updatedBooking.totalPrice.toString(),
          bookingId: updatedBooking.id,
        })
        console.log('✅ Confirmation email sent for bookings:', bookingId)
      } catch (emailError) {
        console.error('❌ Error sending confirmation email:', emailError)
        // Don't fail the request if email fails
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Booking updated successfully',
      data: updatedBooking,
    })
  } catch (error) {
    console.error('Error updating bookings:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to update booking',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

// DELETE: Delete a destination booking
export async function DELETE(request: Request, { params }: Params) {
  try {
    const bookingId = parseInt(params.id)

    // Check if booking exists
    const booking = await prisma.booking_destinations.findUnique({
      where: { id: bookingId },
    })

    if (!booking) {
      return NextResponse.json(
        { success: false, error: 'Booking not found' },
        { status: 404 }
      )
    }

    // Delete booking
    await prisma.booking_destinations.delete({
      where: { id: bookingId },
    })

    return NextResponse.json({
      success: true,
      message: 'Booking deleted successfully',
    })
  } catch (error) {
    console.error('Error deleting bookings:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to delete booking',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
