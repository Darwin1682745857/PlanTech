import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET() {
  try {
    const gallery = await prisma.gallery.findMany({
      orderBy: [
        { order: 'asc' },
        { createdAt: 'desc' },
      ],
    })

    return NextResponse.json({
      success: true,
      data: gallery,
    })
  } catch (error) {
    console.error('Error fetching gallery:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch gallery items',
      },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { title, description, imageUrl, type, referenceId, isPrimary, order, isPublished } = body

    if (!imageUrl || !type) {
      return NextResponse.json(
        {
          success: false,
          error: 'Image URL and type are required',
        },
        { status: 400 }
      )
    }

    const galleryItem = await prisma.gallery.create({
      data: {
        title,
        description,
        imageUrl,
        type,
        referenceId: referenceId ? parseInt(referenceId) : null,
        isPrimary: isPrimary || false,
        order: order ? parseInt(order) : 0,
        isPublished: isPublished !== undefined ? isPublished : true,
      },
    })

    return NextResponse.json({
      success: true,
      data: galleryItem,
    })
  } catch (error) {
    console.error('Error creating gallery item:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to create gallery item',
      },
      { status: 500 }
    )
  }
}

