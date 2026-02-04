import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// GET all reviews with filtering
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tourId = searchParams.get("tourId");
    const destinationId = searchParams.get("destinationId");
    const experienceId = searchParams.get("experienceId");
    const userId = searchParams.get("userId");
    const status = searchParams.get("status");
    const limit = searchParams.get("limit");

    const where: Record<string, unknown> = {};

    if (tourId) where.tourId = parseInt(tourId);
    if (destinationId) where.destinationId = parseInt(destinationId);
    if (experienceId) where.experienceId = parseInt(experienceId);
    if (userId) where.userId = parseInt(userId);
    if (status) where.status = status;

    const reviews = await prisma.reviews.findMany({
      where,
      include: {
        users: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
        tours: {
          select: {
            id: true,
            title: true,
            image: true,
          },
        },
        destinations: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
        experiences: {
          select: {
            id: true,
            title: true,
            image: true,
          },
        },
        review_responses: {
          include: {
            admin_users: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: limit ? parseInt(limit) : undefined,
    });

    return NextResponse.json({
      success: true,
      data: reviews,
    });
  } catch (error) {
    console.error("Error fetching reviews:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch reviews" },
      { status: 500 }
    );
  }
}

// POST create new review
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      userId,
      tourId,
      destinationId,
      experienceId,
      rating,
      title,
      comment,
      photos,
      verifiedPurchase,
    } = body;

    // Validate required fields
    if (!userId || !rating || !comment) {
      return NextResponse.json(
        { success: false, error: "User ID, rating, and comment are required" },
        { status: 400 }
      );
    }

    // Must have at least one item being reviewed
    if (!tourId && !destinationId && !experienceId) {
      return NextResponse.json(
        {
          success: false,
          error: "Must specify a tour, destination, or experience to review",
        },
        { status: 400 }
      );
    }

    // Rating must be between 1 and 5
    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { success: false, error: "Rating must be between 1 and 5" },
        { status: 400 }
      );
    }

    // Validate lengths for title and comment
    const TITLE_MAX = 100;
    const COMMENT_MAX = 1000;

    if (title && typeof title === 'string' && title.length > TITLE_MAX) {
      return NextResponse.json(
        { success: false, error: `Title must be less than ${TITLE_MAX} characters` },
        { status: 400 }
      );
    }

    if (!comment || typeof comment !== 'string' || comment.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Comment is required' },
        { status: 400 }
      );
    }

    if (comment.length > COMMENT_MAX) {
      return NextResponse.json(
        { success: false, error: `Comment must be less than ${COMMENT_MAX} characters` },
        { status: 400 }
      );
    }

    // Check if user has already reviewed this item
    const existingReview = await prisma.reviews.findFirst({
      where: {
        userId,
        ...(tourId && { tourId }),
        ...(destinationId && { destinationId }),
        ...(experienceId && { experienceId }),
      },
    });

    if (existingReview) {
      return NextResponse.json(
        { success: false, error: "You have already reviewed this item" },
        { status: 400 }
      );
    }

    // If verifiedPurchase is true, check if user has actually booked/purchased
    let verified = false;
    if (verifiedPurchase) {
      if (tourId) {
        const booking = await prisma.booking_tours.findFirst({
          where: {
            tourId,
            userId,
            status: { in: ["confirmed", "completed"] },
          },
        });
        verified = !!booking;
      } else if (experienceId) {
        const booking = await prisma.booking_experiences.findFirst({
          where: {
            experienceId,
            userId,
            status: { in: ["confirmed", "completed"] },
          },
        });
        verified = !!booking;
      }
    }

    const review = await prisma.reviews.create({
      data: {
        userId,
        tourId: tourId || null,
        destinationId: destinationId || null,
        experienceId: experienceId || null,
        rating,
        title: title || null,
        comment,
        photos: photos || null,
        verifiedPurchase: verified,
        status: "pending", // Default to pending for moderation
      },
      include: {
        users: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: review,
      message: "Review submitted successfully and is pending approval",
    });
  } catch (error) {
    console.error("Error creating reviews:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create review" },
      { status: 500 }
    );
  }
}

