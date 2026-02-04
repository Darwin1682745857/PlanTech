"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Plus,
  MapPin,
  Route,
  FileText,
  Users,
  Settings,
  Download,
  Bell,
  Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface QuickAction {
  title: string;
  description: string;
  href: string;
  icon: React.ReactNode;
  badge?: string;
  variant?: "default" | "secondary" | "outline";
}

const quickActions: QuickAction[] = [
  {
    title: "Add Destination",
    description: "Create new tourist destination",
    href: "/admin/destinations",
    icon: <MapPin className="h-4 w-4" />,
    variant: "default",
  },
  {
    title: "New Tour Package",
    description: "Design tour experience",
    href: "/admin/tours",
    icon: <Route className="h-4 w-4" />,
    variant: "secondary",
  },
  {
    title: "Write Blog Post",
    description: "Share travel insights",
    href: "/admin/blogs",
    icon: <FileText className="h-4 w-4" />,
    variant: "outline",
  },
  {
    title: "Manage Users",
    description: "User accounts & permissions",
    href: "/admin/users",
    icon: <Users className="h-4 w-4" />,
    badge: "23 new",
  },
  {
    title: "Booking Requests",
    description: "Review pending bookings",
    href: "/admin/bookings",
    icon: <Calendar className="h-4 w-4" />,
    badge: "12 pending",
  },
  {
    title: "System Settings",
    description: "Configure platform",
    href: "/admin/settings",
    icon: <Settings className="h-4 w-4" />,
  },
];

export function QuickActionsWidget() {
  const [quickStats, setQuickStats] = useState({ tours: 0, bookings: 0, users: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [toursRes, statsRes] = await Promise.all([
          fetch('/api/tours'),
          fetch('/api/admin/stats'),
        ]);
        const toursData = await toursRes.json();
        const statsData = await statsRes.json();
        setQuickStats({
          tours: toursData.data?.length || 0,
          bookings: statsData.totalBookings || 0,
          users: statsData.totalUsers || 0,
        });
      } catch (error) {
        console.error('Error fetching quick stats:', error);
      }
    };
    fetchStats();
  }, []);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Frequently used administrative tasks
          </CardDescription>
        </div>
        <Button variant="ghost" size="sm">
          <Download className="h-4 w-4 mr-2" />
          Export All
        </Button>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {quickActions.map((action, index) => (
            <Link key={index} href={action.href} className="block">
              <Card className="transition-all duration-200 hover:shadow-md hover:scale-[1.02] cursor-pointer border-2 border-transparent hover:border-primary/20">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="p-2 rounded-lg bg-primary/10 text-primary">
                      {action.icon}
                    </div>
                    {action.badge && (
                      <Badge variant="secondary" className="text-xs">
                        {action.badge}
                      </Badge>
                    )}
                  </div>
                  <h3 className="font-semibold text-sm mb-1">{action.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {action.description}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Quick Stats Row */}
        <div className="mt-6 pt-4 border-t">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-primary">{quickStats.tours}</p>
              <p className="text-xs text-muted-foreground">Active Tours</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-600">{quickStats.bookings}</p>
              <p className="text-xs text-muted-foreground">Total Bookings</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-600">{quickStats.users}</p>
              <p className="text-xs text-muted-foreground">Registered Users</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
