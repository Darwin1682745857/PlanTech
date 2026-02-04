import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, phone, subject, message } = body

    // Validation
    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: "Name, email, subject, and message are required" },
        { status: 400 }
      )
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address" },
        { status: 400 }
      )
    }

    // Check if user exists (optional association)
    let userId = null
    const user = await prisma.users.findUnique({
      where: { email }
    })
    if (user) {
      userId = user.id
    }

    // Create the message
    const contactMessage = await prisma.messages.create({
      data: {
        userId,
        name,
        email,
        phone: phone || null,
        subject,
        message,
        status: "unread",
        priority: "normal"
      }
    })

    return NextResponse.json({
      success: true,
      message: "Your message has been sent successfully! We will get back to you soon.",
      data: {
        id: contactMessage.id,
        createdAt: contactMessage.createdAt
      }
    })
  } catch (error) {
    console.error("Error creating contact message:", error)
    return NextResponse.json(
      { error: "Failed to send message. Please try again later." },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")
    const limit = parseInt(searchParams.get("limit") || "50")

    const where: Record<string, unknown> = {}
    if (status) {
      where.status = status
    }

    const messages = await prisma.messages.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: limit,
      include: {
        users: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      data: messages,
      count: messages.length
    })
  } catch (error) {
    console.error("Error fetching messages:", error)
    return NextResponse.json(
      { error: "Failed to fetch messages" },
      { status: 500 }
    )
  }
}

