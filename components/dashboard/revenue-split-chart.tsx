"use client"

import { useMemo } from "react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Cell } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import type { ProcessedTransaction } from "@/lib/types"
import { formatINR } from "@/lib/data-processing"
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
} satisfies ChartConfig

interface RevenueSplitChartProps {
  data: ProcessedTransaction[]
}

export function RevenueSplitChart({ data }: RevenueSplitChartProps) {
  const chartData = useMemo(() => {
    const successData = data.filter((t) => t.status === "SUCCESS")
    const erpRevenue = successData.reduce((s, t) => s + t.erpRevenue, 0)
    const edvironNetRevenue = successData.reduce((s, t) => s + t.edvironNetRevenue, 0)

    return [
      { name: "ERP Revenue", value: Math.round(erpRevenue * 100) / 100, fill: "var(--color-chart-1)" },
      { name: "Edviron Net Revenue", value: Math.round(edvironNetRevenue * 100) / 100, fill: "var(--color-chart-2)" },
    ]
  }, [data])

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">Revenue Split</CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="aspect-auto h-[280px] w-full">
          <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" tickFormatter={(v) => formatINR(v)} tickLine={false} axisLine={false} />
            <YAxis
              type="category"
              dataKey="name"
              width={140}
              tickLine={false}
              axisLine={false}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  formatter={(value) => formatINR(Number(value))}
                />
              }
            />
            <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={40}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
