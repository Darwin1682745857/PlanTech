import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET single promo code by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const promoCodeId = parseInt(id);

    if (isNaN(promoCodeId)) {
      return NextResponse.json(
        { success: false, error: "Invalid promo code ID" },
        { status: 400 }
      );
    }

    const promoCode = await prisma.promo_codes.findUnique({
      where: { id: promoCodeId },
    });

    if (!promoCode) {
      return NextResponse.json(
        { success: false, error: "Promo code not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: promoCode,
    });
  } catch (error) {
    console.error("Error fetching promo code:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch promo code" },
      { status: 500 }
    );
  }
}

// PUT update promo code
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const promoCodeId = parseInt(id);

    if (isNaN(promoCodeId)) {
      return NextResponse.json(
        { success: false, error: "Invalid promo code ID" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const {
      code,
      description,
      discountType,
      discountValue,
      maxDiscount,
      minPurchase,
      maxUses,
      maxUsesPerUser,
      validFrom,
      validTo,
      applicableTo,
      specificIds,
      isActive,
    } = body;

    // Check if promo code exists
    const existingPromoCode = await prisma.promo_codes.findUnique({
      where: { id: promoCodeId },
    });

    if (!existingPromoCode) {
      return NextResponse.json(
        { success: false, error: "Promo code not found" },
        { status: 404 }
      );
    }

    // Check if new code conflicts with another promo code
    if (code && code.toUpperCase() !== existingPromoCode.code) {
      const conflictingCode = await prisma.promo_codes.findUnique({
        where: { code: code.toUpperCase() },
      });

      if (conflictingCode) {
        return NextResponse.json(
          { success: false, error: "Another promo code with this code already exists" },
          { status: 400 }
        );
      }
    }

    const updatedPromoCode = await prisma.promo_codes.update({
      where: { id: promoCodeId },
      data: {
        ...(code !== undefined && { code: code.toUpperCase() }),
        ...(description !== undefined && { description }),
        ...(discountType !== undefined && { discountType }),
        ...(discountValue !== undefined && { discountValue }),
        ...(maxDiscount !== undefined && { maxDiscount }),
        ...(minPurchase !== undefined && { minPurchase }),
        ...(maxUses !== undefined && { maxUses }),
        ...(maxUsesPerUser !== undefined && { maxUsesPerUser }),
        ...(validFrom !== undefined && { validFrom: new Date(validFrom) }),
        ...(validTo !== undefined && { validTo: new Date(validTo) }),
        ...(applicableTo !== undefined && { applicableTo: applicableTo ? JSON.parse(JSON.stringify(applicableTo)) : null }),
        ...(specificIds !== undefined && { specificIds: specificIds ? JSON.parse(JSON.stringify(specificIds)) : null }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    return NextResponse.json({
      success: true,
      data: updatedPromoCode,
    });
  } catch (error) {
    console.error("Error updating promo code:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update promo code" },
      { status: 500 }
    );
  }
}

// DELETE promo code
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const promoCodeId = parseInt(id);

    if (isNaN(promoCodeId)) {
      return NextResponse.json(
        { success: false, error: "Invalid promo code ID" },
        { status: 400 }
      );
    }

    // Check if promo code exists
    const existingPromoCode = await prisma.promo_codes.findUnique({
      where: { id: promoCodeId },
    });

    if (!existingPromoCode) {
      return NextResponse.json(
        { success: false, error: "Promo code not found" },
        { status: 404 }
      );
    }

    // Check if promo code is used in any bookings
    const bookingsWithCode = await prisma.bookings.count({
      where: { promoCodeId: promoCodeId },
    });

    if (bookingsWithCode > 0) {
      return NextResponse.json(
        { success: false, error: `Cannot delete promo code as it is used in ${bookingsWithCode} booking(s). Consider deactivating instead.` },
        { status: 400 }
      );
    }

    await prisma.promo_codes.delete({
      where: { id: promoCodeId },
    });

    return NextResponse.json({
      success: true,
      message: "Promo code deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting promo code:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete promo code" },
      { status: 500 }
    );
  }
}
