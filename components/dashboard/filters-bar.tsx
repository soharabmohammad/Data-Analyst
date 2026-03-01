"use client"

import { RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { DashboardFilters, ProcessedTransaction } from "@/lib/types"
import { getUniqueValues } from "@/lib/data-processing"

interface FiltersBarProps {
  data: ProcessedTransaction[]
  filters: DashboardFilters
  onFiltersChange: (filters: DashboardFilters) => void
}

export function FiltersBar({ data, filters, onFiltersChange }: FiltersBarProps) {
  const partners = getUniqueValues(data, "erpName")
  const gateways = getUniqueValues(data, "gateway")
  const paymentMethods = getUniqueValues(data, "paymentMethod")

  const handleReset = () => {
    onFiltersChange({
      dateRange: { from: null, to: null },
      partner: "all",
      gateway: "all",
      paymentMethod: "all",
      status: "all",
    })
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Select
        value={filters.partner}
        onValueChange={(v) => onFiltersChange({ ...filters, partner: v })}
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="All Partners" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Partners</SelectItem>
          {partners.map((p) => (
            <SelectItem key={p} value={p}>
              {p}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.gateway}
        onValueChange={(v) => onFiltersChange({ ...filters, gateway: v })}
      >
        <SelectTrigger className="w-[160px]">
          <SelectValue placeholder="All Gateways" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Gateways</SelectItem>
          {gateways.map((g) => (
            <SelectItem key={g} value={g}>
              {g}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.paymentMethod}
        onValueChange={(v) => onFiltersChange({ ...filters, paymentMethod: v })}
      >
        <SelectTrigger className="w-[170px]">
          <SelectValue placeholder="All Methods" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Methods</SelectItem>
          {paymentMethods.map((m) => (
            <SelectItem key={m} value={m}>
              {m}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.status}
        onValueChange={(v) => onFiltersChange({ ...filters, status: v })}
      >
        <SelectTrigger className="w-[140px]">
          <SelectValue placeholder="All Statuses" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Statuses</SelectItem>
          <SelectItem value="SUCCESS">Success</SelectItem>
          <SelectItem value="FAILED">Failed</SelectItem>
          <SelectItem value="PENDING">Pending</SelectItem>
        </SelectContent>
      </Select>

      <Button variant="outline" size="sm" onClick={handleReset} className="gap-1.5">
        <RotateCcw className="h-3.5 w-3.5" />
        Reset
      </Button>
    </div>
  )
}
