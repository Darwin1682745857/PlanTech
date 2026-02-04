import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET - Fetch all auto-responses
export async function GET() {
  try {
    const responses = await prisma.chat_auto_responses.findMany({
      orderBy: [{ priority: "desc" }, { trigger: "asc" }],
    });

    return NextResponse.json({ success: true, data: responses });
  } catch (error) {
    console.error("Auto-responses GET error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch auto-responses" },
      { status: 500 }
    );
  }
}

// POST - Create new auto-response
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { trigger, response, category, priority } = body;

    if (!trigger || !response) {
      return NextResponse.json(
        { success: false, error: "Trigger and response are required" },
        { status: 400 }
      );
    }

    const autoResponse = await prisma.chat_auto_responses.create({
      data: {
        trigger,
        response,
        category: category || null,
        priority: priority || 0,
        isActive: true,
      },
    });

    return NextResponse.json({ success: true, data: autoResponse });
  } catch (error) {
    console.error("Auto-responses POST error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create auto-response" },
      { status: 500 }
    );
  }
}

// PATCH - Update auto-response
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, trigger, response, category, priority, isActive } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "ID is required" },
        { status: 400 }
      );
    }

    const updateData: any = {};
    if (trigger !== undefined) updateData.trigger = trigger;
    if (response !== undefined) updateData.response = response;
    if (category !== undefined) updateData.category = category;
    if (priority !== undefined) updateData.priority = priority;
    if (isActive !== undefined) updateData.isActive = isActive;

    const autoResponse = await prisma.chat_auto_responses.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ success: true, data: autoResponse });
  } catch (error) {
    console.error("Auto-responses PATCH error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update auto-response" },
      { status: 500 }
    );
  }
}

// DELETE - Delete auto-response
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "ID is required" },
        { status: 400 }
      );
    }

    await prisma.chat_auto_responses.delete({
      where: { id: parseInt(id) },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Auto-responses DELETE error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete auto-response" },
      { status: 500 }
    );
  }
}
