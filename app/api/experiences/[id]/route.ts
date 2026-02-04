import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idStr } = await params
    const id = parseInt(idStr)

    if (isNaN(id)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid experience ID',
        },
        { status: 400 }
      )
    }

    const experience = await prisma.experiences.findUnique({
      where: { id },
    })

    if (!experience) {
      return NextResponse.json(
        {
          success: false,
          error: 'Experience not found',
        },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: experience,
    })
  } catch (error) {
    console.error('Error fetching experiences:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch experience',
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
          error: 'Invalid experience ID',
        },
        { status: 400 }
      )
    }

    const body = await request.json()
    const { title, description, category, image, duration, price, rating, featured, destinations, mapLink, latitude, longitude } = body

    const experience = await prisma.experiences.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(description && { description }),
        ...(category && { category }),
        ...(image !== undefined && { image }),
        ...(image !== undefined && { image: image && image.length > 0 ? image : null }),
        ...(duration !== undefined && { duration }),
        ...(price !== undefined && { price: price ? parseFloat(price) : null }),
        ...(rating !== undefined && { rating: rating ? parseFloat(rating) : 0 }),
        ...(featured !== undefined && { featured }),
        ...(destinations !== undefined && { destinations: destinations ? parseInt(destinations) : null }),
        ...(mapLink !== undefined && { mapLink }),
        ...(latitude !== undefined && { latitude: latitude ? parseFloat(latitude) : null }),
        ...(longitude !== undefined && { longitude: longitude ? parseFloat(longitude) : null }),
        updatedAt: new Date(),
      },
    })

    return NextResponse.json({
      success: true,
      data: experience,
    })
  } catch (error: any) {
    console.error('Error updating experiences:', error)
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        {
          success: false,
          error: 'Experience not found',
        },
        { status: 404 }
      )
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to update experience',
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
          error: 'Invalid experience ID',
        },
        { status: 400 }
      )
    }

    await prisma.experiences.delete({
      where: { id },
    })

    return NextResponse.json({
      success: true,
      message: 'Experience deleted successfully',
    })
  } catch (error: any) {
    console.error('Error deleting experiences:', error)
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        {
          success: false,
          error: 'Experience not found',
        },
        { status: 404 }
      )
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to delete experience',
      },
      { status: 500 }
    )
  }
}
