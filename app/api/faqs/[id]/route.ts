import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET single FAQ by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const faqId = parseInt(id);

    if (isNaN(faqId)) {
      return NextResponse.json(
        { success: false, error: "Invalid FAQ ID" },
        { status: 400 }
      );
    }

    const faq = await prisma.faqs.findUnique({
      where: { id: faqId },
    });

    if (!faq) {
      return NextResponse.json(
        { success: false, error: "FAQ not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: faq,
    });
  } catch (error) {
    console.error("Error fetching FAQ:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch FAQ" },
      { status: 500 }
    );
  }
}

// PUT update FAQ
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const faqId = parseInt(id);

    if (isNaN(faqId)) {
      return NextResponse.json(
        { success: false, error: "Invalid FAQ ID" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const {
      category,
      question,
      answer,
      order,
      isActive,
    } = body;

    // Check if FAQ exists
    const existingFaq = await prisma.faqs.findUnique({
      where: { id: faqId },
    });

    if (!existingFaq) {
      return NextResponse.json(
        { success: false, error: "FAQ not found" },
        { status: 404 }
      );
    }

    const updatedFaq = await prisma.faqs.update({
      where: { id: faqId },
      data: {
        ...(category !== undefined && { category }),
        ...(question !== undefined && { question }),
        ...(answer !== undefined && { answer }),
        ...(order !== undefined && { order }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    return NextResponse.json({
      success: true,
      data: updatedFaq,
    });
  } catch (error) {
    console.error("Error updating FAQ:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update FAQ" },
      { status: 500 }
    );
  }
}

// DELETE FAQ
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const faqId = parseInt(id);

    if (isNaN(faqId)) {
      return NextResponse.json(
        { success: false, error: "Invalid FAQ ID" },
        { status: 400 }
      );
    }

    // Check if FAQ exists
    const existingFaq = await prisma.faqs.findUnique({
      where: { id: faqId },
    });

    if (!existingFaq) {
      return NextResponse.json(
        { success: false, error: "FAQ not found" },
        { status: 404 }
      );
    }

    await prisma.faqs.delete({
      where: { id: faqId },
    });

    return NextResponse.json({
      success: true,
      message: "FAQ deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting FAQ:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete FAQ" },
      { status: 500 }
    );
  }
}
