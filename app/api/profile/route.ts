import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

// GET: Fetch user profile
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const email = searchParams.get('email')

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      )
    }

    const user = await prisma.users.findUnique({
      where: { email: email },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        avatar: true,
        bio: true,
        location: true,
        emailVerified: true,
        isActive: true,
        lastLogin: true,
        createdAt: true,
        updatedAt: true,
        preferences: true,
      },
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Get user statistics - count from all booking tables
    const legacyBookingsCount = await prisma.bookings.count({
      where: { email: email }
    })
    
    const tourBookingsCount = await prisma.booking_tours.count({
      where: { email: email }
    })
    
    const experienceBookingsCount = await prisma.booking_experiences.count({
      where: { email: email }
    })
    
    const bookingsCount = legacyBookingsCount + tourBookingsCount + experienceBookingsCount

    const reviewsCount = await prisma.reviews.count({
      where: { userId: user.id }
    })

    // Get wishlist count from database or return 0
    let wishlistCount = 0
    try {
      wishlistCount = await prisma.wishlist.count({
        where: { userId: user.id }
      })
    } catch {
      // Wishlist table might not exist, default to 0
      wishlistCount = 0
    }

    return NextResponse.json({
      ...user,
      name: `${user.firstName} ${user.lastName}`,
      bookingsCount,
      reviewsCount,
      wishlistCount,
      joinDate: user.createdAt.toISOString()
    })
  } catch (error) {
    console.error('Error fetching user profile:', error)
    return NextResponse.json(
      { error: 'Failed to fetch profile' },
      { status: 500 }
    )
  }
}

// PUT: Update user profile
export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { email, firstName, lastName, phone, bio, location, avatar } = body

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      )
    }

    const user = await prisma.users.update({
      where: { email: email },
      data: {
        firstName,
        lastName,
        phone,
        bio,
        location,
        avatar,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        avatar: true,
        bio: true,
        location: true,
        updatedAt: true,
      },
    })

    return NextResponse.json({
      ...user,
      name: `${user.firstName} ${user.lastName}`
    })
  } catch (error) {
    console.error('Error updating user profile:', error)
    return NextResponse.json(
      { error: 'Failed to update profile' },
      { status: 500 }
    )
  }
}

