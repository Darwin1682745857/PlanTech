"use client";

import React, { useState, useEffect } from "react";
import {
  FaSearch,
  FaFilter,
  FaDollarSign,
  FaCreditCard,
  FaCheckCircle,
  FaTimesCircle,
  FaUndo,
  FaEye,
  FaDownload,
  FaCalendar,
} from "react-icons/fa";
import { useToast } from "@/hooks/use-toast";

interface Payment {
  id: string;
  bookingId: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  transactionId: string;
  status: string;
  createdAt: string;
  bookings: {
    type: string;
    customerName: string;
    customerEmail: string;
    bookingDate: string;
    numberOfGuests: number;
    title: string;
    destinations: string;
    status: string;
  } | null;
}

interface PaymentStats {
  overview: {
    totalRevenue: number;
    totalPayments: number;
    completedPayments: number;
    failedPayments: number;
    refundedPayments: number;
    averageTransaction: number;
    recentRevenue: number;
    recentPaymentsCount: number;
  };
  paymentMethods: Record<string, { count: number; total: number }>;
  currencies: Record<string, { count: number; total: number }>;
  dailyRevenue: Record<string, number>;
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [stats, setStats] = useState<PaymentStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [logs, setLogs] = useState<any[]>([]);
  const [viewLogs, setViewLogs] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchPayments();
    fetchStats();
    if (viewLogs) fetchLogs();
  }, [statusFilter, methodFilter, viewLogs]);

  const fetchLogs = async () => {
    try {
      const response = await fetch("/api/admin/payment-logs");
      if (!response.ok) throw new Error("Failed to fetch payment logs");
      const data = await response.json();
      setLogs(data.data || []);
    } catch (err: any) {
      console.error("Error fetching logs:", err);
      toast({
        title: "Error",
        description: "Failed to load payment logs",
        variant: "destructive",
      });
    }
  };

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.append("status", statusFilter);
      if (methodFilter !== "all") params.append("paymentMethod", methodFilter);

      const response = await fetch(`/api/admin/payments?${params.toString()}`);
      if (!response.ok) throw new Error("Failed to fetch payments");

      const data = await response.json();
      setPayments(data.payments);
    } catch (error: any) {
      console.error("Error fetching payments:", error);
      toast({
        title: "Error",
        description: "Failed to load payments",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch("/api/admin/payments/stats");
      if (!response.ok) throw new Error("Failed to fetch stats");

      const data = await response.json();
      setStats(data);
    } catch (error: any) {
      console.error("Error fetching stats:", error);
    }
  };

  const filteredPayments = payments.filter((payment) => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      payment.transactionId.toLowerCase().includes(search) ||
      payment.booking?.customerName.toLowerCase().includes(search) ||
      payment.booking?.customerEmail.toLowerCase().includes(search) ||
      payment.booking?.title.toLowerCase().includes(search)
    );
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <FaCheckCircle className="text-green-500" />;
      case "failed":
        return <FaTimesCircle className="text-red-500" />;
      case "refunded":
        return <FaUndo className="text-yellow-500" />;
      default:
        return <FaCreditCard className="text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      completed: "bg-green-100 text-green-800",
      failed: "bg-red-100 text-red-800",
      refunded: "bg-yellow-100 text-yellow-800",
      pending: "bg-blue-100 text-blue-800",
    };
    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-semibold ${
          styles[status as keyof typeof styles] || "bg-gray-100 text-gray-800"
        }`}
      >
        {status.toUpperCase()}
      </span>
    );
  };

  return (
    <div className="p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Payments</h1>
          <p className="text-sm text-muted-foreground">
            Monitor and manage payment transactions
          </p>
        </div>
        <button
          onClick={() => {
            toast({
              title: "Export Started",
              description: "Preparing payment report...",
            });
          }}
          className="flex items-center gap-2 px-3 py-2 text-sm bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
        >
          <FaDownload className="h-3 w-3" />
          Export
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative w-80">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search transactions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-9 pl-9 pr-4 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 px-3 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="all">All Status</option>
          <option value="completed">Completed</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
          <option value="pending">Pending</option>
        </select>
        <select
          value={methodFilter}
          onChange={(e) => setMethodFilter(e.target.value)}
          className="h-9 px-3 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="all">All Methods</option>
          <option value="card">Card</option>
          <option value="bank_transfer">Bank Transfer</option>
          <option value="cash">Cash</option>
        </select>
        {stats && (
          <div className="ml-auto flex items-center gap-4 text-sm">
            <span className="text-muted-foreground">
              Revenue:{" "}
              <span className="font-semibold text-foreground">
                ${stats.overview.totalRevenue.toFixed(2)}
              </span>
            </span>
            <span className="text-muted-foreground">
              {filteredPayments.length} payment
              {filteredPayments.length !== 1 ? "s" : ""}
            </span>
            <button
              onClick={() => setViewLogs((v) => !v)}
              className="ml-4 text-sm px-2 py-1 border rounded-md"
            >
              {viewLogs ? "Back to Payments" : "View Payment Logs"}
            </button>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="rounded-lg border overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-muted-foreground">
            Loading payments...
          </div>
        ) : viewLogs ? (
          logs.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              <FaCreditCard className="mx-auto h-8 w-8 mb-2 opacity-50" />
              No payment logs found
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="bg-muted/50">
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                    Transaction
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                    Booking
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                    Amount
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                    Method
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-muted/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-mono">
                          {(log.transactionId || "").substring(0, 16)}...
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium">
                        {log.bookingType || "N/A"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        bookingId: {log.bookingId || "n/a"}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-semibold">
                        ${Number(log.amount).toFixed(2)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {log.currency}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-muted capitalize">
                        {log.paymentMethod || "n/a"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {getStatusBadge(log.status || "pending")}
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {new Date(log.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        ) : filteredPayments.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            <FaCreditCard className="mx-auto h-8 w-8 mb-2 opacity-50" />
            No payments found
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="bg-muted/50">
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                  Transaction
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                  Customer
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                  Booking
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                  Amount
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                  Method
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                  Date
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredPayments.map((payment) => (
                <tr key={payment.id} className="hover:bg-muted/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(payment.status)}
                      <span className="text-sm font-mono">
                        {payment.transactionId.substring(0, 16)}...
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-sm font-medium">
                      {payment.booking?.customerName || "N/A"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {payment.booking?.customerEmail || ""}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-sm font-medium">
                      {payment.booking?.title || "Unknown"}
                    </p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {payment.booking?.type || "N/A"}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-sm font-semibold">
                      ${Number(payment.amount).toFixed(2)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {payment.currency}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-muted capitalize">
                      {payment.paymentMethod}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {getStatusBadge(payment.status)}
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">
                    {new Date(payment.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => {
                        setSelectedPayment(payment);
                        setShowDetails(true);
                      }}
                      className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
                    >
                      <FaEye className="h-3 w-3" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Payment Details Modal */}
      {showDetails && selectedPayment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b flex justify-between items-center">
              <h2 className="text-2xl font-bold">Payment Details</h2>
              <button
                onClick={() => setShowDetails(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            <div className="p-6 space-y-6">
              {/* Payment Info */}
              <div>
                <h3 className="font-semibold text-lg mb-3">
                  Payment Information
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Transaction ID</p>
                    <p className="font-mono text-sm">
                      {selectedPayment.transactionId}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Status</p>
                    {getStatusBadge(selectedPayment.status)}
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Amount</p>
                    <p className="text-lg font-bold">
                      ${Number(selectedPayment.amount).toFixed(2)}{" "}
                      {selectedPayment.currency}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Payment Method</p>
                    <p className="capitalize">
                      {selectedPayment.paymentMethod}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Date</p>
                    <p>
                      {new Date(selectedPayment.createdAt).toLocaleString(
                        "en-US",
                        {
                          dateStyle: "medium",
                          timeStyle: "short",
                        },
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* Booking Info */}
              {selectedPayment.booking && (
                <div>
                  <h3 className="font-semibold text-lg mb-3">
                    Booking Information
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Customer Name</p>
                      <p>{selectedPayment.booking.customerName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Customer Email</p>
                      <p>{selectedPayment.booking.customerEmail}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Booking Type</p>
                      <p className="capitalize">
                        {selectedPayment.booking.type}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Number of Guests</p>
                      <p>{selectedPayment.booking.numberOfGuests}</p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-sm text-gray-500">Title</p>
                      <p className="font-medium">
                        {selectedPayment.booking.title}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Destination</p>
                      <p>{selectedPayment.booking.destination}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Booking Date</p>
                      <p>
                        {new Date(
                          selectedPayment.booking.bookingDate,
                        ).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
