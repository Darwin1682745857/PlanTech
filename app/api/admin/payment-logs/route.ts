import { NextResponse } from "next/server";
import { prisma } from '@/lib/db';
import { ensurePaymentLogsTableExists, fetchPaymentLogs } from '@/lib/payments';

export async function GET() {
  try {
    await ensurePaymentLogsTableExists();
    const rows = await fetchPaymentLogs(200);
    return NextResponse.json({ success: true, data: rows });
  } catch (err: any) {
    console.error('Error fetching payment logs:', err);
    return NextResponse.json({ success: false, error: 'Failed to fetch payment logs' }, { status: 500 });
  }
}
