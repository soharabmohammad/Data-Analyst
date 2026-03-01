"use client"

import { useMemo } from "react"
import { Pie, PieChart, Cell } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import type { ProcessedTransaction } from "@/lib/types"
import { computePaymentMethodMetrics } from "@/lib/data-processing"
import type { ChartConfig } from "@/components/ui/chart"

const COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
]

interface PaymentMethodChartProps {
  data: ProcessedTransaction[]
}

export function PaymentMethodChart({ data }: PaymentMethodChartProps) {
  const chartData = useMemo(() => computePaymentMethodMetrics(data), [data])

  const chartConfig = useMemo(() => {
    const config: ChartConfig = {}
    chartData.forEach((item, i) => {
      config[item.method] = {
        label: item.method,
        color: COLORS[i % COLORS.length],
      }
    })
    return config
  }, [chartData])

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">Payment Method Mix</CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="aspect-auto h-[280px] w-full">
          <PieChart>
            <ChartTooltip
              content={
                <ChartTooltipContent
                  formatter={(value, name) => `${value} txns (${name})`}
                />
              }
            />
            <Pie
              data={chartData}
              dataKey="count"
              nameKey="method"
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={2}
              strokeWidth={2}
            >
              {chartData.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
          </PieChart>
        </ChartContainer>
        <div className="mt-4 flex flex-wrap justify-center gap-4">
          {chartData.map((item, i) => (
            <div key={item.method} className="flex items-center gap-2">
              <div
                className="h-3 w-3 rounded-sm"
                style={{ backgroundColor: COLORS[i % COLORS.length] }}
              />
              <span className="text-xs text-muted-foreground">
                {item.method} ({item.percentage}%)
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
