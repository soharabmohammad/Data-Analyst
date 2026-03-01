"use client"

import {
  ArrowUpRight,
  ArrowDownRight,
  Receipt,
  IndianRupee,
  TrendingUp,
  Building2,
  Users,
  Clock,
  CheckCircle2,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import type { KpiMetrics } from "@/lib/types"
import { formatINR } from "@/lib/data-processing"

interface KpiTilesProps {
  metrics: KpiMetrics
}

interface TileProps {
  label: string
  value: string
  icon: React.ReactNode
  trend?: "up" | "down" | "neutral"
  description?: string
}

function Tile({ label, value, icon, description }: TileProps) {
  return (
    <Card>
      <CardContent className="flex items-start gap-4 p-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
          {icon}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-1 truncate text-xl font-bold tracking-tight text-foreground">{value}</p>
          {description && (
            <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export function KpiTiles({ metrics }: KpiTilesProps) {
  const tiles: TileProps[] = [
    {
      label: "Total Transactions",
      value: metrics.totalTransactions.toLocaleString("en-IN"),
      icon: <Receipt className="h-5 w-5 text-chart-1" />,
      description: `${metrics.successRate}% success rate`,
    },
    {
      label: "Total GMV",
      value: formatINR(metrics.totalGMV),
      icon: <IndianRupee className="h-5 w-5 text-chart-2" />,
      trend: "up",
    },
    {
      label: "ERP Revenue",
      value: formatINR(metrics.erpRevenue),
      icon: <Building2 className="h-5 w-5 text-chart-3" />,
      trend: metrics.erpRevenue >= 0 ? "up" : "down",
    },
    {
      label: "Edviron Net Revenue",
      value: formatINR(metrics.edvironNetRevenue),
      icon: <TrendingUp className="h-5 w-5 text-chart-4" />,
      trend: metrics.edvironNetRevenue >= 0 ? "up" : "down",
    },
    {
      label: "Edviron Gross Revenue",
      value: formatINR(metrics.edvironGrossRevenue),
      icon: <ArrowUpRight className="h-5 w-5 text-chart-5" />,
      trend: metrics.edvironGrossRevenue >= 0 ? "up" : "down",
    },
    {
      label: "Pending Exposure",
      value: formatINR(metrics.pendingExposure),
      icon: <Clock className="h-5 w-5 text-destructive" />,
      trend: "down",
    },
    {
      label: "Unique Users",
      value: metrics.uniqueUsers.toLocaleString("en-IN"),
      icon: <Users className="h-5 w-5 text-chart-1" />,
      description: `Avg ${metrics.avgPaymentFrequency} txns/user`,
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
      {tiles.map((tile) => (
        <Tile key={tile.label} {...tile} />
      ))}
    </div>
  )
}
