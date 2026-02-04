import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { sanitizeAndRenderBlogContentV2 } from '@/lib/blog-content-utils'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '10')
    
    const tours = await prisma.tours.findMany({
      take: limit,
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        id: true,
        title: true,
        description: true,
        duration: true,
        price: true,
        maxGroupSize: true,
        difficulty: true,
        image: true,
        images: true,
        featured: true,
        destinations: {
          select: {
            id: true,
            name: true,
            location: true,
          },
        },
      },
    })

    return NextResponse.json(
      {
        success: true,
        data: tours,
      },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
        },
      }
    )
  } catch (error) {
    console.error('Error fetching tours:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch tours',
      },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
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

    if (!title || !description || !destinationId || !duration || !price) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required fields',
        },
        { status: 400 }
      )
    }

    // Check for duplicate tour (same title and destination)
    const existingTour = await prisma.tours.findFirst({
      where: {
        title: {
          equals: title.trim()
        },
        destinationId: parseInt(destinationId),
        isActive: true
      },
      include: {
        destinations: {
          select: {
            name: true,
            location: true
          }
        }
      }
    })

    if (existingTour) {
      return NextResponse.json(
        {
          success: false,
          error: `A tour with the title "${title.trim()}" already exists for destination "${existingTour.destinations.name}". Please use a different title or destination.`,
        },
        { status: 409 } // Conflict status code
      )
    }

    const tour = await prisma.tours.create({
      data: {
        title: title.trim(),
        description: sanitizeAndRenderBlogContentV2(description.trim()),
        destinationId: parseInt(destinationId),
        duration: duration.trim(),
        price: parseFloat(price),
        maxGroupSize: maxGroupSize ? parseInt(maxGroupSize) : null,
        difficulty: difficulty?.trim() || null,
        image: image?.trim() || null,
        image: images && images.length > 0 ? images : null,
        featured: featured || false,
        mapLink: mapLink?.trim() || null,
        latitude: latitude ? parseFloat(latitude) : null,
        longitude: longitude ? parseFloat(longitude) : null,
        isActive: true,
        updatedAt: new Date(),
      },
      include: {
        destinations: {
          select: {
            name: true,
            location: true
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      data: tour,
      message: 'Tour created successfully',
    })
  } catch (error: any) {
    console.error('Error creating tours:', error)
    
    // Check for specific Prisma errors
    if (error.code === 'P2002') {
      return NextResponse.json(
        {
          success: false,
          error: 'A tour with this title already exists. Please try a different title.',
        },
        { status: 400 }
      )
    }
    
    if (error.code === 'P2003') {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid destination reference',
        },
        { status: 400 }
      )
    }

    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to create tour',
      },
      { status: 500 }
    )
  }
}

