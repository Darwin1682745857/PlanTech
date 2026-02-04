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
          error: 'Invalid blog ID',
        },
        { status: 400 }
      )
    }

    const blog = await prisma.blogs.findUnique({
      where: { id },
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

    return NextResponse.json({
      success: true,
      data: blog,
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
          error: 'Invalid blog ID',
        },
        { status: 400 }
      )
    }

    const body = await request.json()
    const { title, slug, content, excerpt, image, author, category, published } = body

    const EXCERPT_MAX = 500;
    const CONTENT_MAX = 20000;

    // If slug is being updated, check for duplicates
    if (slug) {
      const existingBlog = await prisma.blogs.findFirst({
        where: {
          slug,
          NOT: { id },
        },
      })

      if (existingBlog) {
        return NextResponse.json(
          {
            success: false,
            error: 'A blog with this slug already exists',
          },
          { status: 400 }
        )
      }
    }

    // Validate lengths if provided
    if (excerpt && excerpt.length > EXCERPT_MAX) {
      return NextResponse.json(
        {
          success: false,
          error: `Excerpt must be less than ${EXCERPT_MAX} characters`,
        },
        { status: 400 }
      )
    }

    if (content && content.replace(/<[^>]*>/g, "").length > CONTENT_MAX) {
      return NextResponse.json(
        {
          success: false,
          error: `Content must be less than ${CONTENT_MAX} characters`,
        },
        { status: 400 }
      )
    }

    const blog = await prisma.blogs.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(slug && { slug }),
        ...(content && { content }),
        ...(excerpt !== undefined && { excerpt }),
        ...(image !== undefined && { image }),
        ...(author && { author }),
        ...(category && { category }),
        ...(published !== undefined && { published }),
      },
    })

    return NextResponse.json({
      success: true,
      data: blog,
    })
  } catch (error: any) {
    console.error('Error updating blog:', error)
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        {
          success: false,
          error: 'Blog not found',
        },
        { status: 404 }
      )
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to update blog',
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
          error: 'Invalid blog ID',
        },
        { status: 400 }
      )
    }

    await prisma.blogs.delete({
      where: { id },
    })

    return NextResponse.json({
      success: true,
      message: 'Blog deleted successfully',
    })
  } catch (error: any) {
    console.error('Error deleting blog:', error)
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        {
          success: false,
          error: 'Blog not found',
        },
        { status: 404 }
      )
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to delete blog',
      },
      { status: 500 }
    )
  }
}
