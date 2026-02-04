import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

// Helper: normalize decimals/strings to number safely
function toNumberSafe(value: any): number {
  if (typeof value === 'number') return value
  if (value == null) return 0
  try {
    // Decimal.js instances from Prisma often have toNumber()
    if (typeof value.toNumber === 'function') return value.toNumber()
    const n = Number(value)
    if (!Number.isFinite(n)) return parseFloat(String(value)) || 0
    return n
  } catch {
    try {
      return parseFloat(String(value)) || 0
    } catch {
      return 0
    }
  }
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const bookingId = parseInt(id)

    if (isNaN(bookingId)) {
      return NextResponse.json(
        { success: false, error: 'Invalid booking ID' },
        { status: 400 }
      )
    }

    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') || 'experience'

    let booking: any = null

    if (type === 'tour') {
      booking = await prisma.booking_tours.findUnique({
        where: { id: bookingId },
        include: { tours: { include: { destinations: true } } },
      })
    } else if (type === 'experience') {
      booking = await prisma.booking_experiences.findUnique({
        where: { id: bookingId },
        include: { experiences: true },
      })
    } else if (type === 'destination') {
      booking = await prisma.booking_destinations.findUnique({
        where: { id: bookingId },
        include: { destinations: true },
      })
    } else {
      return NextResponse.json(
        { success: false, error: `Invalid booking type: ${type}` },
        { status: 400 }
      )
    }

    if (!booking) {
      return NextResponse.json(
        { success: false, error: 'Booking not found' },
        { status: 404 }
      )
    }

    // Normalize booking format for frontend
    const formatted = {
      id: booking.id,
      customerName: `${booking.firstName || ''} ${booking.lastName || ''}`.trim(),
      customerEmail: booking.email,
      totalPrice: toNumberSafe(booking.totalPrice),
      bookingDate: booking.date || booking.checkInDate || booking.createdAt,
      status: booking.status,
      numberOfGuests: booking.guests,
      specialRequests: booking.specialRequests,
      details: {
        title: booking.tours?.title || booking.experiences?.title || booking.destinations?.name || 'Booking',
        destination:
          booking.tours?.destinations?.name || booking.experiences?.destinations?.name || booking.destinations?.location || 'Cambodia',
        type,
      },
    }

    return NextResponse.json({ success: true, data: booking, formatted })
  } catch (error) {
    console.error('Error fetching booking:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch booking' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const bookingId = parseInt(id)
    
    if (isNaN(bookingId)) {
      return NextResponse.json(
        { success: false, error: 'Invalid booking ID' },
        { status: 400 }
      )
    }

    const body = await request.json()
    const { bookingType, date, guests, specialRequests, status } = body

    // If only status is being updated (for admin status changes)
    if (status && !date && !guests) {
      let updatedBooking;
      
      if (bookingType === 'tour') {
        const existingBooking = await prisma.booking_tours.findUnique({
          where: { id: bookingId },
          include: { tours: true }
        })

        if (!existingBooking) {
          return NextResponse.json(
            { success: false, error: 'Tour booking not found' },
            { status: 404 }
          )
        }

        updatedBooking = await prisma.booking_tours.update({
          where: { id: bookingId },
          data: { status },
          include: { tours: true }
        })
      } else if (bookingType === 'experience') {
        const existingBooking = await prisma.booking_experiences.findUnique({
          where: { id: bookingId },
          include: { experiences: true }
        })

        if (!existingBooking) {
          return NextResponse.json(
            { success: false, error: 'Experience booking not found' },
            { status: 404 }
          )
        }

        updatedBooking = await prisma.booking_experiences.update({
          where: { id: bookingId },
          data: { status },
          include: { experiences: true }
        })
      } else if (bookingType === 'destination') {
        const existingBooking = await prisma.booking_destinations.findUnique({
          where: { id: bookingId },
          include: { destinations: true }
        })

        if (!existingBooking) {
          return NextResponse.json(
            { success: false, error: 'Destination booking not found' },
            { status: 404 }
          )
        }

        updatedBooking = await prisma.booking_destinations.update({
          where: { id: bookingId },
          data: { status },
          include: { destinations: true }
        })
      } else {
        return NextResponse.json(
          { success: false, error: `Invalid booking type: ${bookingType}` },
          { status: 400 }
        )
      }

      return NextResponse.json({
        success: true,
        message: 'Booking status updated successfully',
        data: updatedBooking
      })
    }

    if (!bookingType || !date || !guests) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Validate date is not in the past
    const bookingDate = new Date(date)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    if (bookingDate < today) {
      return NextResponse.json(
        { success: false, error: 'Cannot book a date in the past' },
        { status: 400 }
      )
    }

    // Validate guests
    if (guests < 1 || guests > 20) {
      return NextResponse.json(
        { success: false, error: 'Number of guests must be between 1 and 20' },
        { status: 400 }
      )
    }

    let updatedBooking

    if (bookingType === 'tour') {
      // Check if booking exists
      const existingBooking = await prisma.booking_tours.findUnique({
        where: { id: bookingId },
        include: { tours: true }
      })

      if (!existingBooking) {
        return NextResponse.json(
          { success: false, error: 'Booking not found' },
          { status: 404 }
        )
      }

      // Don't allow modification of cancelled or completed bookings
      if (existingBooking.status === 'cancelled' || existingBooking.status === 'completed') {
        return NextResponse.json(
          { success: false, error: `Cannot modify ${existingBooking.status} booking` },
          { status: 400 }
        )
      }

      // Calculate new total price based on updated guests
      const pricePerPerson = Number(existingBooking.tours.price)
      const newTotalPrice = pricePerPerson * guests

      // Update the booking
      updatedBooking = await prisma.booking_tours.update({
        where: { id: bookingId },
        data: {
          date: new Date(date),
          guests,
          totalPrice: newTotalPrice.toString(),
          specialRequests: specialRequests || existingBooking.specialRequests,
        },
        include: { tours: true }
      })
    } else if (bookingType === 'experience') {
      // Check if booking exists
      const existingBooking = await prisma.booking_experiences.findUnique({
        where: { id: bookingId },
        include: { experiences: true }
      })

      if (!existingBooking) {
        return NextResponse.json(
          { success: false, error: 'Booking not found' },
          { status: 404 }
        )
      }

      // Don't allow modification of cancelled or completed bookings
      if (existingBooking.status === 'cancelled' || existingBooking.status === 'completed') {
        return NextResponse.json(
          { success: false, error: `Cannot modify ${existingBooking.status} booking` },
          { status: 400 }
        )
      }

      // Calculate new total price based on updated guests
      const pricePerPerson = existingBooking.experiences.price || 0
      const newTotalPrice = pricePerPerson * guests

      // Update the booking
      updatedBooking = await prisma.booking_experiences.update({
        where: { id: bookingId },
        data: {
          date: new Date(date),
          guests,
          totalPrice: newTotalPrice,
          specialRequests: specialRequests || existingBooking.specialRequests,
        },
        include: { experiences: true }
      })
    } else {
      return NextResponse.json(
        { success: false, error: 'Invalid booking type' },
        { status: 400 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Booking updated successfully',
      data: updatedBooking
    })
  } catch (error) {
    console.error('Error updating bookings:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const bookingId = parseInt(id)
    
    if (isNaN(bookingId)) {
      return NextResponse.json(
        { success: false, error: 'Invalid booking ID' },
        { status: 400 }
      )
    }

    const body = await request.json()
    const { bookingType } = body

    if (!bookingType) {
      return NextResponse.json(
        { success: false, error: 'Booking type is required' },
        { status: 400 }
      )
    }

    if (bookingType === 'tour') {
      // Check if booking exists
      const existingBooking = await prisma.booking_tours.findUnique({
        where: { id: bookingId }
      })

      if (!existingBooking) {
        return NextResponse.json(
          { success: false, error: 'Tour booking not found' },
          { status: 404 }
        )
      }

      // Update status to cancelled instead of deleting
      await prisma.booking_tours.update({
        where: { id: bookingId },
        data: { status: 'cancelled' }
      })
    } else if (bookingType === 'experience') {
      // Check if booking exists
      const existingBooking = await prisma.booking_experiences.findUnique({
        where: { id: bookingId }
      })

      if (!existingBooking) {
        return NextResponse.json(
          { success: false, error: 'Experience booking not found' },
          { status: 404 }
        )
      }

      // Update status to cancelled instead of deleting
      await prisma.booking_experiences.update({
        where: { id: bookingId },
        data: { status: 'cancelled' }
      })
    } else if (bookingType === 'destination') {
      // Check if booking exists
      const existingBooking = await prisma.booking_destinations.findUnique({
        where: { id: bookingId }
      })

      if (!existingBooking) {
        return NextResponse.json(
          { success: false, error: 'Destination booking not found' },
          { status: 404 }
        )
      }

      // Update status to cancelled instead of deleting
      await prisma.booking_destinations.update({
        where: { id: bookingId },
        data: { status: 'cancelled' }
      })
    } else {
      return NextResponse.json(
        { success: false, error: `Invalid booking type: ${bookingType}` },
        { status: 400 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Booking cancelled successfully'
    })
  } catch (error) {
    console.error('Error cancelling bookings:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
