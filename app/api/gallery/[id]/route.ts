import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: paramId } = await params;
    const id = parseInt(paramId)

    if (isNaN(id)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid gallery item ID',
        },
        { status: 400 }
      )
    }

    const galleryItem = await prisma.gallery.findUnique({
      where: { id },
    })

    if (!galleryItem) {
      return NextResponse.json(
        {
          success: false,
          error: 'Gallery item not found',
        },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: galleryItem,
    })
  } catch (error) {
    console.error('Error fetching gallery item:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch gallery item',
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
    const { id: paramId } = await params;
    const id = parseInt(paramId)

    if (isNaN(id)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid gallery item ID',
        },
        { status: 400 }
      )
    }

    const body = await request.json()
    const { title, description, imageUrl, type, referenceId, isPrimary, order, isPublished } = body

    const galleryItem = await prisma.gallery.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(imageUrl && { imageUrl }),
        ...(type && { type }),
        ...(referenceId !== undefined && { referenceId: referenceId ? parseInt(referenceId) : null }),
        ...(isPrimary !== undefined && { isPrimary }),
        ...(order !== undefined && { order: parseInt(order) || 0 }),
        ...(isPublished !== undefined && { isPublished }),
      },
    })

    return NextResponse.json({
      success: true,
      data: galleryItem,
    })
  } catch (error: any) {
    console.error('Error updating gallery item:', error)
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        {
          success: false,
          error: 'Gallery item not found',
        },
        { status: 404 }
      )
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to update gallery item',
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
    const { id: paramId } = await params;
    const id = parseInt(paramId)

    if (isNaN(id)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid gallery item ID',
        },
        { status: 400 }
      )
    }

    await prisma.gallery.delete({
      where: { id },
    })

    return NextResponse.json({
      success: true,
      message: 'Gallery item deleted successfully',
    })
  } catch (error: any) {
    console.error('Error deleting gallery item:', error)
    
    if (error.code === 'P2025') {
      return NextResponse.json(
        {
          success: false,
          error: 'Gallery item not found',
        },
        { status: 404 }
      )
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to delete gallery item',
      },
      { status: 500 }
    )
  }
}
