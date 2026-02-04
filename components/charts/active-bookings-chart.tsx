"use client";

import { TrendingUp } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  XAxis,
  YAxis,
  ResponsiveContainer,
} from "recharts";

const chartData = [
  { day: "Mon", bookings: 95 },
  { day: "Tue", bookings: 102 },
  { day: "Wed", bookings: 87 },
  { day: "Thu", bookings: 115 },
  { day: "Fri", bookings: 123 },
  { day: "Sat", bookings: 138 },
  { day: "Sun", bookings: 127 },
];

export function ActiveBookingsChart() {
  return (
    <div className="space-y-3">
      <ResponsiveContainer width="100%" height={180}>
        <AreaChart
          data={chartData}
          margin={{ top: 5, right: 5, left: -20, bottom: 5 }}
        >
          <defs>
            <linearGradient id="bookingsGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#f0f0f0"
          />
          <XAxis
            dataKey="day"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12, fill: "#888" }}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11, fill: "#888" }}
          />
          <Area
            type="monotone"
            dataKey="bookings"
            stroke="#8b5cf6"
            strokeWidth={2}
            fill="url(#bookingsGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-1 text-green-600 font-medium">
          <TrendingUp className="h-3 w-3" />
          +12.6% this week
        </div>
        <span className="text-xs text-muted-foreground">Mon - Sun</span>
      </div>
    </div>
  );
}
