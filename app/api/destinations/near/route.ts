import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const lat = parseFloat(searchParams.get("lat") || "");
    const lon = parseFloat(searchParams.get("lon") || "");
    const limit = parseInt(searchParams.get("limit") || "4");
    const radiusKm = parseFloat(searchParams.get("radius") || "50");

    if (Number.isNaN(lat) || Number.isNaN(lon)) {
      return NextResponse.json({ success: false, error: "Missing or invalid lat/lon" }, { status: 400 });
    }

    // Haversine / great-circle distance calculation in SQL (MySQL compatible)
    // Uses Earth radius in km (6371)
    const results: any[] = await prisma.$queryRaw`
      SELECT id, name as title, slug, description, image, rating, latitude, longitude,
        (6371 * acos(
          cos(radians(${lat})) * cos(radians(latitude)) * cos(radians(longitude) - radians(${lon})) +
          sin(radians(${lat})) * sin(radians(latitude))
        )) AS distance
      FROM destinations
      WHERE latitude IS NOT NULL AND longitude IS NOT NULL AND isActive = 1
      HAVING distance <= ${radiusKm}
      ORDER BY distance ASC
      LIMIT ${limit};
    `;

    return NextResponse.json({ success: true, data: results }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" } });
  } catch (error) {
    console.error("/api/destinations/near error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch nearby destinations" }, { status: 500 });
  }
}
