import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

// GET: Fetch user settings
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
        preferences: true,
        twoFactorEnabled: true,
        emailVerified: true,
      },
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Default preferences if none exist
    const defaultPreferences = {
      profileVisibility: "public",
      showEmail: false,
      showPhone: false,
      emailNotifications: true,
      pushNotifications: true,
      marketingEmails: false,
      bookingReminders: true,
      twoFactorAuth: user.twoFactorEnabled || false,
      language: "en",
      timezone: "Asia/Phnom_Penh",
      currency: "USD"
    }

    let preferences = defaultPreferences
    if (user.preferences) {
      try {
        const userPrefs = typeof user.preferences === 'string' 
          ? JSON.parse(user.preferences) 
          : user.preferences
        preferences = { ...defaultPreferences, ...userPrefs }
      } catch (error) {
        console.error('Error parsing user preferences:', error)
      }
    }

    return NextResponse.json(preferences)
  } catch (error) {
    console.error('Error fetching user settings:', error)
    return NextResponse.json(
      { error: 'Failed to fetch settings' },
      { status: 500 }
    )
  }
}

// PUT: Update user settings
export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { email, ...settings } = body

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      )
    }

    // Update preferences in database
    const user = await prisma.users.update({
      where: { email: email },
      data: {
        preferences: JSON.stringify(settings),
        twoFactorEnabled: settings.twoFactorAuth || false,
        updatedAt: new Date()
      },
    })

    return NextResponse.json({ message: 'Settings updated successfully' })
  } catch (error) {
    console.error('Error updating user settings:', error)
    return NextResponse.json(
      { error: 'Failed to update settings' },
      { status: 500 }
    )
  }
}

