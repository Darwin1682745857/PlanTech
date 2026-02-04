import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET all promo codes
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const isActive = searchParams.get("isActive");
    const code = searchParams.get("code");

    const where: Record<string, unknown> = {};
    
    if (isActive !== null && isActive !== undefined) {
      where.isActive = isActive === "true";
    }
    if (code) {
      where.code = code;
    }

    const promoCodes = await prisma.promo_codes.findMany({
      where,
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      data: promoCodes,
    });
  } catch (error) {
    console.error("Error fetching promo codes:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch promo codes" },
      { status: 500 }
    );
  }
}

// POST create new promo code
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      code,
      description,
      discountType,
      discountValue,
      maxDiscount,
      minPurchase,
      maxUses,
      maxUsesPerUser = 1,
      validFrom,
      validTo,
      applicableTo,
      specificIds,
      isActive = true,
    } = body;

    if (!code || !discountType || !discountValue || !validFrom || !validTo) {
      return NextResponse.json(
        { success: false, error: "Code, discount type, discount value, valid from, and valid to are required" },
        { status: 400 }
      );
    }

    // Check if code already exists
    const existingCode = await prisma.promo_codes.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (existingCode) {
      return NextResponse.json(
        { success: false, error: "Promo code already exists" },
        { status: 400 }
      );
    }

    const promoCode = await prisma.promo_codes.create({
      data: {
        code: code.toUpperCase(),
        description,
        discountType,
        discountValue,
        maxDiscount,
        minPurchase,
        maxUses,
        maxUsesPerUser,
        validFrom: new Date(validFrom),
        validTo: new Date(validTo),
        applicableTo: applicableTo ? JSON.parse(JSON.stringify(applicableTo)) : null,
        specificIds: specificIds ? JSON.parse(JSON.stringify(specificIds)) : null,
        isActive,
      },
    });

    return NextResponse.json({
      success: true,
      data: promoCode,
    });
  } catch (error) {
    console.error("Error creating promo code:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create promo code" },
      { status: 500 }
    );
  }
}

