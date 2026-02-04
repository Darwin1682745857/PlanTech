import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    // Clear admin session cookies
    const response = NextResponse.json({ success: true, message: 'Logged out successfully' })
    
    response.cookies.set('admin-session', '', {
      maxAge: 0,
      path: '/',
    })
    
    response.cookies.set('is-admin', '', {
      maxAge: 0,
      path: '/',
    })

    return response
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Logout failed' },
      { status: 500 }
    )
  }
}

