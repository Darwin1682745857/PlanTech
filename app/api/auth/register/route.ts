import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import prisma from '@/lib/db'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'cambodia-trails-secret-key-change-in-production'
const TOKEN_EXPIRY = '7d'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password, firstName, lastName, phone } = body

    // Validate required fields
    if (!email || !password || !firstName || !lastName) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Missing required fields',
          field: !email ? 'email' : !password ? 'password' : !firstName ? 'firstName' : 'lastName'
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

    // Password strength validation
    if (password.length < 8) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Password must be at least 8 characters long',
          field: 'password'
        },
        { status: 400 }
      )
    }

    // Name validation
    if (firstName.trim().length < 2 || lastName.trim().length < 2) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'First name and last name must be at least 2 characters',
          field: firstName.trim().length < 2 ? 'firstName' : 'lastName'
        },
        { status: 400 }
      )
    }

    // Phone validation (if provided)
    if (phone) {
      const phoneRegex = /^[\d\s\-\+\(\)]+$/
      if (!phoneRegex.test(phone) || phone.replace(/\D/g, '').length < 8) {
        return NextResponse.json(
          { 
            success: false, 
            error: 'Invalid phone number format',
            field: 'phone'
          },
          { status: 400 }
        )
      }
    }

    // Check if user already exists
const existingUser = await prisma.users.findUnique({
      where: { email: email.toLowerCase() }
    })

    if (existingUser) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Email already registered. Please login or use a different email.',
          field: 'email'
        },
        { status: 409 }
      )
    }

    // Hash password with salt rounds
    const passwordHash = await bcrypt.hash(password, 10)

    // Create user
    const user = await prisma.users.create({
      data: {
        email: email.toLowerCase(),
        passwordHash,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone?.trim() || null,
        emailVerified: false,
        isActive: true,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        avatar: true,
        createdAt: true
      }
    })

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: user.id,
        email: user.email,
        role: 'user',
        name: `${user.firstName} ${user.lastName}`,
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
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    })

    cookieStore.set('user_role', 'user', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    })

    cookieStore.set('user_email', user.email, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    })

    cookieStore.set('user_name', `${user.firstName} ${user.lastName}`, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    })

    cookieStore.set('user_id', user.id.toString(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    })

    // Return success response
    return NextResponse.json({
      success: true,
      message: 'Registration successful',
      token: token,
      users: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        name: `${user.firstName} ${user.lastName}`,
        phone: user.phone,
        avatar: user.avatar,
        role: 'user',
        createdAt: user.createdAt
      }
    }, { status: 201 })

  } catch (error) {
    console.error('Registration error:', error)
    
    if (error instanceof Error) {
      console.error('Error details:', error.message, error.stack)
    }
    
    return NextResponse.json(
      { 
        success: false,
        error: 'Registration failed. Please try again later.'
      },
      { status: 500 }
    )
  }
}

