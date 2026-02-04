import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import prisma from '@/lib/db'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'cambodia-trails-secret-key-change-in-production'
const TOKEN_EXPIRY = '7d' // 7 days

// Rate limiting storage (in production, use Redis)
const loginAttempts = new Map<string, { count: number; resetAt: number }>()

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password, role } = body

    // Input validation
    if (!email || !password || !role) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Email, password, and role are required',
          field: !email ? 'email' : !password ? 'password' : 'role'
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

    // Role validation
    if (!['user', 'admin'].includes(role)) {
      return NextResponse.json(
        { success: false, error: 'Invalid role', field: 'role' },
        { status: 400 }
      )
    }

    // Rate limiting check (prevent brute force)
    const clientId = email.toLowerCase()
    const now = Date.now()
    const attempt = loginAttempts.get(clientId)

    console.info('Login attempt:', { email: clientId, role })
    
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

    let user: any = null
    let userId: number | null = null
    let userName: string = ''

    if (role === 'admin') {
      // Check admin_users table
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

      if (!adminUser) {
        console.warn('Admin login failed: user not found', { email: clientId })
        // Record failed attempt
        const currentAttempt = loginAttempts.get(clientId) || { count: 0, resetAt: now + 15 * 60 * 1000 }
        loginAttempts.set(clientId, { count: currentAttempt.count + 1, resetAt: currentAttempt.resetAt })
        
        return NextResponse.json(
          { success: false, error: 'Invalid email or password' },
          { status: 401 }
        )
      }

      if (!adminUser.isActive) {
        return NextResponse.json(
          { success: false, error: 'Account is deactivated. Contact administrator.' },
          { status: 403 }
        )
      }

      // Verify password
      const passwordMatch = await bcrypt.compare(password, adminUser.passwordHash)
      
      if (!passwordMatch) {
        // Record failed attempt
        const currentAttempt = loginAttempts.get(clientId) || { count: 0, resetAt: now + 15 * 60 * 1000 }
        loginAttempts.set(clientId, { count: currentAttempt.count + 1, resetAt: currentAttempt.resetAt })
        
        return NextResponse.json(
          { success: false, error: 'Invalid email or password' },
          { status: 401 }
        )
      }

      user = {
        id: adminUser.id,
        email: adminUser.email,
        name: adminUser.name,
        role: adminUser.role,
        permissions: adminUser.permissions
      }
      userId = adminUser.id
      userName = adminUser.name
      
      // Update last login
      await prisma.admin_users.update({
        where: { id: adminUser.id },
        data: { lastLogin: new Date() }
      })

    } else if (role === 'user') {
      // Check users table
      const regularUser = await prisma.users.findUnique({
        where: { email: email.toLowerCase() },
        select: {
          id: true,
          email: true,
          passwordHash: true,
          firstName: true,
          lastName: true,
          phone: true,
          avatar: true,
          isActive: true,
          emailVerified: true
        }
      })

      if (!regularUser) {
        console.warn('User login failed: user not found', { email: clientId })
        // Record failed attempt
        const currentAttempt = loginAttempts.get(clientId) || { count: 0, resetAt: now + 15 * 60 * 1000 }
        loginAttempts.set(clientId, { count: currentAttempt.count + 1, resetAt: currentAttempt.resetAt })
        
        return NextResponse.json(
          { success: false, error: 'Invalid email or password' },
          { status: 401 }
        )
      }

      if (!regularUser.isActive) {
        return NextResponse.json(
          { success: false, error: 'Account is deactivated. Contact support.' },
          { status: 403 }
        )
      }

      // Verify password
      const passwordMatch = await bcrypt.compare(password, regularUser.passwordHash)
      
      if (!passwordMatch) {
        console.warn('User login failed: incorrect password', { email: clientId })
        // Record failed attempt
        const currentAttempt = loginAttempts.get(clientId) || { count: 0, resetAt: now + 15 * 60 * 1000 }
        loginAttempts.set(clientId, { count: currentAttempt.count + 1, resetAt: currentAttempt.resetAt })
        
        return NextResponse.json(
          { success: false, error: 'Invalid email or password' },
          { status: 401 }
        )
      }

      user = {
        id: regularUser.id,
        email: regularUser.email,
        name: `${regularUser.firstName} ${regularUser.lastName}`,
        firstName: regularUser.firstName,
        lastName: regularUser.lastName,
        phone: regularUser.phone || '',
        avatar: regularUser.avatar || '',
        role: 'user',
        emailVerified: regularUser.emailVerified
      }
      userId = regularUser.id
      userName = `${regularUser.firstName} ${regularUser.lastName}`
      
      // Update last login
      await prisma.users.update({
        where: { id: regularUser.id },
        data: { lastLogin: new Date() }
      })
    }

    // Clear failed attempts on successful login
    loginAttempts.delete(clientId)

    // Sanity check: ensure user info is present
    if (!user || userId === null) {
      console.error('Login: user object or userId missing after authentication', { email: clientId, role, user })
      return NextResponse.json(
        { success: false, error: 'Login failed. Please try again.' },
        { status: 500 }
      )
    }

    // Generate JWT token
    const finalUserId = userId as number
    const token = jwt.sign(
      { 
        id: finalUserId,
        email: user.email,
        role: role,
        name: userName,
        iat: Math.floor(Date.now() / 1000)
      },
      JWT_SECRET,
      { expiresIn: TOKEN_EXPIRY }
    )

    console.info('Login successful', { id: finalUserId, email: user.email, role })

    // Set authentication cookies
    const cookieStore = await cookies()
    
    // Set JWT token cookie
    cookieStore.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    })

    if (role === 'admin') {
      // Set admin authentication cookie
      cookieStore.set('admin_authenticated', 'true', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 60 * 60 * 24 * 7,
        path: '/',
      })
    }

    // Set user role cookie
    cookieStore.set('user_role', role, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    })

    // Set user email cookie
    cookieStore.set('user_email', email.toLowerCase(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    })

    // Set user name cookie
    cookieStore.set('user_name', userName, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    })

    // Set user ID cookie
    cookieStore.set('user_id', userId.toString(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    })

    // Return success response with user data and token
    return NextResponse.json({
      success: true,
      message: 'Login successful',
      token: token,
      // Keep backwards compatibility: top-level email/name/role
      email: user.email,
      name: user.name,
      role: role,
      // Preferred key: singular 'user'
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: role,
        ...(role === 'user' && {
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phone,
          avatar: user.avatar,
          emailVerified: user.emailVerified
        }),
        ...(role === 'admin' && {
          permissions: user.permissions
        })
      }
    }, { status: 200 })

  } catch (error) {
    console.error('Login error:', error)
    
    // Log error details for debugging (don't expose to client)
    if (error instanceof Error) {
      console.error('Error details:', error.message, error.stack)
    }
    
    // In development, return the error message to aid debugging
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

