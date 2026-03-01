"use client"

import { useState, useMemo } from "react"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { ProcessedTransaction } from "@/lib/types"
import { computeTimeSeries, formatINR } from "@/lib/data-processing"
import type { ChartConfig } from "@/components/ui/chart"

const chartConfig = {
  erpRevenue: {
    label: "ERP Revenue",
    color: "var(--color-chart-1)",
  },
  edvironNetRevenue: {
    label: "Edviron Net Revenue",
    color: "var(--color-chart-2)",
  },
  edvironGrossRevenue: {
    label: "Gross Revenue",
    color: "var(--color-chart-3)",
  },
} satisfies ChartConfig

interface TimeTrendChartProps {
  data: ProcessedTransaction[]
}

export function TimeTrendChart({ data }: TimeTrendChartProps) {
  const [granularity, setGranularity] = useState<"daily" | "weekly" | "monthly">("daily")

  const chartData = useMemo(() => computeTimeSeries(data, granularity), [data, granularity])

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-base font-semibold">Revenue Trend</CardTitle>
        <Select
          value={granularity}
          onValueChange={(v) => setGranularity(v as "daily" | "weekly" | "monthly")}
        >
          <SelectTrigger className="h-8 w-[110px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="daily">Daily</SelectItem>
            <SelectItem value="weekly">Weekly</SelectItem>
            <SelectItem value="monthly">Monthly</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="aspect-auto h-[280px] w-full">
          <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
            <defs>
              <linearGradient id="fillErp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-chart-1)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="var(--color-chart-1)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="fillEdviron" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-chart-2)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="var(--color-chart-2)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => {
                if (granularity === "monthly") return value
                return value.slice(5)
              }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => formatINR(value)}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  formatter={(value) => formatINR(Number(value))}
                  indicator="line"
                />
              }
            />
            <Area
              type="monotone"
              dataKey="erpRevenue"
              stroke="var(--color-chart-1)"
              fill="url(#fillErp)"
              strokeWidth={2}
            />
            <Area
              type="monotone"
              dataKey="edvironNetRevenue"
              stroke="var(--color-chart-2)"
              fill="url(#fillEdviron)"
              strokeWidth={2}
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
