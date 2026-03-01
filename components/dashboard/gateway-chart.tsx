"use client"

import { useMemo } from "react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import type { ProcessedTransaction } from "@/lib/types"
import { computeGatewayMetrics, formatINR } from "@/lib/data-processing"
import type { ChartConfig } from "@/components/ui/chart"

const chartConfig = {
  revenue: {
    label: "Revenue",
    color: "var(--color-chart-3)",
  },
  volume: {
    label: "Volume",
    color: "var(--color-chart-4)",
  },
} satisfies ChartConfig

interface GatewayChartProps {
  data: ProcessedTransaction[]
}

export function GatewayChart({ data }: GatewayChartProps) {
  const chartData = useMemo(() => computeGatewayMetrics(data), [data])

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">Gateway Analysis</CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="aspect-auto h-[280px] w-full">
          <BarChart data={chartData} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="gateway" tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis
              yAxisId="left"
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => formatINR(v)}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              tickLine={false}
              axisLine={false}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  formatter={(value, name) =>
                    name === "revenue" ? formatINR(Number(value)) : String(value)
                  }
                />
              }
            />
            <Bar yAxisId="left" dataKey="revenue" fill="var(--color-chart-3)" radius={[4, 4, 0, 0]} barSize={32} />
            <Bar yAxisId="right" dataKey="volume" fill="var(--color-chart-4)" radius={[4, 4, 0, 0]} barSize={32} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
