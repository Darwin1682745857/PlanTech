import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET - Fetch all payments with booking details
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get('status');
    const paymentMethod = searchParams.get('paymentMethod');
    const search = searchParams.get('search');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    // Build where clause
    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (paymentMethod) {
      where.paymentMethod = paymentMethod;
    }

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) {
        where.createdAt.gte = new Date(startDate);
      }
      if (endDate) {
        where.createdAt.lte = new Date(endDate);
      }
    }

    // Fetch payments
    const payments = await prisma.payments.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        // Try to get booking details from all booking types
      },
    });

    // Enhance payments with booking details
    const enhancedPayments = await Promise.all(
      payments.map(async (payment) => {
        let bookingDetails: any = null;

        // Try tour booking
        const tourBooking = await prisma.booking_tours.findUnique({
          where: { id: payment.bookingId },
          include: {
            tours: {
              include: {
                destinations: true,
              },
            },
          },
        });

        if (tourBooking) {
          bookingDetails = {
            type: 'tour',
            customerName: tourBooking.customerName,
            customerEmail: tourBooking.customerEmail,
            bookingDate: tourBooking.bookingDate,
            numberOfGuests: tourBooking.numberOfGuests,
            title: tourBooking.tours.title,
            destinations: tourBooking.tours.destinations.name,
            status: tourBooking.status,
          };
        } else {
          // Try experience booking
          const expBooking = await prisma.booking_experiences.findUnique({
            where: { id: payment.bookingId },
            include: {
              experiences: {
                include: {
                  destinations: true,
                },
              },
            },
          });

          if (expBooking) {
            bookingDetails = {
              type: 'experience',
              customerName: expBooking.customerName,
              customerEmail: expBooking.customerEmail,
              bookingDate: expBooking.bookingDate,
              numberOfGuests: expBooking.numberOfGuests,
              title: expBooking.experiences.title,
              destinations: expBooking.experiences.destinations.name,
              status: expBooking.status,
            };
          } else {
            // Try destination booking
            const destBooking = await prisma.booking_destinations.findUnique({
              where: { id: payment.bookingId },
              include: {
                destinations: true,
              },
            });

            if (destBooking) {
              bookingDetails = {
                type: 'destination',
                customerName: destBooking.customerName,
                customerEmail: destBooking.customerEmail,
                bookingDate: destBooking.bookingDate,
                numberOfGuests: destBooking.numberOfGuests,
                title: destBooking.destinations.name,
                destinations: destBooking.destinations.name,
                status: destBooking.status,
              };
            }
          }
        }

        // Apply search filter
        if (search && bookingDetails) {
          const searchLower = search.toLowerCase();
          const matches =
            bookingDetails.customerName.toLowerCase().includes(searchLower) ||
            bookingDetails.customerEmail.toLowerCase().includes(searchLower) ||
            bookingDetails.title.toLowerCase().includes(searchLower) ||
            payment.transactionId.toLowerCase().includes(searchLower);

          if (!matches) {
            return null;
          }
        }

        return {
          ...payment,
          bookings: bookingDetails,
        };
      })
    );

    // Filter out null results from search
    const filteredPayments = enhancedPayments.filter((p) => p !== null);

    return NextResponse.json({
      payments: filteredPayments,
      count: filteredPayments.length,
    });
  } catch (error: any) {
    console.error('Error fetching payments:', error);
    return NextResponse.json(
      { error: 'Failed to fetch payments', details: error.message },
      { status: 500 }
    );
  }
}
