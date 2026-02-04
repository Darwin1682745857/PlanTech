"use client";

import { useState, useCallback } from "react";
import {
  FaSearch,
  FaEye,
  FaTrash,
  FaCheck,
  FaTimes,
  FaClock,
  FaCheckCircle,
} from "react-icons/fa";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { TableSkeleton } from "@/components/admin/admin-skeleton";
import { useAdminData, REFRESH_INTERVALS } from "@/hooks/use-admin-data";
import { cn } from "@/lib/utils";

interface Tour {
  id: number;
  title: string;
  destinations: {
    id: number;
    name: string;
  };
}

interface Experience {
  id: number;
  title: string;
  category: string;
}

interface Payment {
  id: number;
  bookingId: number;
  amount: number | string;
  currency: string;
  paymentMethod: string;
  transactionId: string | null;
  status: string;
  paidAt: string | null;
  createdAt: string;
}

interface Booking {
  id: number;
  tourId?: number;
  experienceId?: number;
  tour?: Tour;
  experience?: Experience;
  bookingType: "tour" | "experience" | "destination";
  itemTitle: string;
  itemImage: string | null;
  location: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  date: string;
  guests: number;
  totalPrice: number | string;
  status: string;
  specialRequests?: string | null;
  createdAt: string;
  updatedAt?: string;
  payment?: Payment | null;
}

