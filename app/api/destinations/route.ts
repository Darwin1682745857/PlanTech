import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { sanitizeAndRenderBlogContentV2, breakLongWordsInHtml, stripHtmlToText } from '@/lib/blog-content-utils'

const MAX_DESCRIPTION_LENGTH = 2000 // server-side limit to prevent layout and DB bloat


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

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    // Pagination parameters
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '0') // 0 means no limit (for backward compatibility)
    const category = searchParams.get('category')
    const featured = searchParams.get('featured')
    const search = searchParams.get('search')
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const sortOrder = searchParams.get('sortOrder') || 'desc'
    // Additional filter params
    const minPrice = searchParams.get('minPrice')
    const maxPrice = searchParams.get('maxPrice')
    const minRating = searchParams.get('minRating')
    const locationFilter = searchParams.get('location')

    // Build where clause for filtering
    const where: any = {
      isActive: true,
    }
    
    if (category && category !== 'all') {
      where.category = {
        equals: category,
        mode: 'insensitive' // Case-insensitive matching
      }
    }
    
    if (featured === 'true') {
      where.featured = true
    }
    
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
        { location: { contains: search } },
      ]
    }

    // Location filter (contains)
    if (locationFilter && locationFilter !== 'all') {
      where.location = { contains: locationFilter }
    }

    // Price range filters
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice);
      if (maxPrice) where.price.lte = parseFloat(maxPrice);
    }

    // Minimum rating filter
    if (minRating) {
      where.rating = { gte: parseFloat(minRating) };
    }

    // Build orderBy clause (array form for Prisma)
    const orderBy: any[] = []
    // Map client sort values to database order
    if (sortBy === 'price-low') {
      orderBy.push({ price: 'asc' })
    } else if (sortBy === 'price-high') {
      orderBy.push({ price: 'desc' })
    } else if (sortBy === 'rating') {
      orderBy.push({ rating: sortOrder })
    } else if (sortBy === 'name') {
      orderBy.push({ name: 'asc' })
    } else if (sortBy === 'featured') {
      // Sort featured first then newest
      orderBy.push({ featured: 'desc' })
      orderBy.push({ createdAt: 'desc' })
    } else {
      orderBy.push({ createdAt: sortOrder })
    }

    // Get total count for pagination
    const totalCount = await prisma.destinations.count({ where })

    // Build query options
    const queryOptions: any = {
      where,
      orderBy,
      include: {
        provinces: true,
        reviews: {
          where: {
            status: 'approved',
          },
        },
      },
    }

    // Apply pagination only if limit is specified
    if (limit > 0) {
      queryOptions.take = limit
      queryOptions.skip = (page - 1) * limit
    }

    const destinations = await prisma.destinations.findMany(queryOptions)

    // Transform data for frontend with proper serialization
    const destinationsWithReviewCount = destinations.map(dest => {
      // Calculate average rating from approved reviews
      const approvedReviews = dest.reviews || []
      const reviewRating = approvedReviews.length > 0
        ? approvedReviews.reduce((sum, review) => sum + review.rating, 0) / approvedReviews.length
        : null
      
      // Parse images JSON field
      let images: string[] = [];
      if (dest.images) {
        try {
          images = Array.isArray(dest.images) ? dest.images : JSON.parse(String(dest.images));
        } catch {
          images = [];
        }
      }
      
      return {
        id: dest.id,
        name: dest.name,
        slug: dest.slug,
        description: dest.description,
        location: dest.location,
        provinceId: dest.provinceId,
        provinceName: dest.provinces?.provinceEn || null,
        latitude: dest.latitude,
        longitude: dest.longitude,
        image: dest.image,
        images: images, // Additional gallery images
        rating: reviewRating || dest.rating, // Use review average or fallback to admin rating
        adminRating: dest.rating, // Keep original admin rating
        reviewRating: reviewRating, // Calculated from reviews
        price: dest.price ? parseFloat(dest.price.toString()) : null,
        category: dest.category,
        featured: dest.featured,
        isActive: dest.isActive,
        reviewCount: approvedReviews.length,
        createdAt: dest.createdAt.toISOString(),
        updatedAt: dest.updatedAt.toISOString(),
      }
    })

    return NextResponse.json({
      success: true,
      data: destinationsWithReviewCount,
      pagination: {
        page,
        limit: limit || totalCount,
        totalCount,
        totalPages: limit > 0 ? Math.ceil(totalCount / limit) : 1,
        hasMore: limit > 0 ? page * limit < totalCount : false,
      },
    }, {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
      },
    })
  } catch (error) {
    console.error('Error fetching destinations:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch destinations',
      },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, description, location, provinceId, image, images, rating, price, category, latitude, longitude } = body

    // Validate required fields
    if (!name || !description || !location || !category) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required fields: name, description, location, and category are required',
        },
        { status: 400 }
      )
    }

    // Check for duplicate destination (same name and location)
    const existingDestination = await prisma.destinations.findFirst({
      where: {
        name: {
          equals: name.trim(),
        },
        location: {
          equals: location.trim(),
        },
        isActive: true
      }
    })

    if (existingDestination) {
      return NextResponse.json(
        {
          success: false,
          error: `A destination with the name "${name.trim()}" already exists in ${location.trim()}. Please use a different name or location.`,
        },
        { status: 409 } // Conflict status code
      )
    }

    // Generate a unique slug from the name
    const baseSlug = generateSlug(name);
    const uniqueSlug = await getUniqueSlug(baseSlug);

    // Sanitize and break long words so we don't get layout overflow
    let descHtml = sanitizeAndRenderBlogContentV2(description.trim())
    descHtml = breakLongWordsInHtml(descHtml, 120)
    const plainDesc = stripHtmlToText(descHtml)
    if (plainDesc.length > MAX_DESCRIPTION_LENGTH) {
      return NextResponse.json({ success: false, error: `Description is too long (max ${MAX_DESCRIPTION_LENGTH} characters).` }, { status: 400 })
    }

    // Build the create data object
    const createData: any = {
      name: name.trim(),
      slug: uniqueSlug,
      description: descHtml,
      location: location.trim(),
      category: category.trim(),
      rating: rating ? parseFloat(String(rating)) : 0,
      price: price ? parseFloat(String(price)) : null,
      latitude: latitude ? parseFloat(String(latitude)) : null,
      longitude: longitude ? parseFloat(String(longitude)) : null,
      image: image || null,
      images: images && Array.isArray(images) ? images : null, // Store additional images as JSON
      featured: false,
      isActive: true,
    };

    // Handle province connection if provided
    if (provinceId) {
      const parsedProvinceId = parseInt(String(provinceId));
      if (!isNaN(parsedProvinceId)) {
        // Check if province exists
        const province = await prisma.provinces.findUnique({
          where: { id: parsedProvinceId }
        });
        
        if (province) {
          createData.provinceId = parsedProvinceId;
        }
      }
    }

    const destination = await prisma.destinations.create({
      data: createData,
      include: {
        provinces: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        ...destination,
        price: destination.price ? parseFloat(destination.price.toString()) : null,
        images: destination.images || [],
      },
      message: 'Destination created successfully',
    })
  } catch (error: any) {
    console.error('Error creating destinations:', error)
    
    // Check for specific Prisma errors
    if (error.code === 'P2002') {
      return NextResponse.json(
        {
          success: false,
          error: 'A destination with this slug already exists. Please try a different name.',
        },
        { status: 400 }
      )
    }
    
    if (error.code === 'P2003') {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid province reference',
        },
        { status: 400 }
      )
    }

    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to create destination',
      },
      { status: 500 }
    )
  }
}

