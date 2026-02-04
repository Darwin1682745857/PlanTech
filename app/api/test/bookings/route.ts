import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

// Development endpoint to view all bookings
export async function GET() {
  try {
    // Get all destination bookings
    const destinationBookings = await prisma.booking_destinations.findMany({
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        destinations: {
          select: {
            id: true,
            name: true,
            location: true,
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

    // Get all tour bookings
    const tourBookings = await prisma.booking_tours.findMany({
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        tours: {
          select: {
            id: true,
            title: true,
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

    return NextResponse.json({
      success: true,
      data: {
        destinationBookings: destinationBookings.map(booking => ({
          id: booking.id,
          type: 'destination',
          destinations: booking.destination.name,
          location: booking.destination.location,
          customerName: `${booking.firstName} ${booking.lastName}`,
          email: booking.email,
          phone: booking.phone,
          checkIn: booking.checkInDate,
          checkOut: booking.checkOutDate,
          guests: booking.guests,
          totalPrice: booking.totalPrice,
          status: booking.status,
          createdAt: booking.createdAt,
        })),
        tourBookings: tourBookings.map(booking => ({
          id: booking.id,
          type: 'tour',
          tours: booking.tour.title,
          customerName: `${booking.firstName} ${booking.lastName}`,
          email: booking.email,
          phone: booking.phone,
          date: booking.date,
          guests: booking.guests,
          totalPrice: booking.totalPrice,
          status: booking.status,
          createdAt: booking.createdAt,
        })),
        summary: {
          totalDestinationBookings: destinationBookings.length,
          totalTourBookings: tourBookings.length,
          totalBookings: destinationBookings.length + tourBookings.length,
        },
      },
    })
  } catch (error) {
    console.error('Error fetching bookings:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch bookings',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
