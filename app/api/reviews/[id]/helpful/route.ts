import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// POST mark review as helpful/not helpful
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const reviewId = parseInt(id);
    const body = await request.json();
    const { helpful } = body; // true for helpful, false for not helpful

    if (isNaN(reviewId)) {
      return NextResponse.json(
        { success: false, error: "Invalid review ID" },
        { status: 400 }
      );
    }

    if (typeof helpful !== "boolean") {
      return NextResponse.json(
        { success: false, error: "Helpful parameter must be a boolean" },
        { status: 400 }
      );
    }

    const review = await prisma.reviews.findUnique({
      where: { id: reviewId },
    });

    if (!review) {
      return NextResponse.json(
        { success: false, error: "Review not found" },
        { status: 404 }
      );
    }

    const updatedReview = await prisma.reviews.update({
      where: { id: reviewId },
      data: {
        ...(helpful
          ? { helpfulCount: { increment: 1 } }
          : { notHelpfulCount: { increment: 1 } }),
      },
    });

    return NextResponse.json({
      success: true,
      data: updatedReview,
    });
  } catch (error) {
    console.error("Error updating review helpfulness:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update review" },
      { status: 500 }
    );
  }
}
