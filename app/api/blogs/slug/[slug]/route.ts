import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params

    const blog = await prisma.blogs.findUnique({
      where: { slug },
    })

    if (!blog) {
      return NextResponse.json(
        {
          success: false,
          error: 'Blog not found',
        },
        { status: 404 }
      )
    }

    // Get related blogs (same category, excluding current)
    const relatedBlogs = await prisma.blogs.findMany({
      where: {
        category: blog.category,
        id: { not: blog.id },
        published: true,
      },
      take: 3,
      orderBy: {
        createdAt: 'desc',
      },
    })

    return NextResponse.json({
      success: true,
      data: blog,
      related: relatedBlogs,
    })
  } catch (error) {
    console.error('Error fetching blog:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch blog',
      },
      { status: 500 }
    )
  }
}
