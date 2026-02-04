import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET - Fetch conversations or messages
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const conversationId = searchParams.get("conversationId");
    const sessionId = searchParams.get("sessionId");
    const status = searchParams.get("status");

    // Get messages for a specific conversation
    if (conversationId) {
      const messages = await prisma.chat_messages.findMany({
        where: { conversationId: parseInt(conversationId) },
        orderBy: { createdAt: "asc" },
      });

      return NextResponse.json({ success: true, data: messages });
    }

    // Get or create conversation by session ID
    if (sessionId) {
      let conversation = await prisma.chat_conversations.findUnique({
        where: { sessionId },
        include: {
          messages: {
            orderBy: { createdAt: "asc" },
          },
        },
      });

      if (!conversation) {
        conversation = await prisma.chat_conversations.create({
          data: {
            sessionId,
            status: "active",
          },
          include: {
            messages: true,
          },
        });
      }

      return NextResponse.json({ success: true, data: conversation });
    }

    // Get all conversations (for admin)
    const where: any = {};
    if (status && status !== "all") {
      where.status = status;
    }

    const conversations = await prisma.chat_conversations.findMany({
      where,
      orderBy: { lastActivity: "desc" },
      include: {
        _count: {
          select: { messages: true },
        },
      },
    });

    // Get unread counts
    const conversationsWithUnread = await Promise.all(
      conversations.map(async (conv) => {
        const unreadCount = await prisma.chat_messages.count({
          where: {
            conversationId: conv.id,
            senderType: "user",
            isRead: false,
          },
        });
        return { ...conv, unreadCount };
      })
    );

    return NextResponse.json({ success: true, data: conversationsWithUnread });
  } catch (error) {
    console.error("Chat GET error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch chat data" },
      { status: 500 }
    );
  }
}

// POST - Send a message
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sessionId, conversationId, content, senderType, senderName } = body;

    if (!content) {
      return NextResponse.json(
        { success: false, error: "Message content required" },
        { status: 400 }
      );
    }

    let convId = conversationId;

    // Create or get conversation by session ID
    if (sessionId && !conversationId) {
      let conversation = await prisma.chat_conversations.findUnique({
        where: { sessionId },
      });

      if (!conversation) {
        conversation = await prisma.chat_conversations.create({
          data: {
            sessionId,
            status: "active",
          },
        });
      }

      convId = conversation.id;
    }

    if (!convId) {
      return NextResponse.json(
        { success: false, error: "Conversation ID or session ID required" },
        { status: 400 }
      );
    }

    // Create message
    const message = await prisma.chat_messages.create({
      data: {
        conversationId: convId,
        content,
        senderType: senderType || "user",
        senderName: senderName || null,
      },
    });

    // Update conversation last activity
    await prisma.chat_conversations.update({
      where: { id: convId },
      data: {
        lastMessage: content.substring(0, 200),
        lastActivity: new Date(),
        status: senderType === "agent" ? "active" : undefined,
      },
    });

    // Check for auto-response if user message
    if (senderType === "user") {
      const autoResponses = await prisma.chat_auto_responses.findMany({
        where: { isActive: true },
        orderBy: { priority: "desc" },
      });

      const lowerContent = content.toLowerCase();
      const matchedResponse = autoResponses.find((ar) =>
        lowerContent.includes(ar.trigger.toLowerCase())
      );

      if (matchedResponse) {
        // Add auto-response after a short delay
        await prisma.chat_messages.create({
          data: {
            conversationId: convId,
            content: matchedResponse.response,
            senderType: "system",
            senderName: "Auto-Response",
          },
        });

        await prisma.chat_conversations.update({
          where: { id: convId },
          data: {
            lastMessage: matchedResponse.response.substring(0, 200),
            lastActivity: new Date(),
          },
        });
      }
    }

    return NextResponse.json({ success: true, data: message });
  } catch (error) {
    console.error("Chat POST error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to send message" },
      { status: 500 }
    );
  }
}

// PATCH - Update conversation status or mark messages as read
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { conversationId, status, markAsRead, visitorName, visitorEmail } = body;

    if (!conversationId) {
      return NextResponse.json(
        { success: false, error: "Conversation ID required" },
        { status: 400 }
      );
    }

    // Mark messages as read
    if (markAsRead) {
      await prisma.chat_messages.updateMany({
        where: {
          conversationId,
          senderType: "user",
          isRead: false,
        },
        data: { isRead: true },
      });
    }

    // Update conversation
    const updateData: any = {};
    if (status) updateData.status = status;
    if (visitorName) updateData.visitorName = visitorName;
    if (visitorEmail) updateData.visitorEmail = visitorEmail;

    if (Object.keys(updateData).length > 0) {
      await prisma.chat_conversations.update({
        where: { id: conversationId },
        data: updateData,
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Chat PATCH error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update chat" },
      { status: 500 }
    );
  }
}

// DELETE - Delete conversation
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const conversationId = searchParams.get("conversationId");

    if (!conversationId) {
      return NextResponse.json(
        { success: false, error: "Conversation ID required" },
        { status: 400 }
      );
    }

    await prisma.chat_conversations.delete({
      where: { id: parseInt(conversationId) },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Chat DELETE error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete conversation" },
      { status: 500 }
    );
  }
}
