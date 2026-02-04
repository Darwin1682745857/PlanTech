import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// GET all provinces
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");

    const where: any = {};

    if (search) {
      where.OR = [
        { provinceEn: { contains: search } },
        { provinceKh: { contains: search } },
      ];
    }

    const provinces = await prisma.provinces.findMany({
      where,
      orderBy: {
        provinceCode: 'asc',
      },
    });

    return NextResponse.json({
      success: true,
      data: provinces,
    });
  } catch (error) {
    console.error("Error fetching provinces:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch provinces" },
      { status: 500 }
    );
  }
}
