"use client"

import { useState, useMemo, useCallback } from "react"
import { BarChart3 } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { ProcessedTransaction, DashboardFilters } from "@/lib/types"
import { applyFilters, computeKpis } from "@/lib/data-processing"
import { FileUpload } from "@/components/dashboard/file-upload"
import { KpiTiles } from "@/components/dashboard/kpi-tiles"
import { FiltersBar } from "@/components/dashboard/filters-bar"
import { TimeTrendChart } from "@/components/dashboard/time-trend-chart"
import { RevenueSplitChart } from "@/components/dashboard/revenue-split-chart"
import { GatewayChart } from "@/components/dashboard/gateway-chart"
import { PaymentMethodChart } from "@/components/dashboard/payment-method-chart"
import { PartnerTable } from "@/components/dashboard/partner-table"
import { ExposureReport } from "@/components/dashboard/exposure-report"
import { DataTable } from "@/components/dashboard/data-table"
import { ExceptionFlags } from "@/components/dashboard/exception-flags"

const defaultFilters: DashboardFilters = {
  dateRange: { from: null, to: null },
  partner: "all",
  gateway: "all",
  paymentMethod: "all",
  status: "all",
}

export default function DashboardPage() {
  const [allData, setAllData] = useState<ProcessedTransaction[]>([])
  const [filters, setFilters] = useState<DashboardFilters>(defaultFilters)

  const handleDataLoaded = useCallback((data: ProcessedTransaction[]) => {
    setAllData(data)
    setFilters(defaultFilters)
  }, [])

  const filteredData = useMemo(() => applyFilters(allData, filters), [allData, filters])
  const kpis = useMemo(() => computeKpis(filteredData), [filteredData])

  const hasData = allData.length > 0

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-card/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <BarChart3 className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-foreground">
                Edviron Analytics
              </h1>
              <p className="text-xs text-muted-foreground">
                Revenue, Commission & Settlement Dashboard
              </p>
            </div>
          </div>
          {hasData && (
            <div className="hidden sm:block">
              <FileUpload onDataLoaded={handleDataLoaded} hasData={hasData} />
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-6 py-6">
        {!hasData ? (
          /* Upload State */
          <div className="mx-auto max-w-2xl pt-20">
            <div className="mb-8 text-center">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">
                Upload Transaction Data
              </h2>
              <p className="mt-2 text-balance text-muted-foreground">
                Upload your Excel or CSV file with transactional earnings data to generate
                revenue analytics, commission reports, and interactive visualizations.
              </p>
            </div>
            <FileUpload onDataLoaded={handleDataLoaded} hasData={hasData} />
            <div className="mt-8 rounded-lg border border-border bg-muted/30 p-6">
              <h3 className="text-sm font-semibold text-foreground">Expected Columns</h3>
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-muted-foreground sm:grid-cols-3">
                {[
                  "Order ID",
                  "Transaction Amount",
                  "Payment Method",
                  "Bank",
                  "Gateway",
                  "Student Name",
                  "Vendor Amount",
                  "Partner Pricing (Flat/%)",
                  "Merchant Pricing (Flat/%)",
                  "Edviron Buying (Flat/%)",
                  "Status",
                  "ERP Commission",
                ].map((col) => (
                  <span key={col} className="rounded bg-muted px-2 py-1">
                    {col}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Dashboard State */
          <div className="space-y-6">
            {/* Mobile file upload */}
            <div className="sm:hidden">
              <FileUpload onDataLoaded={handleDataLoaded} hasData={hasData} />
            </div>

            {/* Filters */}
            <FiltersBar data={allData} filters={filters} onFiltersChange={setFilters} />

            {/* KPI Tiles */}
            <KpiTiles metrics={kpis} />

            {/* Charts Row 1 */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <TimeTrendChart data={filteredData} />
              <RevenueSplitChart data={filteredData} />
            </div>

            {/* Charts Row 2 */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <GatewayChart data={filteredData} />
              <PaymentMethodChart data={filteredData} />
            </div>

            {/* Tabbed Reports */}
            <Tabs defaultValue="partners" className="w-full">
              <TabsList className="w-full justify-start">
                <TabsTrigger value="partners">Partner Performance</TabsTrigger>
                <TabsTrigger value="exposure">Exposure Report</TabsTrigger>
                <TabsTrigger value="data">Transaction Data</TabsTrigger>
                <TabsTrigger value="exceptions">Exceptions</TabsTrigger>
              </TabsList>
              <TabsContent value="partners" className="mt-4">
                <PartnerTable data={filteredData} />
              </TabsContent>
              <TabsContent value="exposure" className="mt-4">
                <ExposureReport data={filteredData} />
              </TabsContent>
              <TabsContent value="data" className="mt-4">
                <DataTable data={filteredData} />
              </TabsContent>
              <TabsContent value="exceptions" className="mt-4">
                <ExceptionFlags data={filteredData} />
              </TabsContent>
            </Tabs>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50 py-4">
        <div className="mx-auto max-w-[1440px] px-6 text-center text-xs text-muted-foreground">
          <p>
            Edviron Analytics Dashboard — Revenue Computation: ERP Revenue = Merchant Pricing - Partner Pricing | Edviron Net Revenue = Partner Pricing - Edviron Buying | Edviron Gross Revenue = ERP Revenue + Edviron Net Revenue
          </p>
        </div>
      </footer>
    </div>
  )
}
