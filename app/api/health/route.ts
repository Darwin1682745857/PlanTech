import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET() {
  try {
    // Test database connection
    await prisma.$connect()
    
    // Get counts from all tables
    const [
      destinationsCount,
      toursCount,
      experiencesCount,
      bookingsCount,
      blogsCount,
    ] = await Promise.all([
      prisma.destinations.count(),
      prisma.tours.count(),
      prisma.experiences.count(),
      prisma.bookings.count(),
      prisma.blogs.count(),
    ])

    return NextResponse.json({
      success: true,
      message: 'Database connection successful!',
      database: {
        status: 'connected',
        tables: {
          destinations: destinationsCount,
          tours: toursCount,
          experiences: experiencesCount,
          bookings: bookingsCount,
          blogs: blogsCount,
        },
      },
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Database connection error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Database connection failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}