export default function BookingsPage() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  const fetchBookings = useCallback(async (): Promise<Booking[]> => {
    const response = await fetch("/api/bookings");
    const data = await response.json();
    if (data.success) {
      // Fetch payment information for each booking
      const bookingsWithPayments = await Promise.all(
        data.data.map(async (booking: Booking) => {
          try {
            // Try to find payment for this booking
            const paymentRes = await fetch(
              `/api/payments/${booking.id}?type=${booking.bookingType}`,
            );
            if (paymentRes.ok) {
              const paymentData = await paymentRes.json();
              return {
                ...booking,
                payment: paymentData.payment || null,
              };
            }
          } catch (err) {
            // Payment may not exist or fetch failed; continue without failing
            console.log(
              `No payment found for booking ${booking?.id ?? "unknown"}`,
            );
          }
          return { ...booking, payment: null };
        }),
      );
      return bookingsWithPayments;
    }
    return [];
  }, []);

  const {
    data: bookingsData,
    isLoading,
    isRefreshing,
    refetch,
    lastUpdated,
  } = useAdminData<Booking[]>({
    fetchFn: fetchBookings,
    refreshInterval: REFRESH_INTERVALS.BOOKINGS,
    refetchOnFocus: true,
  });

  // Use empty array as fallback
  const bookings = bookingsData || [];

  const handleViewDetails = (booking: Booking) => {
    setSelectedBooking(booking);
    setIsDetailModalOpen(true);
  };

  const handleUpdateStatus = async (bookingId: number, newStatus: string) => {
    try {
      // Find the booking to get its type
      const booking = bookings.find((b) => b.id === bookingId);
      if (!booking) {
        toast({
          title: "Error",
          description: "Booking not found",
          variant: "destructive",
        });
        return;
      }

      // Ensure bookingType is valid
      const bookingType =
        booking.bookingType || (booking.tourId ? "tour" : "experience");

      console.log("Updating bookings:", { bookingId, newStatus, bookingType });

      const response = await fetch(`/api/bookings/${bookingId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: newStatus,
          bookingType: bookingType,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        console.error("Update booking error:", data);
        throw new Error(data.error || "Failed to update booking status");
      }

      if (data.success) {
        toast({
          title: "Success",
          description: `Booking status updated to ${newStatus}`,
        });
        refetch(); // Use refetch instead of fetchBookings
        if (selectedBooking?.id === bookingId) {
          setSelectedBooking({ ...selectedBooking, status: newStatus });
        }
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to update booking status",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error updating bookings:", error);
      toast({
        title: "Error",
        description: "An error occurred while updating",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to cancel this booking?")) return;

    try {
      // Find the booking to get its type
      const booking = bookings.find((b) => b.id === id);
      if (!booking) {
        toast({
          title: "Error",
          description: "Booking not found",
          variant: "destructive",
        });
        return;
      }

      const bookingType =
        booking.bookingType || (booking.tourId ? "tour" : "experience");

      const response = await fetch(`/api/bookings/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ bookingType }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        toast({
          title: "Success",
          description: "Booking cancelled successfully",
        });
        refetch(); // Use refetch instead of fetchBookings
        setIsDetailModalOpen(false);
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to cancel booking",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error cancelling bookings:", error);
      toast({
        title: "Error",
        description: "An error occurred while cancelling",
        variant: "destructive",
      });
    }
  };

  const filteredBookings = bookings.filter((booking) => {
    const matchesSearch =
      booking.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.itemTitle.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || booking.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: bookings.length,
    pending: bookings.filter((b) => b.status === "pending").length,
    confirmed: bookings.filter((b) => b.status === "confirmed").length,
    completed: bookings.filter((b) => b.status === "completed").length,
    cancelled: bookings.filter((b) => b.status === "cancelled").length,
    totalRevenue: bookings
      .filter((b) => b.status !== "cancelled")
      .reduce((sum, b) => sum + Number(b.totalPrice), 0),
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      pending: "bg-yellow-100 text-yellow-800",
      confirmed: "bg-blue-100 text-blue-800",
      completed: "bg-green-100 text-green-800",
      cancelled: "bg-red-100 text-red-800",
    };
    return badges[status as keyof typeof badges] || "bg-gray-100 text-gray-800";
  };

  const getPaymentStatusBadge = (status: string) => {
    const badges = {
      pending: "bg-yellow-100 text-yellow-800",
      processing: "bg-blue-100 text-blue-800",
      succeeded: "bg-green-100 text-green-800",
      paid: "bg-green-100 text-green-800",
      failed: "bg-red-100 text-red-800",
      refunded: "bg-gray-100 text-gray-800",
    };
    return badges[status as keyof typeof badges] || "bg-gray-100 text-gray-800";
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="p-6 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Bookings</h1>
          <p className="text-sm text-muted-foreground">
            View and manage tour bookings
          </p>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="px-2 py-1 rounded bg-yellow-100 text-yellow-700">
            {stats.pending} pending
          </span>
          <span className="px-2 py-1 rounded bg-green-100 text-green-700">
            ${stats.totalRevenue.toFixed(0)} revenue
          </span>
          <div className="flex items-center gap-2">
            {lastUpdated && (
              <span className="text-xs text-muted-foreground hidden sm:block">
                {lastUpdated.toLocaleTimeString()}
              </span>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isRefreshing}
              className="h-8"
            >
              <RefreshCw
                className={cn("h-3.5 w-3.5", isRefreshing && "animate-spin")}
              />
            </Button>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div className="relative w-full sm:w-80">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-3.5 w-3.5" />
          <Input
            type="text"
            placeholder="Search bookings..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 h-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40 h-9">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <div className="text-sm text-muted-foreground ml-auto">
          {filteredBookings.length} booking
          {filteredBookings.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <TableSkeleton columns={9} rows={5} />
      ) : (
        <div className="border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  ID
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Customer
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Tour
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Date
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Guests
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Total
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Payment
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Status
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredBookings.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-8 text-center text-muted-foreground"
                  >
                    No bookings found
                  </td>
                </tr>
              ) : (
                filteredBookings.map((booking, index) => (
                  <tr
                    key={`${booking.bookingType}-${booking.id}-${index}`}
                    className="hover:bg-muted/50"
                  >
                    <td className="px-4 py-3 text-sm font-medium">
                      #{booking.id}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-primary text-xs font-medium">
                            {booking.firstName[0]}
                            {booking.lastName[0]}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-medium truncate">
                            {booking.firstName} {booking.lastName}
                          </div>
                          <div className="text-xs text-muted-foreground truncate">
                            {booking.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-sm font-medium truncate max-w-[150px]">
                        {booking.itemTitle}
                      </div>
                      <div className="flex items-center gap-1 mt-0.5">
                        <span
                          className={`px-1.5 py-0.5 text-xs rounded ${
                            booking.bookingType === "experience"
                              ? "bg-purple-100 text-purple-700"
                              : booking.bookingType === "destination"
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {booking.bookingType === "experience"
                            ? "Exp"
                            : booking.bookingType === "destination"
                              ? "Dest"
                              : "Tour"}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {formatDate(booking.date)}
                    </td>
                    <td className="px-4 py-3 text-sm">{booking.guests}</td>
                    <td className="px-4 py-3 text-sm font-medium">
                      ${Number(booking.totalPrice).toFixed(0)}
                    </td>
                    <td className="px-4 py-3">
                      {booking.payment ? (
                        <span
                          className={`px-2 py-0.5 text-xs font-medium rounded-full ${getPaymentStatusBadge(
                            booking.payment.status,
                          )}`}
                        >
                          {booking.payment.status}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">-</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 text-xs font-medium rounded-full ${getStatusBadge(
                          booking.status,
                        )}`}
                      >
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleViewDetails(booking)}
                        className="h-8 w-8 hover:bg-muted"
                      >
                        <FaEye className="h-3 w-3" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Detail Modal */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="sm:max-w-[480px] max-h-[85vh] overflow-y-auto p-0">
          <DialogHeader className="px-4 py-3 border-b sticky top-0 bg-background z-10">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-base">
                Booking #{selectedBooking?.id}
              </DialogTitle>
              {selectedBooking && (
                <span
                  className={`px-2 py-0.5 text-xs font-medium rounded-full ${getStatusBadge(
                    selectedBooking.status,
                  )}`}
                >
                  {selectedBooking.status}
                </span>
              )}
            </div>
          </DialogHeader>
          {selectedBooking && (
            <div className="px-4 py-3 space-y-4">
              {/* Quick Actions */}
              <div className="flex gap-2">
                {selectedBooking.status === "pending" && (
                  <Button
                    onClick={() =>
                      handleUpdateStatus(selectedBooking.id, "confirmed")
                    }
                    className="flex-1 h-8 bg-blue-600 hover:bg-blue-700"
                    size="sm"
                  >
                    <FaCheck className="mr-1.5 h-3 w-3" />
                    Confirm
                  </Button>
                )}
                {selectedBooking.status === "confirmed" && (
                  <Button
                    onClick={() =>
                      handleUpdateStatus(selectedBooking.id, "completed")
                    }
                    className="flex-1 h-8 bg-green-600 hover:bg-green-700"
                    size="sm"
                  >
                    <FaCheckCircle className="mr-1.5 h-3 w-3" />
                    Complete
                  </Button>
                )}
                {selectedBooking.status !== "cancelled" &&
                  selectedBooking.status !== "completed" && (
                    <Button
                      onClick={() =>
                        handleUpdateStatus(selectedBooking.id, "cancelled")
                      }
                      variant="outline"
                      className="flex-1 h-8 text-red-600 border-red-200 hover:bg-red-50"
                      size="sm"
                    >
                      <FaTimes className="mr-1.5 h-3 w-3" />
                      Cancel
                    </Button>
                  )}
                {selectedBooking.status === "cancelled" && (
                  <Button
                    onClick={() =>
                      handleUpdateStatus(selectedBooking.id, "pending")
                    }
                    className="flex-1 h-8 bg-yellow-600 hover:bg-yellow-700"
                    size="sm"
                  >
                    <FaClock className="mr-1.5 h-3 w-3" />
                    Restore
                  </Button>
                )}
              </div>

              {/* Customer Info */}
              <div className="bg-muted/50 rounded-lg p-3">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                  Customer
                </h4>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
                  <div>
                    <span className="text-muted-foreground">Name:</span>{" "}
                    <span className="font-medium">
                      {selectedBooking.firstName} {selectedBooking.lastName}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Type:</span>{" "}
                    <span className="font-medium capitalize">
                      {selectedBooking.bookingType}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-muted-foreground">Email:</span>{" "}
                    <span className="font-medium">{selectedBooking.email}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-muted-foreground">Phone:</span>{" "}
                    <span className="font-medium">{selectedBooking.phone}</span>
                  </div>
                </div>
              </div>

              {/* Booking Info */}
              <div className="bg-muted/50 rounded-lg p-3">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                  Booking Details
                </h4>
                <div className="space-y-1.5 text-sm">
                  <div>
                    <span className="text-muted-foreground">
                      {selectedBooking.bookingType === "experience"
                        ? "Experience"
                        : selectedBooking.bookingType === "destination"
                          ? "Destination"
                          : "Tour"}
                      :
                    </span>{" "}
                    <span className="font-medium">
                      {selectedBooking.itemTitle}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-4">
                    <div>
                      <span className="text-muted-foreground">Location:</span>{" "}
                      <span className="font-medium">
                        {selectedBooking.location}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Guests:</span>{" "}
                      <span className="font-medium">
                        {selectedBooking.guests}
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-x-4">
                    <div>
                      <span className="text-muted-foreground">Date:</span>{" "}
                      <span className="font-medium">
                        {formatDate(selectedBooking.date)}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Total:</span>{" "}
                      <span className="font-semibold text-green-600">
                        ${Number(selectedBooking.totalPrice).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Special Requests - supports rich text HTML */}
              {selectedBooking.specialRequests &&
                selectedBooking.specialRequests.trim() && (
                  <div className="bg-blue-50 rounded-lg p-3 border border-blue-100">
                    <h4 className="text-xs font-semibold text-blue-700 uppercase tracking-wide mb-2">
                      Special Requests
                    </h4>
                    <div
                      className="text-sm text-gray-700 whitespace-pre-wrap break-words max-h-32 overflow-y-auto bg-white rounded p-2 border border-blue-100 prose prose-sm max-w-none [&_p]:mb-1 [&_br]:block"
                      dangerouslySetInnerHTML={{
                        __html: selectedBooking.specialRequests,
                      }}
                    />
                  </div>
                )}

              {/* Payment Info */}
              {selectedBooking.payment ? (
                <div className="bg-green-50 rounded-lg p-3 border border-green-100">
                  <h4 className="text-xs font-semibold text-green-700 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                    <FaCheckCircle className="h-3 w-3" />
                    Payment Received
                  </h4>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                    <div>
                      <span className="text-muted-foreground">Amount:</span>{" "}
                      <span className="font-semibold text-green-700">
                        ${Number(selectedBooking.payment.amount).toFixed(2)}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Method:</span>{" "}
                      <span className="font-medium capitalize">
                        {selectedBooking.payment.paymentMethod}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Status:</span>{" "}
                      <span
                        className={`px-1.5 py-0.5 text-xs font-medium rounded ${getPaymentStatusBadge(
                          selectedBooking.payment.status,
                        )}`}
                      >
                        {selectedBooking.payment.status}
                      </span>
                    </div>
                    {selectedBooking.payment.paidAt && (
                      <div>
                        <span className="text-muted-foreground">Paid:</span>{" "}
                        <span className="font-medium">
                          {formatDate(selectedBooking.payment.paidAt)}
                        </span>
                      </div>
                    )}
                  </div>
                  {selectedBooking.payment.transactionId && (
                    <div className="mt-2 text-xs">
                      <span className="text-muted-foreground">
                        Transaction:
                      </span>{" "}
                      <code className="bg-white px-1.5 py-0.5 rounded border text-[10px]">
                        {selectedBooking.payment.transactionId}
                      </code>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-yellow-50 rounded-lg p-3 border border-yellow-100">
                  <div className="flex items-start gap-2">
                    <FaClock className="h-3.5 w-3.5 text-yellow-600 mt-0.5 shrink-0" />
                    <div>
                      <h4 className="text-xs font-semibold text-yellow-700">
                        Awaiting Payment
                      </h4>
                      <p className="text-xs text-yellow-600 mt-0.5">
                        No payment received yet.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Timestamps */}
              <div className="flex justify-between text-xs text-muted-foreground pt-2 border-t">
                <span>Created: {formatDate(selectedBooking.createdAt)}</span>
                <span>
                  Updated:{" "}
                  {selectedBooking.updatedAt
                    ? formatDate(selectedBooking.updatedAt)
                    : "-"}
                </span>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsDetailModalOpen(false)}
                  className="h-8"
                >
                  Close
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDelete(selectedBooking.id)}
                  className="h-8"
                >
                  <FaTrash className="mr-1.5 h-3 w-3" />
                  Delete
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
