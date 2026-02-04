import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export async function POST() {
  try {
    const cookieStore = await cookies()
    
    // Clear all authentication cookies
    cookieStore.delete('admin_authenticated')
    cookieStore.delete('user_role')
    cookieStore.delete('user_email')
    cookieStore.delete('user_name')

    return NextResponse.json({ message: 'Logged out successfully' })
  } catch (error) {
    console.error('Logout error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

