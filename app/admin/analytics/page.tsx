"use client";

import { useState, useCallback, useEffect } from "react";
import {
  FaChartLine,
  FaMoneyBillWave,
  FaUsers,
  FaCalendar,
  FaMapMarkerAlt,
  FaRoute,
  FaStar,
  FaArrowUp,
  FaArrowDown,
  FaDownload,
  FaFilter,
} from "react-icons/fa";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { AnalyticsSkeleton } from "@/components/admin/admin-skeleton";
import { useAdminData, REFRESH_INTERVALS } from "@/hooks/use-admin-data";
import { cn } from "@/lib/utils";

interface AnalyticsData {
  overview: {
    totalRevenue: number;
    totalBookings: number;
    totalCustomers: number;
    averageBookingValue: number;
    revenueGrowth: number;
    bookingGrowth: number;
  };
  bookingsByStatus: {
    status: string;
    count: number;
    revenue: number;
  }[];
  topDestinations: {
    id: number;
    name: string;
    bookings: number;
    revenue: number;
  }[];
  topTours: {
    id: number;
    title: string;
    bookings: number;
    revenue: number;
  }[];
  recentBookings: {
    id: number;
    customerName: string;
    tourTitle: string;
    amount: number;
    date: string;
    status: string;
  }[];
  monthlyRevenue: {
    month: string;
    revenue: number;
    bookings: number;
  }[];
  bookingTrends: {
    date: string;
    bookings: number;
  }[];
}

