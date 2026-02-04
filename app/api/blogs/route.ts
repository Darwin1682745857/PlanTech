import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET() {
  try {
    const blogs = await prisma.blogs.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    })

    return NextResponse.json({
      success: true,
      data: blogs,
    })
  } catch (error) {
    console.error('Error fetching blogs:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch blogs',
      },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { title, slug, content, excerpt, image, author, category, published } = body

    const EXCERPT_MAX = 500;
    const CONTENT_MAX = 20000;

    if (!title || !slug || !content || !author || !category) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required fields',
        },
        { status: 400 }
      )
    }

    // Length validations
    if (excerpt && excerpt.length > EXCERPT_MAX) {
      return NextResponse.json(
        {
          success: false,
          error: `Excerpt must be less than ${EXCERPT_MAX} characters`,
        },
        { status: 400 }
      )
    }

    const contentPlain = (content || "").replace(/<[^>]*>/g, "");
    if (contentPlain.length > CONTENT_MAX) {
      return NextResponse.json(
        {
          success: false,
          error: `Content must be less than ${CONTENT_MAX} characters`,
        },
        { status: 400 }
      )
    }

    const blog = await prisma.blogs.create({
      data: {
        title,
        slug,
        content,
        excerpt,
        image,
        author,
        category,
        published: published || false,
        updatedAt: new Date(),
      },
    })

    return NextResponse.json({
      success: true,
      data: blog,
    })
  } catch (error) {
    console.error('Error creating blog:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to create blog',
      },
      { status: 500 }
    )
  }
}

