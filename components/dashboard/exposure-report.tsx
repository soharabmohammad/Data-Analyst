"use client"

import { useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import type { ProcessedTransaction } from "@/lib/types"
import { formatINR } from "@/lib/data-processing"

interface ExposureReportProps {
  data: ProcessedTransaction[]
}

interface ExposureItem {
  label: string
  amount: number
  total: number
  color: string
}

export function ExposureReport({ data }: ExposureReportProps) {
  const report = useMemo(() => {
    const successTxns = data.filter((t) => t.status === "SUCCESS")
    const pendingTxns = data.filter((t) => t.status === "PENDING")
    const failedTxns = data.filter((t) => t.status === "FAILED")

    const totalGMV = data.reduce((s, t) => s + t.transactionAmount, 0)
    const settledAmount = successTxns.reduce((s, t) => s + t.transactionAmount, 0)
    const pendingAmount = pendingTxns.reduce((s, t) => s + t.transactionAmount, 0)
    const failedAmount = failedTxns.reduce((s, t) => s + t.transactionAmount, 0)

    const erpPayableOutstanding = pendingTxns.reduce((s, t) => s + t.amountPayableToErp, 0)
    const edvironReceivableRisk = pendingTxns.reduce((s, t) => s + t.amountRetainedByEdviron, 0)

    return {
      totalGMV,
      settled: { amount: settledAmount, count: successTxns.length },
      pending: { amount: pendingAmount, count: pendingTxns.length },
      failed: { amount: failedAmount, count: failedTxns.length },
      erpPayableOutstanding,
      edvironReceivableRisk,
    }
  }, [data])

  const items: ExposureItem[] = [
    { label: "Settled Amount", amount: report.settled.amount, total: report.totalGMV, color: "bg-chart-2" },
    { label: "Pending (Capture Pending)", amount: report.pending.amount, total: report.totalGMV, color: "bg-chart-4" },
    { label: "Failed Amount", amount: report.failed.amount, total: report.totalGMV, color: "bg-destructive" },
  ]

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold">Pending vs Settled Exposure</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-border bg-muted/30 p-4">
            <p className="text-sm text-muted-foreground">Settled</p>
            <p className="mt-1 text-lg font-bold text-foreground">{formatINR(report.settled.amount)}</p>
            <p className="text-xs text-muted-foreground">{report.settled.count} transactions</p>
          </div>
          <div className="rounded-lg border border-border bg-muted/30 p-4">
            <p className="text-sm text-muted-foreground">ERP Payable Outstanding</p>
            <p className="mt-1 text-lg font-bold text-foreground">{formatINR(report.erpPayableOutstanding)}</p>
            <p className="text-xs text-muted-foreground">From {report.pending.count} pending txns</p>
          </div>
          <div className="rounded-lg border border-border bg-muted/30 p-4">
            <p className="text-sm text-muted-foreground">Edviron Receivable Risk</p>
            <p className="mt-1 text-lg font-bold text-foreground">{formatINR(report.edvironReceivableRisk)}</p>
            <p className="text-xs text-muted-foreground">At-risk revenue</p>
          </div>
        </div>

        <div className="space-y-4">
          {items.map((item) => (
            <div key={item.label} className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{item.label}</span>
                <span className="text-sm font-medium text-foreground">{formatINR(item.amount)}</span>
              </div>
              <Progress
                value={item.total > 0 ? (item.amount / item.total) * 100 : 0}
                className="h-2"
              />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
