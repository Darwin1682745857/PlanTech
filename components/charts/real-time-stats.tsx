"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Activity,
  Clock,
  Users,
  MapPin,
  Calendar,
  TrendingUp,
  AlertCircle,
} from "lucide-react";

interface LiveStat {
  label: string;
  value: string | number;
  change?: string;
  status: "up" | "down" | "stable";
  icon: React.ReactNode;
}

export function RealTimeStats() {
  const [stats, setStats] = useState<LiveStat[]>([
    {
      label: "Total Users",
      value: 0,
      change: "Registered",
      status: "up",
      icon: <Users className="h-4 w-4" />,
    },
    {
      label: "Total Bookings",
      value: 0,
      change: "All time",
      status: "up",
      icon: <Calendar className="h-4 w-4" />,
    },
    {
      label: "Top Destination",
      value: "Loading...",
      change: "Most popular",
      status: "stable",
      icon: <MapPin className="h-4 w-4" />,
    },
    {
      label: "Total Reviews",
      value: 0,
      change: "All time",
      status: "up",
      icon: <Activity className="h-4 w-4" />,
    },
  ]);

  const [lastUpdate, setLastUpdate] = useState(new Date());

  // Fetch real stats
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/admin/stats');
        const data = await response.json();
        
        setStats([
          {
            label: "Total Users",
            value: data.totalUsers || 0,
            change: "Registered",
            status: "up",
            icon: <Users className="h-4 w-4" />,
          },
          {
            label: "Total Bookings",
            value: data.totalBookings || 0,
            change: `${data.pendingBookings || 0} pending`,
            status: "up",
            icon: <Calendar className="h-4 w-4" />,
          },
          {
            label: "Top Destination",
            value: data.topDestinations?.[0]?.name || "No destinations",
            change: data.topDestinations?.[0]?.location || "",
            status: "stable",
            icon: <MapPin className="h-4 w-4" />,
          },
          {
            label: "Total Reviews",
            value: data.totalReviews || 0,
            change: `Avg: ${data.averageRating?.toFixed(1) || 0} ⭐`,
            status: "up",
            icon: <Activity className="h-4 w-4" />,
          },
        ]);
        setLastUpdate(new Date());
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };

    fetchStats();
    // Refresh every 30 seconds
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="text-lg font-semibold">Live Analytics</CardTitle>
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-1">
            <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-xs text-muted-foreground">Live</span>
          </div>
          <Badge variant="outline" className="text-xs">
            <Clock className="h-3 w-3 mr-1" />
            {lastUpdate.toLocaleTimeString()}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {stats.map((stat, index) => (
          <div
            key={index}
            className="flex items-center justify-between p-3 rounded-lg border bg-card/50"
          >
            <div className="flex items-center space-x-3">
              <div
                className={`p-2 rounded-full ${
                  stat.status === "up"
                    ? "bg-green-100 text-green-600"
                    : stat.status === "down"
                    ? "bg-red-100 text-red-600"
                    : "bg-blue-100 text-blue-600"
                }`}
              >
                {stat.icon}
              </div>
              <div>
                <p className="text-sm font-medium">{stat.label}</p>
                <p className="text-xs text-muted-foreground">{stat.change}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-lg font-bold">{stat.value}</span>
              {stat.status === "up" && (
                <TrendingUp className="h-4 w-4 text-green-500" />
              )}
              {stat.status === "down" && (
                <AlertCircle className="h-4 w-4 text-red-500" />
              )}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
