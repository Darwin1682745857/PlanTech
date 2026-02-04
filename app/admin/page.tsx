"use client";

import { useCallback } from "react";
import Link from "next/link";
import {
  MapPin,
  Route,
  Calendar,
  Users,
  Star,
  MessageSquare,
  TrendingUp,
  ArrowUpRight,
  RefreshCw,
} from "lucide-react";
import { DashboardSkeleton } from "@/components/admin/admin-skeleton";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ActiveBookingsChart } from "@/components/charts/active-bookings-chart";
import { RevenueChart } from "@/components/charts/revenue-chart";
import { useAdminData, REFRESH_INTERVALS } from "@/hooks/use-admin-data";
import { cn } from "@/lib/utils";

interface AdminStats {
  totalUsers: number;
  totalDestinations: number;
  totalBookings: number;
  totalReviews: number;
  totalContactMessages: number;
  pendingBookings: number;
  unreadMessages: number;
  averageRating: number;
  totalTours?: number;
  totalExperiences?: number;
}

export default function AdminPage() {
  const fetchStats = useCallback(async (): Promise<AdminStats> => {
    const response = await fetch("/api/admin/stats");
    const data = await response.json();

    const [toursRes, experiencesRes] = await Promise.all([
      fetch("/api/tours"),
      fetch("/api/experiences"),
    ]);

    const toursData = await toursRes.json();
    const experiencesData = await experiencesRes.json();

    return {
      ...data,
      totalTours: toursData.data?.length || 0,
      totalExperiences: experiencesData.data?.length || 0,
    };
  }, []);

  const {
    data: stats,
    isLoading,
    isRefreshing,
    refetch,
    lastUpdated,
  } = useAdminData<AdminStats>({
    fetchFn: fetchStats,
    refreshInterval: REFRESH_INTERVALS.DASHBOARD,
    refetchOnFocus: true,
  });

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back! Here's your platform overview.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {lastUpdated && (
            <span className="text-xs text-muted-foreground hidden sm:block">
              Updated {lastUpdated.toLocaleTimeString()}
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
              className={cn("h-3.5 w-3.5 mr-1", isRefreshing && "animate-spin")}
            />
            Refresh
          </Button>
        </div>
      </div>

      {/* Key Metrics - Only Essential Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Bookings
            </CardTitle>
            <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
              <Calendar className="h-4 w-4 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {stats?.totalBookings || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats?.pendingBookings || 0} pending approval
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Destinations
            </CardTitle>
            <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
              <MapPin className="h-4 w-4 text-green-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {stats?.totalDestinations || 0}
            </div>
            <Link
              href="/admin/destinations"
              className="text-xs text-blue-600 hover:underline mt-1 inline-flex items-center"
            >
              Manage <ArrowUpRight className="h-3 w-3 ml-1" />
            </Link>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Active Users
            </CardTitle>
            <div className="h-8 w-8 rounded-full bg-purple-100 flex items-center justify-center">
              <Users className="h-4 w-4 text-purple-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats?.totalUsers || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Registered members
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Avg Rating
            </CardTitle>
            <div className="h-8 w-8 rounded-full bg-yellow-100 flex items-center justify-center">
              <Star className="h-4 w-4 text-yellow-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {stats?.averageRating?.toFixed(1) || "0.0"}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              From {stats?.totalReviews || 0} reviews
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Revenue</CardTitle>
            <CardDescription className="text-xs">Last 6 months</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <RevenueChart />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Bookings Trend</CardTitle>
            <CardDescription className="text-xs">Last 7 days</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <ActiveBookingsChart />
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions & Stats */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Route className="h-5 w-5 text-blue-600" />
              Quick Actions
            </CardTitle>
            <CardDescription>Frequently used management tasks</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            <Link href="/admin/destinations">
              <Button variant="outline" className="w-full justify-start">
                <MapPin className="h-4 w-4 mr-2" />
                Manage Destinations
              </Button>
            </Link>
            <Link href="/admin/tours">
              <Button variant="outline" className="w-full justify-start">
                <Route className="h-4 w-4 mr-2" />
                Manage Tours
              </Button>
            </Link>
            <Link href="/admin/bookings">
              <Button variant="outline" className="w-full justify-start">
                <Calendar className="h-4 w-4 mr-2" />
                View Bookings
              </Button>
            </Link>
            <Link href="/admin/reviews">
              <Button variant="outline" className="w-full justify-start">
                <MessageSquare className="h-4 w-4 mr-2" />
                Manage Reviews
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              Platform Stats
            </CardTitle>
            <CardDescription>Content overview</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Tours</span>
              <span className="text-lg font-bold">
                {stats?.totalTours || 0}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Experiences</span>
              <span className="text-lg font-bold">
                {stats?.totalExperiences || 0}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Messages</span>
              <span className="text-lg font-bold">
                {stats?.totalContactMessages || 0}
                {stats?.unreadMessages ? (
                  <span className="ml-2 text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">
                    {stats.unreadMessages} new
                  </span>
                ) : null}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Latest updates across your platform</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center gap-4 p-3 rounded-lg border hover:bg-muted/50 transition-colors">
              <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center">
                <Calendar className="h-5 w-5 text-blue-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">New booking received</p>
                <p className="text-xs text-muted-foreground truncate">
                  Angkor Wat Tour - 2 guests
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">5m ago</p>
                <p className="text-xs font-medium text-green-600">$240</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-3 rounded-lg border hover:bg-muted/50 transition-colors">
              <div className="h-10 w-10 rounded-full bg-purple-50 flex items-center justify-center">
                <Users className="h-5 w-5 text-purple-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">New user registered</p>
                <p className="text-xs text-muted-foreground truncate">
                  sarah.chen@example.com
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">2h ago</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-3 rounded-lg border hover:bg-muted/50 transition-colors">
              <div className="h-10 w-10 rounded-full bg-green-50 flex items-center justify-center">
                <Star className="h-5 w-5 text-green-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">New review posted</p>
                <p className="text-xs text-muted-foreground truncate">
                  5 stars for Phnom Penh Tour
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">3h ago</p>
              </div>
            </div>
          </div>
          <Link href="/admin/bookings">
            <Button variant="ghost" className="w-full mt-4">
              View All Activity
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
