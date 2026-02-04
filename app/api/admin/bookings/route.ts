import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const bookings = await prisma.bookings.findMany({
      include: {
        users: {
          select: {
            name: true,
            email: true,
          },
        },
        destinations: {
          select: {
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return NextResponse.json({ bookings })
  } catch (error) {
    console.error('Error fetching bookings:', error)
    return NextResponse.json({ error: 'Failed to fetch bookings' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const { bookingId, status } = await request.json()

    const booking = await prisma.bookings.update({
      where: { id: bookingId },
      data: { status },
    })

    return NextResponse.json({ booking })
  } catch (error) {
    console.error('Error updating bookings:', error)
    return NextResponse.json({ error: 'Failed to update booking' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const { bookingId } = await request.json()

    await prisma.bookings.delete({
      where: { id: bookingId },
    })

    return NextResponse.json({ message: 'Booking deleted successfully' })
  } catch (error) {
    console.error('Error deleting bookings:', error)
    return NextResponse.json({ error: 'Failed to delete booking' }, { status: 500 })
  }
}

