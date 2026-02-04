import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

// POST: Export user data
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email } = body

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      )
    }

    // Get user data
    const user = await prisma.users.findUnique({
      where: { email: email },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        location: true,
        avatar: true,
        preferences: true,
        emailVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Get user bookings
    const bookings = await prisma.bookings.findMany({
      where: {
        users: { email: email }
      }
    })

    // Return user data export
    return NextResponse.json({ 
      user,
      bookings,
      message: 'User data exported successfully' 
    })
  } catch (error) {
    console.error('Error exporting user data:', error)
    return NextResponse.json(
      { error: 'Failed to export data' },
      { status: 500 }
    )
  }
}

// DELETE: Delete user account
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const email = searchParams.get('email')

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      )
    }

    // Delete user's related data first
    await prisma.reviews.deleteMany({
      where: { users: { email: email } }
    })

    await prisma.bookings.deleteMany({
      where: { users: { email: email } }
    })

    // Try to delete wishlist items if table exists
    try {
      await prisma.wishlist.deleteMany({
        where: { users: { email: email } }
      })
    } catch (error) {
      // Wishlist table might not exist, continue
    }

    // Delete the user
    await prisma.users.delete({
      where: { email: email }
    })

    return NextResponse.json({ 
      message: 'Account deleted successfully' 
    })
  } catch (error) {
    console.error('Error deleting user account:', error)
    return NextResponse.json(
      { error: 'Failed to delete account' },
      { status: 500 }
    )
  }
}

