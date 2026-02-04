import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

// GET: Fetch all admin users
export async function GET() {
  try {
    const adminUsers = await prisma.admin_users.findMany({
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        lastLogin: true,
        createdAt: true,
        updatedAt: true,
        // Don't send password hash to client
      },
    })

    return NextResponse.json(adminUsers)
  } catch (error) {
    console.error('Error fetching admin users:', error)
    return NextResponse.json(
      { error: 'Failed to fetch admin users' },
      { status: 500 }
    )
  }
}

// POST: Create new admin user
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const bcrypt = require('bcryptjs')

    // Validate required fields
    if (!body.email || !body.password || !body.name) {
      return NextResponse.json(
        { error: 'Email, password, and name are required' },
        { status: 400 }
      )
    }

    // Hash password
    const passwordHash = await bcrypt.hash(body.password, 10)

    // Create admin user
    const adminUser = await prisma.admin_users.create({
      data: {
        email: body.email.toLowerCase(),
        passwordHash: passwordHash,
        name: body.name,
        role: body.role || 'admin',
        isActive: body.isActive !== undefined ? body.isActive : true,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    })

    return NextResponse.json(adminUser, { status: 201 })
  } catch (error: any) {
    console.error('Error creating admin users:', error)
    
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'Email already exists' },
        { status: 409 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to create admin user' },
      { status: 500 }
    )
  }
}

// PUT: Update admin user
export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { id, ...updateData } = body

    if (!id) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    // If password key is present, either hash it (if non-empty) or remove it
    if (Object.prototype.hasOwnProperty.call(updateData, 'password')) {
      const bcrypt = require('bcryptjs')
      if (updateData.password) {
        updateData.passwordHash = await bcrypt.hash(updateData.password, 10)
      }
      delete updateData.password
    }

    const adminUser = await prisma.admin_users.update({
      where: { id: parseInt(id) },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        updatedAt: true,
      },
    })

    return NextResponse.json(adminUser)
  } catch (error) {
    console.error('Error updating admin users:', error)
    return NextResponse.json(
      { error: 'Failed to update admin user' },
      { status: 500 }
    )
  }
}

// DELETE: Delete admin user
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    await prisma.admin_users.delete({
      where: { id: parseInt(id) },
    })

    return NextResponse.json({ message: 'Admin user deleted successfully' })
  } catch (error) {
    console.error('Error deleting admin users:', error)
    return NextResponse.json(
      { error: 'Failed to delete admin user' },
      { status: 500 }
    )
  }
}

