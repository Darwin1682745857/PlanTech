import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    // Count bookings from all three booking tables
    const [
      tourBookingsCount,
      experienceBookingsCount,
      destinationBookingsCount,
      pendingTourBookings,
      pendingExperienceBookings,
      pendingDestinationBookings,
    ] = await Promise.all([
      prisma.booking_tours.count(),
      prisma.booking_experiences.count(),
      prisma.booking_destinations.count(),
      prisma.booking_tours.count({ where: { status: 'pending' } }),
      prisma.booking_experiences.count({ where: { status: 'pending' } }),
      prisma.booking_destinations.count({ where: { status: 'pending' } }),
    ])

    // Also count legacy bookings table for backwards compatibility
    const legacyBookingsCount = await prisma.bookings.count().catch(() => 0)
    const legacyPendingBookings = await prisma.bookings.count({ where: { status: 'pending' } }).catch(() => 0)

    const totalBookings = tourBookingsCount + experienceBookingsCount + destinationBookingsCount + legacyBookingsCount
    const pendingBookings = pendingTourBookings + pendingExperienceBookings + pendingDestinationBookings + legacyPendingBookings

    const [
      totalUsers,
      totalDestinations,
      totalReviews,
      totalContactMessages,
      unreadMessages,
      reviews,
      topDestinations,
    ] = await Promise.all([
      prisma.users.count(),
      prisma.destinations.count(),
      prisma.reviews.count(),
      prisma.messages.count(),
      prisma.messages.count({ where: { status: 'unread' } }),
      prisma.reviews.findMany({ select: { rating: true } }),
      prisma.destinations.findMany({
        take: 4,
        orderBy: { createdAt: 'desc' },
        select: { id: true, name: true, location: true },
      }),
    ])

    const averageRating =
      reviews.length > 0
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
        : 0

    return NextResponse.json({
      totalUsers,
      totalDestinations,
      totalBookings,
      totalReviews,
      totalContactMessages,
      pendingBookings,
      unreadMessages,
      averageRating,
      topDestinations,
    })
  } catch (error) {
    console.error('Error fetching admin stats:', error)
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 })
  }
}

