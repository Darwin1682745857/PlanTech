import { prisma } from "./db";

// Ensure payment_logs table exists at runtime. Uses raw SQL to avoid depending on migrations in development.
export async function ensurePaymentLogsTableExists() {
  const createSql = `
    CREATE TABLE IF NOT EXISTS payment_logs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      bookingId INT NULL,
      bookingType VARCHAR(50) NULL,
      amount DECIMAL(10,2) NOT NULL,
      currency VARCHAR(10) NOT NULL DEFAULT 'USD',
      paymentMethod VARCHAR(50) NULL,
      transactionId VARCHAR(255) NULL,
      status VARCHAR(50) NULL,
      gatewayResponse JSON NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `;

  // Use executeRawUnsafe because Prisma template tag can be finicky for DDL in some setups
  await prisma.$executeRawUnsafe(createSql);
}

export async function insertPaymentLog(log: {
  bookingId?: number | null;
  bookingType?: string | null;
  amount: number;
  currency?: string;
  paymentMethod?: string | null;
  transactionId?: string | null;
  status?: string | null;
  gatewayResponse?: any;
}) {
  await ensurePaymentLogsTableExists();

  const {
    bookingId = null,
    bookingType = null,
    amount,
    currency = "USD",
    paymentMethod = null,
    transactionId = null,
    status = null,
    gatewayResponse = null,
  } = log;

  const res = await prisma.$executeRawUnsafe(
    `INSERT INTO payment_logs (bookingId, bookingType, amount, currency, paymentMethod, transactionId, status, gatewayResponse, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
    bookingId,
    bookingType,
    amount,
    currency,
    paymentMethod,
    transactionId,
    status,
    gatewayResponse ? JSON.stringify(gatewayResponse) : null,
  );

  return res;
}

export async function fetchPaymentLogs(limit = 100) {
  await ensurePaymentLogsTableExists();
  // Select logs ordered by newest
  const rows: any[] = await prisma.$queryRawUnsafe(`SELECT * FROM payment_logs ORDER BY createdAt DESC LIMIT ${Number(limit)}`);
  return rows;
}
