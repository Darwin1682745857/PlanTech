"use client";

import { TrendingUp } from "lucide-react";
import { Line, LineChart, CartesianGrid, XAxis } from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

const chartData = [
  { hour: "00", visitors: 45 },
  { hour: "02", visitors: 32 },
  { hour: "04", visitors: 28 },
  { hour: "06", visitors: 65 },
  { hour: "08", visitors: 89 },
  { hour: "10", visitors: 142 },
  { hour: "12", visitors: 186 },
  { hour: "14", visitors: 178 },
  { hour: "16", visitors: 205 },
  { hour: "18", visitors: 167 },
  { hour: "20", visitors: 123 },
  { hour: "22", visitors: 87 },
];

const chartConfig = {
  visitors: {
    label: "Visitors",
    color: "hsl(var(--chart-3))",
  },
} satisfies ChartConfig;

export function VisitorsChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Website Traffic</CardTitle>
        <CardDescription>
          Real-time website visitors in the last 24 hours
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <LineChart
            accessibilityLayer
            data={chartData}
            margin={{
              left: 12,
              right: 12,
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="hour"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => `${value}:00`}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <Line
              dataKey="visitors"
              type="monotone"
              stroke="var(--color-visitors)"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
      <CardFooter>
        <div className="flex w-full items-start gap-2 text-sm">
          <div className="grid gap-2">
            <div className="flex items-center gap-2 leading-none font-medium">
              Peak hours: 4PM-6PM <TrendingUp className="h-4 w-4" />
            </div>
            <div className="text-muted-foreground flex items-center gap-2 leading-none">
              Updated every 30 minutes
            </div>
          </div>
        </div>
      </CardFooter>
    </Card>
  );
}
