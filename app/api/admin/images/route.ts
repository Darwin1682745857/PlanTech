import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import path from "path";
import fs from "fs/promises";

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");
    const referenceId = searchParams.get("referenceId");

    let query: any = {};
    if (type) query.type = type;
    if (referenceId) query.referenceId = parseInt(referenceId);

    const galleries = await prisma.gallery.findMany({
      where: query,
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      data: galleries,
      count: galleries.length,
    });
  } catch (error) {
    console.error("Error fetching images:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch images" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const type = formData.get("type") as string;
    const referenceId = formData.get("referenceId")
      ? parseInt(formData.get("referenceId") as string)
      : null;
    const isPrimary = formData.get("isPrimary") === "true";
    const adminId = formData.get("adminId")
      ? parseInt(formData.get("adminId") as string)
      : null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No file provided" },
        { status: 400 }
      );
    }

    if (!type) {
      return NextResponse.json(
        { success: false, error: "Type is required" },
        { status: 400 }
      );
    }

    // Generate unique filename
    const timestamp = Date.now();
    const filename = `${timestamp}-${file.name.replace(/\s+/g, "-")}`;
    const uploadDir = path.join(process.cwd(), "public", "uploads", type);

    // Create directory if it doesn't exist
    await fs.mkdir(uploadDir, { recursive: true });

    // Save file
    const filepath = path.join(uploadDir, filename);
    const buffer = await file.arrayBuffer();
    await fs.writeFile(filepath, Buffer.from(buffer));

    // If setting as primary, unset other primary images
    if (isPrimary && referenceId) {
      await prisma.gallery.updateMany({
        where: { referenceId, type, isPrimary: true },
        data: { isPrimary: false },
      });
    }

    // Create gallery entry
    const gallery = await prisma.gallery.create({
      data: {
        title: title || file.name,
        description,
        imageUrl: `/uploads/${type}/${filename}`,
        type,
        referenceId,
        isPrimary,
        createdBy: adminId,
        isPublished: true,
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
      data: gallery,
      message: "Image uploaded successfully",
    });
  } catch (error) {
    console.error("Error uploading image:", error);
    return NextResponse.json(
      { success: false, error: "Failed to upload image" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const imageId = searchParams.get("id");

    if (!imageId) {
      return NextResponse.json(
        { success: false, error: "Image ID is required" },
        { status: 400 }
      );
    }

    const gallery = await prisma.gallery.findUnique({
      where: { id: parseInt(imageId) },
    });

    if (!gallery) {
      return NextResponse.json(
        { success: false, error: "Image not found" },
        { status: 404 }
      );
    }

    // Delete file from filesystem
    const filepath = path.join(process.cwd(), "public", gallery.imageUrl);
    try {
      await fs.unlink(filepath);
    } catch (err) {
      console.warn("File not found on disk:", filepath);
    }

    // Delete from database
    await prisma.gallery.delete({
      where: { id: parseInt(imageId) },
    });

    return NextResponse.json({
      success: true,
      message: "Image deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting image:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete image" },
      { status: 500 }
    );
  }
}

