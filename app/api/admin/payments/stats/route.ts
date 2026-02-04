import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    // Get all payments
    const allPayments = await prisma.payments.findMany({
      orderBy: { createdAt: 'desc' },
    });

    // Calculate statistics
    const totalRevenue = allPayments.reduce((sum, payment) => {
      if (payment.status === 'completed') {
        return sum + Number(payment.amount);
      }
      return sum;
    }, 0);

    const completedPayments = allPayments.filter((p) => p.status === 'completed');
    const failedPayments = allPayments.filter((p) => p.status === 'failed');
    const refundedPayments = allPayments.filter((p) => p.status === 'refunded');

    // Payment methods breakdown
    const paymentMethods = allPayments.reduce((acc: any, payment) => {
      const method = payment.paymentMethod || 'unknown';
      if (!acc[method]) {
        acc[method] = { count: 0, total: 0 };
      }
      acc[method].count++;
      acc[method].total += Number(payment.amount);
      return acc;
    }, {});

    // Recent payments (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const recentPayments = allPayments.filter(
      (p) => new Date(p.createdAt) >= sevenDaysAgo
    );
    
    const recentRevenue = recentPayments.reduce((sum, payment) => {
      if (payment.status === 'completed') {
        return sum + Number(payment.amount);
      }
      return sum;
    }, 0);

    // Daily revenue for last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const dailyRevenue = allPayments
      .filter((p) => new Date(p.createdAt) >= thirtyDaysAgo && p.status === 'completed')
      .reduce((acc: any, payment) => {
        const date = new Date(payment.createdAt).toISOString().split('T')[0];
        if (!acc[date]) {
          acc[date] = 0;
        }
        acc[date] += Number(payment.amount);
        return acc;
      }, {});

    // Average transaction value
    const averageTransaction =
      completedPayments.length > 0
        ? totalRevenue / completedPayments.length
        : 0;

    // Currency breakdown
    const currencies = allPayments.reduce((acc: any, payment) => {
      const curr = payment.currency || 'USD';
      if (!acc[curr]) {
        acc[curr] = { count: 0, total: 0 };
      }
      acc[curr].count++;
      acc[curr].total += Number(payment.amount);
      return acc;
    }, {});

    return NextResponse.json({
      overview: {
        totalRevenue,
        totalPayments: allPayments.length,
        completedPayments: completedPayments.length,
        failedPayments: failedPayments.length,
        refundedPayments: refundedPayments.length,
        averageTransaction,
        recentRevenue,
        recentPaymentsCount: recentPayments.length,
      },
      paymentMethods,
      currencies,
      dailyRevenue,
    });
  } catch (error: any) {
    console.error('Error fetching payment statistics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch statistics', details: error.message },
      { status: 500 }
    );
  }
}
