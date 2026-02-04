import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { sendBookingConfirmation, sendAdminNotification } from '@/lib/email'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const email = searchParams.get('email')
    const type = searchParams.get('type') // 'tour', 'experience', or 'all'

    // Build where clause for filtering by user email
    const whereClause = email ? { email } : {}

    // Fetch destination bookings
    const destinationBookings = await prisma.booking_destinations.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      include: {
        destinations: true,
      },
    })

    // Fetch tour bookings
    const tourBookings = type !== 'experience' ? await prisma.booking_tours.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      include: {
        tours: {
          include: {
            destinations: true,
          },
        },
      },
    }) : []

    // Fetch experience bookings
    const experienceBookings = type !== 'tour' ? await prisma.booking_experiences.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      include: {
        experiences: true,
      },
    }) : []

    // Also fetch old booking table for backwards compatibility
    const legacyBookings = type !== 'experience' ? await prisma.bookings.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      include: {
        tours: {
          include: {
            destinations: true,
          },
        },
      },
    }) : []

    // Combine and format all bookings
    const allBookings = [
      ...destinationBookings.map(b => ({
        ...b,
        bookingType: 'destination' as const,
        itemTitle: b.destinations.name,
        itemImage: b.destinations.image,
        location: b.destinations.location,
        date: b.checkInDate, // Use checkInDate as the main date for sorting
      })),
      ...tourBookings.map(b => ({
        ...b,
        bookingType: 'tour' as const,
        itemTitle: b.tours.title,
        itemImage: b.tours.image,
        location: b.tours.destinations?.name || 'Cambodia',
      })),
      ...experienceBookings.map(b => ({
        ...b,
        bookingType: 'experience' as const,
        itemTitle: b.experiences.title,
        itemImage: b.experiences.image,
        location: b.experiences.category,
      })),
      ...legacyBookings.map(b => ({
        ...b,
        bookingType: 'tour' as const,
        itemTitle: b.tours.title,
        itemImage: b.tours.image,
        location: b.tours.destinations?.name || 'Cambodia',
                      })),
    ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    return NextResponse.json({
      success: true,
      data: allBookings,
      count: allBookings.length,
    })
  } catch (error) {
    console.error('Error fetching bookings:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch bookings',
      },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { tourId, experienceId, destinationId, firstName, lastName, email, phone, date, checkInDate, checkOutDate, guests, totalPrice, status, specialRequests } = body

    // Validate required fields
    if (!firstName || !lastName || !email || !phone || !date || guests === undefined || guests === null || totalPrice === undefined || totalPrice === null) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: firstName, lastName, email, phone, date, guests, totalPrice' },
        { status: 400 }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, error: 'Invalid email format' },
        { status: 400 }
      )
    }

    // Validate totalPrice (can be 0 for free bookings, but must not be negative)
    const price = typeof totalPrice === 'string' ? parseFloat(totalPrice) : totalPrice
    if (isNaN(price) || price < 0) {
      return NextResponse.json(
        { success: false, error: 'Invalid price: must be 0 or greater' },
        { status: 400 }
      )
    }

    // Validate guests
    const numGuests = typeof guests === 'string' ? parseInt(guests) : guests
    if (!Number.isInteger(numGuests) || numGuests < 1) {
      return NextResponse.json(
        { success: false, error: 'Guests must be a positive integer' },
        { status: 400 }
      )
    }

    // Find user by email if they exist
    const user = await prisma.users.findUnique({ where: { email } })
    const userId = user?.id || null

    // Handle destination booking
    if (destinationId) {
      const bookingDate = checkInDate || date
      const checkOut = checkOutDate || date
      
      if (!bookingDate) {
        return NextResponse.json(
          { success: false, error: 'Date is required for destination booking' },
          { status: 400 }
        )
      }

      const booking = await prisma.booking_destinations.create({
        data: {
          destinationId: parseInt(destinationId),
          userId,
          firstName,
          lastName,
          email,
          phone,
          checkInDate: new Date(bookingDate),
          checkOutDate: new Date(checkOut),
          guests: numGuests,
          totalPrice: price,
          status: status || 'pending',
          specialRequests: specialRequests || null,
        },
        include: {
          destinations: true,
        },
      })

      return NextResponse.json({
        success: true,
        data: {
          ...booking,
          bookingType: 'destination',
          itemTitle: booking.destinations.name,
        },
      })
    }

    // Handle experience booking
    if (experienceId) {
      const booking = await prisma.booking_experiences.create({
        data: {
          experienceId: parseInt(experienceId),
          userId,
          firstName,
          lastName,
          email,
          phone,
          date: new Date(date),
          guests: numGuests,
          totalPrice: price,
          status: status || 'pending',
          specialRequests: specialRequests || null,
        },
        include: {
          experiences: true,
        },
      })

      return NextResponse.json({
        success: true,
        data: {
          ...booking,
          bookingType: 'experience',
          itemTitle: booking.experiences.title,
        },
      })
    }

    // Handle tour booking
    if (tourId) {
      const booking = await prisma.booking_tours.create({
        data: {
          tourId: parseInt(tourId),
          userId,
          firstName,
          lastName,
          email,
          phone,
          date: new Date(date),
          guests: numGuests,
          totalPrice: price,
          status: status || 'pending',
          specialRequests: specialRequests || null,
        },
        include: {
          tours: {
            include: {
              destinations: true,
            },
          },
        },
      })

      // Send confirmation email to customer (async)
      sendBookingConfirmation({
        email: booking.email,
        firstName: booking.firstName,
        lastName: booking.lastName,
        tourTitle: booking.tours.title,
        destinationName: booking.tours.destinations?.name || 'Cambodia',
        date: booking.date.toISOString(),
        guests: booking.guests,
        totalPrice: booking.totalPrice.toString(),
        bookingId: booking.id,
      }).catch(err => console.error('Email send error:', err))

      // Send notification to admin (async)
      sendAdminNotification({
        firstName: booking.firstName,
        lastName: booking.lastName,
        email: booking.email,
        phone: booking.phone,
        tourTitle: booking.tours.title,
        destinationName: booking.tours.destinations?.name || 'Cambodia',
        date: booking.date.toISOString(),
        guests: booking.guests,
        totalPrice: booking.totalPrice.toString(),
        bookingId: booking.id,
      }).catch(err => console.error('Admin notification error:', err))

      return NextResponse.json({
        success: true,
        data: {
          ...booking,
          bookingType: 'tour',
          itemTitle: booking.tours.title,
        },
      })
    }

    return NextResponse.json(
      { success: false, error: 'Either tourId, experienceId, or destinationId is required' },
      { status: 400 }
    )
  } catch (error) {
    console.error('Error creating bookings:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create booking' },
      { status: 500 }
    )
  }
}

