import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const imageId = parseInt(params.id);
    const body = await request.json();
    const { isPrimary, isPublished } = body;

    const gallery = await prisma.gallery.findUnique({
      where: { id: imageId },
    });

    if (!gallery) {
      return NextResponse.json(
        { success: false, error: "Image not found" },
        { status: 404 }
      );
    }

    // If setting as primary, unset other primary images of same type and reference
    if (isPrimary === true) {
      await prisma.gallery.updateMany({
        where: {
          type: gallery.type,
          referenceId: gallery.referenceId,
          isPrimary: true,
          id: { not: imageId },
        },
        data: { isPrimary: false },
      });
    }

    // Update the image
    const updated = await prisma.gallery.update({
      where: { id: imageId },
      data: {
        ...(isPrimary !== undefined && { isPrimary }),
        ...(isPublished !== undefined && { isPublished }),
      },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: updated,
      message: "Image updated successfully",
    });
  } catch (error) {
    console.error("Error updating image:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update image" },
      { status: 500 }
    );
  }
}
