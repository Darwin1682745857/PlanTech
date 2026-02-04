"use client";

import { TrendingUp } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  ResponsiveContainer,
} from "recharts";

const chartData = [
  { month: "Jan", revenue: 8400 },
  { month: "Feb", revenue: 9200 },
  { month: "Mar", revenue: 7800 },
  { month: "Apr", revenue: 10500 },
  { month: "May", revenue: 11200 },
  { month: "Jun", revenue: 12400 },
];

export function RevenueChart() {
  return (
    <div className="space-y-3">
      <ResponsiveContainer width="100%" height={180}>
        <BarChart
          data={chartData}
          margin={{ top: 5, right: 5, left: -20, bottom: 5 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#f0f0f0"
          />
          <XAxis
            dataKey="month"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12, fill: "#888" }}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11, fill: "#888" }}
            tickFormatter={(value) => `$${value / 1000}k`}
          />
          <Bar
            dataKey="revenue"
            fill="#3b82f6"
            radius={[4, 4, 0, 0]}
            maxBarSize={40}
          />
        </BarChart>
      </ResponsiveContainer>
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-1 text-green-600 font-medium">
          <TrendingUp className="h-3 w-3" />
          +8.2% from last month
        </div>
        <span className="text-xs text-muted-foreground">Last 6 months</span>
      </div>
    </div>
  );
}
