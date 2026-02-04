"use client";

import { Zap, Database, Globe, Server } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend } from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Badge } from "@/components/ui/badge";

const performanceData = [
  { name: "API Response", value: 95, color: "hsl(var(--chart-1))" },
  { name: "Database", value: 92, color: "hsl(var(--chart-2))" },
  { name: "CDN", value: 98, color: "hsl(var(--chart-3))" },
  { name: "Server Load", value: 87, color: "hsl(var(--chart-4))" },
];

const chartConfig = {
  performance: {
    label: "Performance %",
  },
  api: {
    label: "API Response",
    color: "hsl(var(--chart-1))",
  },
  database: {
    label: "Database",
    color: "hsl(var(--chart-2))",
  },
  cdn: {
    label: "CDN",
    color: "hsl(var(--chart-3))",
  },
  server: {
    label: "Server Load",
    color: "hsl(var(--chart-4))",
  },
} satisfies ChartConfig;

const getStatusBadge = (value: number) => {
  if (value >= 95)
    return <Badge className="bg-green-100 text-green-700">Excellent</Badge>;
  if (value >= 90)
    return <Badge className="bg-blue-100 text-blue-700">Good</Badge>;
  if (value >= 80)
    return <Badge className="bg-yellow-100 text-yellow-700">Fair</Badge>;
  return <Badge className="bg-red-100 text-red-700">Poor</Badge>;
};

export function SystemPerformanceChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>System Performance</CardTitle>
        <CardDescription>
          Real-time system health and performance metrics
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4">
          {/* Performance Metrics */}
          <div className="grid gap-3">
            {performanceData.map((item, index) => {
              const icons = [
                <Zap key="api" className="h-4 w-4" />,
                <Database key="db" className="h-4 w-4" />,
                <Globe key="cdn" className="h-4 w-4" />,
                <Server key="server" className="h-4 w-4" />,
              ];

              return (
                <div
                  key={item.name}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                >
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-full bg-background">
                      {icons[index]}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{item.name}</p>
                      <div className="w-24 bg-background rounded-full h-2 mt-1">
                        <div
                          className="h-2 rounded-full transition-all duration-300"
                          style={{
                            width: `${item.value}%`,
                            backgroundColor: item.color,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-lg font-bold">{item.value}%</span>
                    {getStatusBadge(item.value)}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Overall System Health */}
          <div className="mt-4 p-4 rounded-lg bg-green-50 border border-green-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="h-3 w-3 bg-green-500 rounded-full animate-pulse"></div>
                <span className="font-medium text-green-800">
                  System Status: Operational
                </span>
              </div>
              <Badge className="bg-green-100 text-green-700">
                Average:{" "}
                {Math.round(
                  performanceData.reduce((sum, item) => sum + item.value, 0) /
                    performanceData.length
                )}
                %
              </Badge>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
