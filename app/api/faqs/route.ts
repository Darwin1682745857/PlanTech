import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET all FAQs
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const isActive = searchParams.get("isActive");

    const where: Record<string, unknown> = {};
    
    if (category) {
      where.category = category;
    }
    if (isActive !== null && isActive !== undefined) {
      where.isActive = isActive === "true";
    }

    const faqs = await prisma.faqs.findMany({
      where,
      orderBy: [
        { category: "asc" },
        { order: "asc" },
        { createdAt: "asc" },
      ],
    });

    return NextResponse.json({
      success: true,
      data: faqs,
    });
  } catch (error) {
    console.error("Error fetching FAQs:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch FAQs" },
      { status: 500 }
    );
  }
}

// POST create new FAQ
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      category,
      question,
      answer,
      order = 0,
      isActive = true,
    } = body;

    if (!category || !question || !answer) {
      return NextResponse.json(
        { success: false, error: "Category, question, and answer are required" },
        { status: 400 }
      );
    }

    const faq = await prisma.faqs.create({
      data: {
        category,
        question,
        answer,
        order,
        isActive,
      },
    });

    return NextResponse.json({
      success: true,
      data: faq,
    });
  } catch (error) {
    console.error("Error creating FAQ:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create FAQ" },
      { status: 500 }
    );
  }
}