export default function AnalyticsPage() {
  const { toast } = useToast();
  const [dateRange, setDateRange] = useState("30days");

  const fetchAnalytics = useCallback(async (): Promise<AnalyticsData> => {
    const response = await fetch(`/api/analytics?range=${dateRange}`);
    const data = await response.json();
    if (data.success) {
      return data.data;
    }
    throw new Error("Failed to fetch analytics data");
  }, [dateRange]);

  const {
    data: analytics,
    isLoading,
    isRefreshing,
    refetch,
    lastUpdated,
  } = useAdminData<AnalyticsData>({
    fetchFn: fetchAnalytics,
    refreshInterval: REFRESH_INTERVALS.ANALYTICS,
    refetchOnFocus: false, // Less critical for analytics
  });

  // Refetch when date range changes
  useEffect(() => {
    refetch();
  }, [dateRange, refetch]);

  const handleExport = () => {
    toast({
      title: "Exporting",
      description: "Generating report...",
    });
    // Implement export functionality
  };

  if (isLoading || !analytics) {
    return <AnalyticsSkeleton />;
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Analytics</h1>
          <p className="text-sm text-muted-foreground">
            Business performance overview
          </p>
        </div>
        <div className="flex gap-2 items-center">
          {lastUpdated && (
            <span className="text-xs text-muted-foreground hidden sm:block">
              {lastUpdated.toLocaleTimeString()}
            </span>
          )}
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-36 h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">Last 7 Days</SelectItem>
              <SelectItem value="30days">Last 30 Days</SelectItem>
              <SelectItem value="90days">Last 90 Days</SelectItem>
              <SelectItem value="year">This Year</SelectItem>
              <SelectItem value="all">All Time</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isRefreshing}
            className="h-9"
          >
            <RefreshCw
              className={cn("h-3.5 w-3.5", isRefreshing && "animate-spin")}
            />
          </Button>
          <Button
            onClick={handleExport}
            variant="outline"
            size="sm"
            className="h-9"
          >
            <FaDownload className="mr-2 h-3 w-3" />
            Export
          </Button>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-lg border p-4">
          <div className="flex items-center justify-between mb-2">
            <FaMoneyBillWave className="h-4 w-4 text-muted-foreground" />
            {analytics.overview.revenueGrowth >= 0 ? (
              <span className="text-xs text-green-600 flex items-center">
                <FaArrowUp className="mr-1 h-3 w-3" />
                {analytics.overview.revenueGrowth.toFixed(1)}%
              </span>
            ) : (
              <span className="text-xs text-red-600 flex items-center">
                <FaArrowDown className="mr-1 h-3 w-3" />
                {Math.abs(analytics.overview.revenueGrowth).toFixed(1)}%
              </span>
            )}
          </div>
          <p className="text-2xl font-bold">
            {formatCurrency(analytics.overview.totalRevenue)}
          </p>
          <p className="text-xs text-muted-foreground">Total Revenue</p>
        </div>

        <div className="rounded-lg border p-4">
          <div className="flex items-center justify-between mb-2">
            <FaCalendar className="h-4 w-4 text-muted-foreground" />
            {analytics.overview.bookingGrowth >= 0 ? (
              <span className="text-xs text-green-600 flex items-center">
                <FaArrowUp className="mr-1 h-3 w-3" />
                {analytics.overview.bookingGrowth.toFixed(1)}%
              </span>
            ) : (
              <span className="text-xs text-red-600 flex items-center">
                <FaArrowDown className="mr-1 h-3 w-3" />
                {Math.abs(analytics.overview.bookingGrowth).toFixed(1)}%
              </span>
            )}
          </div>
          <p className="text-2xl font-bold">
            {analytics.overview.totalBookings.toLocaleString()}
          </p>
          <p className="text-xs text-muted-foreground">Total Bookings</p>
        </div>

        <div className="rounded-lg border p-4">
          <div className="flex items-center mb-2">
            <FaUsers className="h-4 w-4 text-muted-foreground" />
          </div>
          <p className="text-2xl font-bold">
            {analytics.overview.totalCustomers.toLocaleString()}
          </p>
          <p className="text-xs text-muted-foreground">Total Customers</p>
        </div>

        <div className="rounded-lg border p-4">
          <div className="flex items-center mb-2">
            <FaChartLine className="h-4 w-4 text-muted-foreground" />
          </div>
          <p className="text-2xl font-bold">
            {formatCurrency(analytics.overview.averageBookingValue)}
          </p>
          <p className="text-xs text-muted-foreground">Avg. Booking Value</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Bookings by Status */}
        <div className="rounded-lg border p-4">
          <h3 className="text-sm font-medium mb-4">Bookings by Status</h3>
          <div className="space-y-3">
            {analytics.bookingsByStatus.map((item) => (
              <div key={item.status}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm capitalize">{item.status}</span>
                  <span className="text-xs text-muted-foreground">
                    {item.count} bookings
                  </span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      item.status === "completed"
                        ? "bg-green-500"
                        : item.status === "confirmed"
                        ? "bg-blue-500"
                        : item.status === "pending"
                        ? "bg-yellow-500"
                        : "bg-red-500"
                    }`}
                    style={{
                      width: `${
                        (item.count / analytics.overview.totalBookings) * 100
                      }%`,
                    }}
                  ></div>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Revenue: {formatCurrency(item.revenue)}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Monthly Revenue */}
        <div className="rounded-lg border p-4">
          <h3 className="text-sm font-medium mb-4">Monthly Revenue</h3>
          <div className="space-y-2">
            {analytics.monthlyRevenue.slice(0, 6).map((item, index) => (
              <div
                key={index}
                className="flex items-center justify-between py-2 border-b last:border-0"
              >
                <div>
                  <p className="text-sm font-medium">{item.month}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.bookings} bookings
                  </p>
                </div>
                <p className="text-sm font-semibold">
                  {formatCurrency(item.revenue)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Performers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Top Destinations */}
        <div className="rounded-lg border p-4">
          <div className="flex items-center gap-2 mb-4">
            <FaMapMarkerAlt className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-medium">Top Destinations</h3>
          </div>
          <div className="space-y-2">
            {analytics.topDestinations.slice(0, 5).map((dest, index) => (
              <div
                key={dest.id}
                className="flex items-center justify-between p-2 rounded-md hover:bg-muted/50"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-medium flex items-center justify-center">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-medium">{dest.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {dest.bookings} bookings
                    </p>
                  </div>
                </div>
                <p className="text-sm font-semibold text-green-600">
                  {formatCurrency(dest.revenue)}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Top Tours */}
        <div className="rounded-lg border p-4">
          <div className="flex items-center gap-2 mb-4">
            <FaRoute className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-medium">Top Tours</h3>
          </div>
          <div className="space-y-2">
            {analytics.topTours.slice(0, 5).map((tour, index) => (
              <div
                key={tour.id}
                className="flex items-center justify-between p-2 rounded-md hover:bg-muted/50"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-medium flex items-center justify-center">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-medium line-clamp-1">
                      {tour.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {tour.bookings} bookings
                    </p>
                  </div>
                </div>
                <p className="text-sm font-semibold text-green-600">
                  {formatCurrency(tour.revenue)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Bookings */}
      <div className="rounded-lg border overflow-hidden">
        <div className="px-4 py-3 border-b bg-muted/50">
          <h3 className="text-sm font-medium">Recent Bookings</h3>
        </div>
        <table className="w-full">
          <thead>
            <tr className="bg-muted/30">
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                Customer
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                Tour
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                Date
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                Amount
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {analytics.recentBookings.slice(0, 8).map((booking, index) => (
              <tr
                key={`booking-${booking.id}-${index}`}
                className="hover:bg-muted/50"
              >
                <td className="px-4 py-3 text-sm font-medium">
                  {booking.customerName}
                </td>
                <td className="px-4 py-3 text-sm text-muted-foreground">
                  {booking.tourTitle}
                </td>
                <td className="px-4 py-3 text-sm text-muted-foreground">
                  {formatDate(booking.date)}
                </td>
                <td className="px-4 py-3 text-sm font-semibold text-green-600">
                  {formatCurrency(booking.amount)}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-1 inline-flex text-xs font-medium rounded-full ${
                      booking.status === "completed"
                        ? "bg-green-100 text-green-700"
                        : booking.status === "confirmed"
                        ? "bg-blue-100 text-blue-700"
                        : booking.status === "pending"
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {booking.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
