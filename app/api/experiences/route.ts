import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { sanitizeAndRenderBlogContentV2 } from '@/lib/blog-content-utils' 
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '10')
    const checkDuplicate = searchParams.get('checkDuplicate') === 'true'
    const title = searchParams.get('title')
    const category = searchParams.get('category')

    // Handle duplicate checking
    if (checkDuplicate && title && category) {
      const existingExperience = await prisma.experiences.findFirst({
        where: {
          AND: [
            { title: { equals: title.trim() } },
            { category: { equals: category.trim() } },
            { isActive: true }
          ]
        }
      })

      return NextResponse.json({
        success: true,
        isDuplicate: !!existingExperience,
      })
    }
    
    const experiences = await prisma.experiences.findMany({
      take: limit,
      select: {
        id: true,
        title: true,
        description: true,
        category: true,
        image: true,
        duration: true,
        price: true,
        rating: true,
        featured: true,
        destinationId: true,
        destinations: {
          select: {
            id: true,
            name: true,
            location: true,
          },
        },
        _count: {
          select: {
            reviews: {
              where: {
                status: 'approved',
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    const experiencesWithReviewCount = experiences.map(exp => ({
      ...exp,
      reviewCount: exp._count.reviews,
      _count: undefined,
    }))

    return NextResponse.json(
      {
        success: true,
        data: experiencesWithReviewCount,
      },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
        },
      }
    )
  } catch (error) {
    console.error('Error fetching experiences:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch experiences',
      },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { title, description, category, image, images, duration, price, rating, featured, destinationId, mapLink, latitude, longitude } = body

    if (!title || !description || !category) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required fields',
        },
        { status: 400 }
      )
    }

    // Check for duplicate experience (same title and category)
    const existingExperience = await prisma.experiences.findFirst({
      where: {
        title: {
          equals: title.trim(),

        },
        category: {
          equals: category.trim()
        },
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

    if (existingExperience) {
      const destinationInfo = existingExperience.destinations 
        ? ` for ${existingExperience.destinations.name}` 
        : ''
      return NextResponse.json(
        {
          success: false,
          error: `An experience with the title "${title.trim()}" already exists in the "${category.trim()}" category${destinationInfo}. Please use a different title or category.`,
        },
        { status: 409 } // Conflict status code
      )
    }

    const experience = await prisma.experiences.create({
      data: {
        title: title.trim(),
        description: sanitizeAndRenderBlogContentV2(description.trim()),
        category: category.trim(),
        image: image && image.length > 0 ? image.trim() : null,
        duration: duration?.trim() || null,
        price: price ? parseFloat(price) : null,
        rating: rating ? parseFloat(rating) : 0,
        featured: featured || false,
        destinationId: destinationId ? parseInt(destinationId) : null,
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
      data: experience,
      message: 'Experience created successfully',
    })
  } catch (error: any) {
    console.error('Error creating experiences:', error)
    
    // Check for specific Prisma errors
    if (error.code === 'P2002') {
      return NextResponse.json(
        {
          success: false,
          error: 'An experience with this title already exists. Please try a different title.',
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
        error: error.message || 'Failed to create experience',
      },
      { status: 500 }
    )
  }
}

