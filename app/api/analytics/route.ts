import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const range = searchParams.get('range') || '30days'

    // Calculate date range
    const now = new Date()
    let startDate = new Date()
    
    switch (range) {
      case '7days':
        startDate.setDate(now.getDate() - 7)
        break
      case '30days':
        startDate.setDate(now.getDate() - 30)
        break
      case '90days':
        startDate.setDate(now.getDate() - 90)
        break
      case 'year':
        startDate.setFullYear(now.getFullYear(), 0, 1)
        break
      case 'all':
        startDate = new Date('2020-01-01')
        break
    }

    // Get all bookings in range
    const bookings = await prisma.bookings.findMany({
      where: {
        createdAt: {
          gte: startDate,
        },
      },
      include: {
        tours: {
          include: {
            destinations: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    // Get previous period bookings for growth calculation
    const periodDays = Math.floor((now.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
    const previousStartDate = new Date(startDate)
    previousStartDate.setDate(previousStartDate.getDate() - periodDays)
    
    const previousBookings = await prisma.bookings.findMany({
      where: {
        createdAt: {
          gte: previousStartDate,
          lt: startDate,
        },
      },
    })

    // Calculate overview stats
    const totalRevenue = bookings
      .filter(b => b.status !== 'cancelled')
      .reduce((sum, b) => sum + Number(b.totalPrice), 0)
    
    const previousRevenue = previousBookings
      .filter(b => b.status !== 'cancelled')
      .reduce((sum, b) => sum + Number(b.totalPrice), 0)
    
    const totalBookings = bookings.length
    const previousTotalBookings = previousBookings.length
    
    const uniqueCustomers = new Set(bookings.map(b => b.email)).size
    
    const averageBookingValue = totalBookings > 0 ? totalRevenue / totalBookings : 0
    
    const revenueGrowth = previousRevenue > 0 
      ? ((totalRevenue - previousRevenue) / previousRevenue) * 100 
      : 0
    
    const bookingGrowth = previousTotalBookings > 0
      ? ((totalBookings - previousTotalBookings) / previousTotalBookings) * 100
      : 0

    // Bookings by status
    const bookingsByStatus = [
      { status: 'pending', count: 0, revenue: 0 },
      { status: 'confirmed', count: 0, revenue: 0 },
      { status: 'completed', count: 0, revenue: 0 },
      { status: 'cancelled', count: 0, revenue: 0 },
    ]

    bookings.forEach(booking => {
      const statusItem = bookingsByStatus.find(s => s.status === booking.status)
      if (statusItem) {
        statusItem.count++
        if (booking.status !== 'cancelled') {
          statusItem.revenue += Number(booking.totalPrice)
        }
      }
    })

    // Top destinations
    const destinationMap = new Map()
    bookings.forEach(booking => {
      if (booking.tours?.destinations) {
        const dest = booking.tours.destinations
        if (!destinationMap.has(dest.id)) {
          destinationMap.set(dest.id, {
            id: dest.id,
            name: dest.name,
            bookings: 0,
            revenue: 0,
          })
        }
        const destData = destinationMap.get(dest.id)
        destData.bookings++
        if (booking.status !== 'cancelled') {
          destData.revenue += Number(booking.totalPrice)
        }
      }
    })

    const topDestinations = Array.from(destinationMap.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10)

    // Top tours
    const tourMap = new Map()
    bookings.forEach(booking => {
      if (booking.tours) {
        const tour = booking.tours
        if (!tourMap.has(tour.id)) {
          tourMap.set(tour.id, {
            id: tour.id,
            title: tour.title,
            bookings: 0,
            revenue: 0,
          })
        }
        const tourData = tourMap.get(tour.id)
        tourData.bookings++
        if (booking.status !== 'cancelled') {
          tourData.revenue += Number(booking.totalPrice)
        }
      }
    })

    const topTours = Array.from(tourMap.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10)

    // Recent bookings
    const recentBookings = bookings.slice(0, 15).map(booking => ({
      id: booking.id,
      customerName: `${booking.firstName} ${booking.lastName}`,
      tourTitle: booking.tours?.title || 'Unknown Tour',
      amount: Number(booking.totalPrice),
      date: booking.date.toISOString(),
      status: booking.status,
    }))

    // Monthly revenue (last 12 months)
    const monthlyRevenue = []
    for (let i = 11; i >= 0; i--) {
      const monthDate = new Date()
      monthDate.setMonth(monthDate.getMonth() - i)
      const monthStart = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1)
      const monthEnd = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0)

      const monthBookings = bookings.filter(b => {
        const bookingDate = new Date(b.createdAt)
        return bookingDate >= monthStart && bookingDate <= monthEnd
      })

      const monthRevenue = monthBookings
        .filter(b => b.status !== 'cancelled')
        .reduce((sum, b) => sum + Number(b.totalPrice), 0)

      monthlyRevenue.push({
        month: monthDate.toLocaleString('en-US', { month: 'long', year: 'numeric' }),
        revenue: monthRevenue,
        bookings: monthBookings.length,
      })
    }

    // Booking trends (last 30 days)
    const bookingTrends = []
    for (let i = 29; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      date.setHours(0, 0, 0, 0)
      
      const nextDate = new Date(date)
      nextDate.setDate(nextDate.getDate() + 1)

      const dayBookings = bookings.filter(b => {
        const bookingDate = new Date(b.createdAt)
        return bookingDate >= date && bookingDate < nextDate
      })

      bookingTrends.push({
        date: date.toISOString().split('T')[0],
        bookings: dayBookings.length,
      })
    }

    return NextResponse.json({
      success: true,
      data: {
        overview: {
          totalRevenue,
          totalBookings,
          totalCustomers: uniqueCustomers,
          averageBookingValue,
          revenueGrowth,
          bookingGrowth,
        },
        bookingsByStatus,
        topDestinations,
        topTours,
        recentBookings,
        monthlyRevenue,
        bookingTrends,
      },
    })
  } catch (error) {
    console.error('Error fetching analytics:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch analytics',
      },
      { status: 500 }
    )
  }
}

