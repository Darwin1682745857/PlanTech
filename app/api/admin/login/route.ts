import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { prisma } from '@/lib/db'

const JWT_SECRET = process.env.JWT_SECRET || 'cambodia-trails-admin-secret-key-change-in-production'
const TOKEN_EXPIRY = '24h'

// Rate limiting storage
const loginAttempts = new Map<string, { count: number; resetAt: number }>()

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password } = body

    // Input validation
    if (!email || !password) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Email and password are required',
          field: !email ? 'email' : 'password'
        },
        { status: 400 }
      )
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, error: 'Invalid email format', field: 'email' },
        { status: 400 }
      )
    }

    // Rate limiting check
    const clientId = email.toLowerCase()
    const now = Date.now()
    const attempt = loginAttempts.get(clientId)
    
    if (attempt) {
      if (now < attempt.resetAt) {
        if (attempt.count >= 5) {
          const waitTime = Math.ceil((attempt.resetAt - now) / 1000 / 60)
          return NextResponse.json(
            { 
              success: false, 
              error: `Too many login attempts. Please try again in ${waitTime} minute(s).`,
              retryAfter: attempt.resetAt
            },
            { status: 429 }
          )
        }
      } else {
        loginAttempts.delete(clientId)
      }
    }

    // Find admin user
    const adminUser = await prisma.admin_users.findUnique({
      where: { email: email.toLowerCase() },
      select: {
        id: true,
        email: true,
        passwordHash: true,
        name: true,
        role: true,
        isActive: true,
        permissions: true
      }
    })

    // Check if user exists
    if (!adminUser) {
      // Record failed attempt
      const currentAttempt = loginAttempts.get(clientId) || { count: 0, resetAt: now + 15 * 60 * 1000 }
      loginAttempts.set(clientId, { count: currentAttempt.count + 1, resetAt: currentAttempt.resetAt })
      
      return NextResponse.json(
        { success: false, error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Check if account is active
    if (!adminUser.isActive) {
      return NextResponse.json(
        { success: false, error: 'Account is deactivated. Contact administrator.' },
        { status: 403 }
      )
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, adminUser.passwordHash)

    if (!isValidPassword) {
      // Record failed attempt
      const currentAttempt = loginAttempts.get(clientId) || { count: 0, resetAt: now + 15 * 60 * 1000 }
      loginAttempts.set(clientId, { count: currentAttempt.count + 1, resetAt: currentAttempt.resetAt })
      
      return NextResponse.json(
        { success: false, error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Clear failed attempts on successful login
    loginAttempts.delete(clientId)

    // Update last login
    await prisma.admin_users.update({
      where: { id: adminUser.id },
      data: { lastLogin: new Date() },
    })

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: adminUser.id,
        email: adminUser.email,
        role: adminUser.role,
        name: adminUser.name,
        iat: Math.floor(Date.now() / 1000)
      },
      JWT_SECRET,
      { expiresIn: TOKEN_EXPIRY }
    )

    // Set authentication cookies
    const cookieStore = await cookies()
    
    cookieStore.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24, // 24 hours
      path: '/',
    })

    cookieStore.set('admin_authenticated', 'true', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24,
      path: '/',
    })

    cookieStore.set('user_role', 'admin', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24,
      path: '/',
    })

    cookieStore.set('user_email', adminUser.email, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24,
      path: '/',
    })

    cookieStore.set('user_name', adminUser.name, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24,
      path: '/',
    })

    cookieStore.set('user_id', adminUser.id.toString(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24,
      path: '/',
    })

    // Return success response (include singular 'user' for consistency)
    return NextResponse.json({
      success: true,
      message: 'Login successful',
      token: token,
      email: adminUser.email,
      name: adminUser.name,
      role: adminUser.role,
      user: {
        id: adminUser.id,
        email: adminUser.email,
        name: adminUser.name,
        role: adminUser.role,
        permissions: adminUser.permissions
      }
    }, { status: 200 })

  } catch (error) {
    console.error('Admin login error:', error)
    
    if (error instanceof Error) {
      console.error('Error details:', error.message, error.stack)
    }

    // Return dev-friendly error message when not in production
    const message = error instanceof Error ? error.message : 'An unexpected error occurred'
    const devMessage = process.env.NODE_ENV === 'production' ? 'An unexpected error occurred. Please try again later.' : message

    return NextResponse.json(
      { 
        success: false, 
        error: devMessage,
        ...(process.env.NODE_ENV !== 'production' ? { details: message } : {})
      },
      { status: 500 }
    )
  }
}

