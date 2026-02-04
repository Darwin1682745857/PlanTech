import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET single attraction by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const attractionId = parseInt(id);

    if (isNaN(attractionId)) {
      return NextResponse.json(
        { success: false, error: "Invalid attraction ID" },
        { status: 400 }
      );
    }

    const attraction = await prisma.attractions.findUnique({
      where: { id: attractionId },
      include: {
        destinations: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!attraction) {
      return NextResponse.json(
        { success: false, error: "Attraction not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: attraction,
    });
  } catch (error) {
    console.error("Error fetching attraction:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch attraction" },
      { status: 500 }
    );
  }
}

// PUT update attraction
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const attractionId = parseInt(id);

    if (isNaN(attractionId)) {
      return NextResponse.json(
        { success: false, error: "Invalid attraction ID" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const {
      destinationId,
      name,
      description,
      type,
      latitude,
      longitude,
      address,
      image,
      rating,
      entryFee,
      openingHours,
      isActive,
    } = body;

    // Check if attraction exists
    const existingAttraction = await prisma.attractionsssss.findUnique({
      where: { id: attractionId },
    });

    if (!existingAttraction) {
      return NextResponse.json(
        { success: false, error: "Attraction not found" },
        { status: 404 }
      );
    }

    // If destinationId is being changed, verify it exists
    if (destinationId && destinationId !== existingAttraction.destinationId) {
      const destination = await prisma.destinations.findUnique({
        where: { id: destinationId },
      });

      if (!destination) {
        return NextResponse.json(
          { success: false, error: "Destination not found" },
          { status: 404 }
        );
      }
    }

    const updatedAttraction = await prisma.attractions.update({
      where: { id: attractionId },
      data: {
        ...(destinationId !== undefined && { destinationId }),
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(type !== undefined && { type }),
        ...(latitude !== undefined && { latitude }),
        ...(longitude !== undefined && { longitude }),
        ...(address !== undefined && { address }),
        ...(image !== undefined && { image }),
        ...(rating !== undefined && { rating }),
        ...(entryFee !== undefined && { entryFee }),
        ...(openingHours !== undefined && { openingHours }),
        ...(isActive !== undefined && { isActive }),
      },
      include: {
        destinations: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: updatedAttraction,
    });
  } catch (error) {
    console.error("Error updating attraction:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update attraction" },
      { status: 500 }
    );
  }
}

// DELETE attraction
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const attractionId = parseInt(id);

    if (isNaN(attractionId)) {
      return NextResponse.json(
        { success: false, error: "Invalid attraction ID" },
        { status: 400 }
      );
    }

    // Check if attraction exists
    const existingAttraction = await prisma.attractions.findUnique({
      where: { id: attractionId },
    });

    if (!existingAttraction) {
      return NextResponse.json(
        { success: false, error: "Attraction not found" },
        { status: 404 }
      );
    }

    await prisma.attractions.delete({
      where: { id: attractionId },
    });

    return NextResponse.json({
      success: true,
      message: "Attraction deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting attraction:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete attraction" },
      { status: 500 }
    );
  }
}
