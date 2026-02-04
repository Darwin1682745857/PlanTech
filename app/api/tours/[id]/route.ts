import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idParam } = await params
    const id = parseInt(idParam)
    
    if (isNaN(id)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid tour ID',
        },
        { status: 400 }
      )
    }

    const tour = await prisma.tours.findUnique({
      where: { id },
      include: {
        destinations: true,
        bookings: true,
      },
    })

    if (!tour) {
      return NextResponse.json(
        {
          success: false,
          error: 'Tour not found',
        },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: tour,
    })
  } catch (error) {
    console.error('Error fetching tours:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch tour',
      },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idParam } = await params
    const id = parseInt(idParam)
    
    if (isNaN(id)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid tour ID',
        },
        { status: 400 }
      )
    }

    const body = await request.json()
    const {
      title,
      description,
      destinationId,
      duration,
      price,
      maxGroupSize,
      difficulty,
      image,
      images,
      featured,
      mapLink,
      latitude,
      longitude,
    } = body

    // Check if tour exists
    const existingTour = await prisma.tours.findUnique({
      where: { id },
    })

    if (!existingTour) {
      return NextResponse.json(
        {
          success: false,
          error: 'Tour not found',
        },
        { status: 404 }
      )
    }

    const tour = await prisma.tours.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(description && { description }),
        ...(destinationId && { destinationId: parseInt(destinationId) }),
        ...(duration && { duration }),
        ...(price !== undefined && { price: parseFloat(price) }),
        ...(maxGroupSize !== undefined && { maxGroupSize: maxGroupSize ? parseInt(maxGroupSize) : null }),
        ...(difficulty !== undefined && { difficulty }),
        ...(image !== undefined && { image }),
        ...(images !== undefined && { images: images && images.length > 0 ? images : null }),
        ...(featured !== undefined && { featured }),
        ...(mapLink !== undefined && { mapLink }),
        ...(latitude !== undefined && { latitude: latitude ? parseFloat(latitude) : null }),
        ...(longitude !== undefined && { longitude: longitude ? parseFloat(longitude) : null }),
        updatedAt: new Date(),
      },
      include: {
        destinations: true,
      },
    })

    return NextResponse.json({
      success: true,
      data: tour,
    })
  } catch (error) {
    console.error('Error updating tours:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to update tour',
      },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idParam } = await params
    const id = parseInt(idParam)
    
    if (isNaN(id)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid tour ID',
        },
        { status: 400 }
      )
    }

    // Check if tour exists
    const existingTour = await prisma.tourss.findUnique({
      where: { id },
    })

    if (!existingTour) {
      return NextResponse.json(
        {
          success: false,
          error: 'Tour not found',
        },
        { status: 404 }
      )
    }

    // Delete the tour (bookings will be cascade deleted)
    await prisma.tours.delete({
      where: { id },
    })

    return NextResponse.json({
      success: true,
      message: 'Tour deleted successfully',
    })
  } catch (error) {
    console.error('Error deleting tours:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to delete tour',
      },
      { status: 500 }
    )
  }
}
