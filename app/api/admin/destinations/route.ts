import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sanitizeAndRenderBlogContentV2, breakLongWordsInHtml, stripHtmlToText } from '@/lib/blog-content-utils'

const MAX_DESCRIPTION_LENGTH = 2000 // enforce a server-side maximum for destination descriptions

export async function GET() {
  try {
    const destinations = await prisma.destinations.findMany({
      include: {
        _count: {
          select: {
            bookings: true,
            reviewList: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return NextResponse.json({ destinations })
  } catch (error) {
    console.error('Error fetching destinations:', error)
    return NextResponse.json({ error: 'Failed to fetch destinations' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json()

    // sanitize and apply long-word breaks, then enforce server-side maximum length
    let descriptionHtml = data.description ? sanitizeAndRenderBlogContentV2(String(data.description).trim()) : ''
    descriptionHtml = breakLongWordsInHtml(descriptionHtml, 120)

    const plain = stripHtmlToText(descriptionHtml)
    if (plain.length > MAX_DESCRIPTION_LENGTH) {
      return NextResponse.json({ error: `Description is too long (max ${MAX_DESCRIPTION_LENGTH} characters).` }, { status: 400 })
    }

    const destination = await prisma.destinations.create({
      data: {
        name: data.name,
        nameKm: data.nameKm,
        description: descriptionHtml,
        category: data.category,
        location: data.location,
        rating: data.rating || 0,
        reviews: 0,
        imageUrl: data.imageUrl,
        price: data.price,
        duration: data.duration,
        featured: data.featured || false,
      },
    })

    return NextResponse.json({ destination })
  } catch (error) {
    console.error('Error creating destinations:', error)
    return NextResponse.json({ error: 'Failed to create destination' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const { destinationId } = await request.json()

    await prisma.destinations.delete({
      where: { id: destinationId },
    })

    return NextResponse.json({ message: 'Destination deleted successfully' })
  } catch (error) {
    console.error('Error deleting destinations:', error)
    return NextResponse.json({ error: 'Failed to delete destination' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const { destinationId, ...data } = await request.json()

    // If description present, sanitize & enforce max length
    if (data.description !== undefined) {
      let sanitized = String(data.description ? data.description : '').trim()
      sanitized = sanitizeAndRenderBlogContentV2(sanitized)
      sanitized = breakLongWordsInHtml(sanitized, 120)
      const plain = stripHtmlToText(sanitized)
      if (plain.length > MAX_DESCRIPTION_LENGTH) {
        return NextResponse.json({ error: `Description is too long (max ${MAX_DESCRIPTION_LENGTH} characters).` }, { status: 400 })
      }
      data.description = sanitized
    }

    const destination = await prisma.destinations.update({
      where: { id: destinationId },
      data,
    })

    return NextResponse.json({ destination })
  } catch (error) {
    console.error('Error updating destinations:', error)
    return NextResponse.json({ error: 'Failed to update destination' }, { status: 500 })
  }
}

