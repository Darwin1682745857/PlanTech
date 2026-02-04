import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

// GET: Fetch all destination bookings
export async function GET() {
  try {
    const bookings = await prisma.booking_destinations.findMany({
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        destinations: true,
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
      data: bookings,
    })
  } catch (error) {
    console.error('Error fetching destination bookings:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch bookings',
      },
      { status: 500 }
    )
  }
}

// POST: Create a new destination booking
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const {
      destinationId,
      firstName,
      lastName,
      email,
      phone,
      checkInDate,
      checkOutDate,
      guests,
      totalPrice,
      specialRequests,
    } = body

    // Validate required fields
    if (!destinationId || !firstName || !lastName || !email || !phone || !checkInDate || !guests) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required fields',
        },
        { status: 400 }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid email format',
        },
        { status: 400 }
      )
    }

    // Check if destination exists
    const destination = await prisma.destinations.findUnique({
      where: { id: parseInt(destinationId) },
    })

    if (!destination) {
      return NextResponse.json(
        {
          success: false,
          error: 'Destination not found',
        },
        { status: 404 }
      )
    }

    // Check if user exists (optional - for logged-in users)
    let userId = null
    try {
      const user = await prisma.users.findUnique({
        where: { email: email },
      })
      if (user) {
        userId = user.id
      }
    } catch (error) {
      console.log('User not found, creating booking as guest')
    }

    // Calculate checkout date if not provided (default: 1 day after check-in)
    const checkIn = new Date(checkInDate)
    const checkOut = checkOutDate ? new Date(checkOutDate) : new Date(checkIn.getTime() + 24 * 60 * 60 * 1000)

    // Validate specialRequests length
    const SPECIAL_REQUEST_MAX = 500;
    if (specialRequests && specialRequests.length > SPECIAL_REQUEST_MAX) {
      return NextResponse.json(
        {
          success: false,
          error: `Special requests must be less than ${SPECIAL_REQUEST_MAX} characters`,
        },
        { status: 400 },
      )
    }

    // Create the booking
    const booking = await prisma.booking_destinations.create({
      data: {
        destinationId: parseInt(destinationId),
        userId: userId,
        firstName,
        lastName,
        email,
        phone,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        guests: parseInt(guests),
        totalPrice: parseFloat(totalPrice || destination.price?.toString() || '0'),
        status: 'pending',
        specialRequests: specialRequests || null,
      },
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
      },
    })

    // TODO: Send confirmation email
    // await sendBookingConfirmation(booking)

    return NextResponse.json({
      success: true,
      message: 'Booking request submitted successfully',
      data: booking,
    })
  } catch (error) {
    console.error('Error creating destination bookings:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to create booking',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
