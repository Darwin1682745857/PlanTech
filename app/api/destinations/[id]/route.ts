import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { sanitizeAndRenderBlogContentV2 } from '@/lib/blog-content-utils' 

// Helper function to generate a unique slug
function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
    .substring(0, 200); // Limit length
}

// Helper function to ensure unique slug
async function getUniqueSlug(baseSlug: string, excludeId?: number): Promise<string> {
  let slug = baseSlug;
  let counter = 1;
  
  while (true) {
    const existing = await prisma.destinations.findFirst({
      where: {
        slug: slug,
        ...(excludeId && { NOT: { id: excludeId } })
      }
    });
    
    if (!existing) {
      return slug;
    }
    
    slug = `${baseSlug}-${counter}`;
    counter++;
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idParam } = await params
    const id = parseInt(idParam)

    if (isNaN(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid destination ID' },
        { status: 400 }
      )
    }

    const destination = await prisma.destinations.findUnique({
      where: { id },
      include: {
        provinces: true,
        reviews: {
          where: {
            status: 'approved',
          },
        },
      },
    })

    if (!destination) {
      return NextResponse.json(
        { success: false, error: 'Destination not found' },
        { status: 404 }
      )
    }

    // Transform data for frontend with proper serialization
    const approvedReviews = destination.reviews || []
    const reviewRating = approvedReviews.length > 0
      ? approvedReviews.reduce((sum, review) => sum + review.rating, 0) / approvedReviews.length
      : null
    
    // Parse images JSON field
    let images: string[] = [];
    if ((destination as any).images) {
      try {
        const imgData = (destination as any).images;
        images = Array.isArray(imgData) ? imgData : JSON.parse(String(imgData));
      } catch {
        images = [];
      }
    }
    
    const serializedDestination = {
      id: destination.id,
      name: destination.name,
      slug: destination.slug,
      description: destination.description,
      location: destination.location,
      provinceId: destination.provinceId,
      provinceName: destination.provinces?.provinceEn || null,
      latitude: destination.latitude,
      longitude: destination.longitude,
      image: destination.image,
      images: images, // Additional gallery images
      rating: reviewRating || destination.rating, // Use review average or fallback to admin rating
      adminRating: destination.rating, // Keep original admin rating
      reviewRating: reviewRating, // Calculated from reviews
      price: destination.price ? parseFloat(destination.price.toString()) : null,
      category: destination.category,
      featured: destination.featured,
      isActive: destination.isActive,
      reviewCount: approvedReviews.length,
      createdAt: destination.createdAt.toISOString(),
      updatedAt: destination.updatedAt.toISOString(),
    }

    return NextResponse.json({
      success: true,
      data: serializedDestination,
    })
  } catch (error) {
    console.error('Error fetching destinations:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch destination' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idParam } = await params
    const id = parseInt(idParam)

    if (isNaN(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid destination ID' },
        { status: 400 }
      )
    }

    const body = await request.json()
    const { name, description, location, provinceId, image, images, rating, price, category, latitude, longitude } = body

    // Check if destination exists
    const existingDestination = await prisma.destinations.findUnique({
      where: { id },
    })

    if (!existingDestination) {
      return NextResponse.json(
        { success: false, error: 'Destination not found' },
        { status: 404 }
      )
    }

    // Build update data object
    const updateData: any = {};

    // Update basic fields if provided
    if (name && name !== existingDestination.name) {
      updateData.name = name.trim();
      // Generate new slug if name changed
      const baseSlug = generateSlug(name);
      updateData.slug = await getUniqueSlug(baseSlug, id);
    }
    
    if (description !== undefined) {
      updateData.description = sanitizeAndRenderBlogContentV2(description.trim());
    }
    
    if (location !== undefined) {
      updateData.location = location.trim();
    }
    
    if (category !== undefined) {
      updateData.category = category.trim();
    }
    
    if (image !== undefined) {
      updateData.image = image || null;
    }
    
    // Handle images array (gallery)
    if (images !== undefined) {
      updateData.images = images && Array.isArray(images) ? images : null;
    }
    
    if (rating !== undefined) {
      updateData.rating = rating ? parseFloat(String(rating)) : 0;
    }
    
    if (price !== undefined) {
      updateData.price = price ? parseFloat(String(price)) : null;
    }
    
    if (latitude !== undefined) {
      updateData.latitude = latitude ? parseFloat(String(latitude)) : null;
    }
    
    if (longitude !== undefined) {
      updateData.longitude = longitude ? parseFloat(String(longitude)) : null;
    }

    // Handle province connection/disconnection
    if (provinceId !== undefined) {
      if (provinceId) {
        const parsedProvinceId = parseInt(String(provinceId));
        if (!isNaN(parsedProvinceId)) {
          // Check if province exists
          const province = await prisma.provinces.findUnique({
            where: { id: parsedProvinceId }
          });
          
          if (province) {
            updateData.provinceId = parsedProvinceId;
          }
        }
      } else {
        // Disconnect province
        updateData.provinceId = null;
      }
    }

    // Update destination
    const updatedDestination = await prisma.destinations.update({
      where: { id },
      data: updateData,
      include: {
        provinces: true,
      },
    })

    return NextResponse.json({
      success: true,
      data: {
        ...updatedDestination,
        price: updatedDestination.price ? parseFloat(updatedDestination.price.toString()) : null,
        images: (updatedDestination as any).images || [],
      },
      message: 'Destination updated successfully',
    })
  } catch (error: any) {
    console.error('Error updating destinations:', error)
    
    // Check for specific Prisma errors
    if (error.code === 'P2002') {
      return NextResponse.json(
        { success: false, error: 'A destination with this name already exists' },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update destination' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idParam } = await params
    const id = parseInt(idParam)

    if (isNaN(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid destination ID' },
        { status: 400 }
      )
    }

    // Check if destination exists
    const existingDestination = await prisma.destinations.findUnique({
      where: { id },
      include: {
        tours: {
          select: { id: true },
        },
      },
    })

    if (!existingDestination) {
      return NextResponse.json(
        { success: false, error: 'Destination not found' },
        { status: 404 }
      )
    }

    // Delete destination (this will cascade delete all associated tours and their bookings)
await prisma.destinations.delete({
      where: { id },
    })

    return NextResponse.json({
      success: true,
      message: `Destination deleted successfully. ${existingDestination.tours.length} associated tour(s) also deleted.`,
    })
  } catch (error) {
    console.error('Error deleting destinations:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete destination' },
      { status: 500 }
    )
  }
}
