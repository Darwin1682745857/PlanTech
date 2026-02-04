import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { existsSync } from "fs";
import prisma from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const files = formData.getAll("files") as File[];
    const referenceType = formData.get("referenceType") as string;
    const referenceId = formData.get("referenceId") as string;

    if (!files || files.length === 0) {
      return NextResponse.json(
        { success: false, error: "No files provided" },
        { status: 400 }
      );
    }

    if (!referenceType || !referenceId) {
      return NextResponse.json(
        { success: false, error: "Reference type and ID are required" },
        { status: 400 }
      );
    }

    // Create upload directory if it doesn't exist
    const uploadDir = join(process.cwd(), "public", "uploads", referenceType);
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    const uploadedItems = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const metadataStr = formData.get(`metadata_${i}`) as string;
      const metadata = metadataStr ? JSON.parse(metadataStr) : {};

      // Generate unique filename
      const timestamp = Date.now();
      const randomStr = Math.random().toString(36).substring(7);
      const ext = file.name.split(".").pop();
      const filename = `${referenceType}-${referenceId}-${timestamp}-${randomStr}.${ext}`;

      // Save file
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const filepath = join(uploadDir, filename);
      await writeFile(filepath, buffer);

      // Save to database
      const imageUrl = `/uploads/${referenceType}/${filename}`;
      const galleryItem = await prisma.gallery.create({
        data: {
          title: metadata.title || null,
          description: metadata.description || null,
          imageUrl,
          type: referenceType,
          referenceId: parseInt(referenceId),
          isPrimary: metadata.isPrimary || false,
          order: metadata.order || i,
          isPublished: true,
        },
      });

      uploadedItems.push({
        id: galleryItem.id,
        imageUrl: galleryItem.imageUrl,
        title: galleryItem.title,
        description: galleryItem.description,
        type: metadata.type || "image",
        isPrimary: galleryItem.isPrimary,
      });
    }

    return NextResponse.json({
      success: true,
      count: uploadedItems.length,
      items: uploadedItems,
      message: `Successfully uploaded ${uploadedItems.length} files`,
    });
  } catch (error) {
    console.error("Error uploading files:", error);
    return NextResponse.json(
      { success: false, error: "Failed to upload files" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const referenceType = searchParams.get("type");
    const referenceId = searchParams.get("id");

    if (!referenceType || !referenceId) {
      return NextResponse.json(
        { success: false, error: "Type and ID are required" },
        { status: 400 }
      );
    }

    const items = await prisma.gallery.findMany({
      where: {
        type: referenceType,
        referenceId: parseInt(referenceId),
        isPublished: true,
      },
      orderBy: [
        { isPrimary: "desc" },
        { order: "asc" },
        { createdAt: "asc" },
      ],
    });

    return NextResponse.json({
      success: true,
      data: items,
    });
  } catch (error) {
    console.error("Error fetching gallery items:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch gallery items" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Gallery item ID is required" },
        { status: 400 }
      );
    }

    await prisma.gallery.delete({
      where: { id: parseInt(id) },
    });

    return NextResponse.json({
      success: true,
      message: "Gallery item deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting gallery item:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete gallery item" },
      { status: 500 }
    );
  }
}

