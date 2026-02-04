import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET all attractions
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const destinationId = searchParams.get("destinationId");
    const type = searchParams.get("type");
    const isActive = searchParams.get("isActive");

    const where: Record<string, unknown> = {};
    
    if (destinationId) {
      where.destinationId = parseInt(destinationId);
    }
    if (type) {
      where.type = type;
    }
    if (isActive !== null) {
      where.isActive = isActive === "true";
    }

    const attractions = await prisma.attractions.findMany({
      where,
      include: {
        destinations: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        name: "asc",
      },
    });

    return NextResponse.json({
      success: true,
      data: attractions,
    });
  } catch (error) {
    console.error("Error fetching attractions:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch attractions" },
      { status: 500 }
    );
  }
}

// POST create new attraction
export async function POST(request: NextRequest) {
  try {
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
      isActive = true,
    } = body;

    if (!destinationId || !name) {
      return NextResponse.json(
        { success: false, error: "Destination ID and name are required" },
        { status: 400 }
      );
    }

    // Check if destination exists
    const destination = await prisma.destinations.findUnique({
      where: { id: destinationId },
    });

    if (!destination) {
      return NextResponse.json(
        { success: false, error: "Destination not found" },
        { status: 404 }
      );
    }

    const attraction = await prisma.attractions.create({
      data: {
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
      data: attraction,
    });
  } catch (error) {
    console.error("Error creating attraction:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create attraction" },
      { status: 500 }
    );
  }
}

