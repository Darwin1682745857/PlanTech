import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const reviews = await prisma.reviews.findMany({
      include: {
        users: {
          select: {
            name: true,
            email: true,
          },
        },
        destinations: {
          select: {
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return NextResponse.json({ reviews })
  } catch (error) {
    console.error('Error fetching reviews:', error)
    return NextResponse.json({ error: 'Failed to fetch reviews' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const { reviewId } = await request.json()

    await prisma.reviews.delete({
      where: { id: reviewId },
    })

    return NextResponse.json({ message: 'Review deleted successfully' })
  } catch (error) {
    console.error('Error deleting reviews:', error)
    return NextResponse.json({ error: 'Failed to delete review' }, { status: 500 })
  }
}

