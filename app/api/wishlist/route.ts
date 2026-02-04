import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const email = url.searchParams.get("email");
    if (!email) {
      return NextResponse.json({ success: false, error: "Missing email" }, { status: 400 });
    }

    const user = await prisma.users.findUnique({ where: { email } });
    if (!user) return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });

    const items = await prisma.wishlist.findMany({ where: { userId: user.id } });

    return NextResponse.json({ success: true, data: items });
  } catch (error) {
    console.error("Wishlist GET error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch wishlist" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { itemType, itemId, email } = body;
    if (!email) return NextResponse.json({ success: false, error: "Not authenticated" }, { status: 401 });
    if (!itemType || !itemId) return NextResponse.json({ success: false, error: "Missing fields" }, { status: 400 });

    const user = await prisma.users.findUnique({ where: { email } });
    if (!user) return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });

    // Check existing
    const existing = await prisma.wishlist.findUnique({ where: { userId_itemType_itemId: { userId: user.id, itemType, itemId: Number(itemId) } } });

    if (existing) {
      // remove
      await prisma.wishlist.delete({ where: { id: existing.id } });
      return NextResponse.json({ success: true, action: "removed" });
    }

    // create
    const created = await prisma.wishlist.create({ data: { userId: user.id, itemType, itemId: Number(itemId) } });
    return NextResponse.json({ success: true, action: "added", data: created });
  } catch (error) {
    console.error("Wishlist POST error:", error);
    return NextResponse.json({ success: false, error: "Failed to update wishlist" }, { status: 500 });
  }
}