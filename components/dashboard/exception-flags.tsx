"use client"

import { useMemo } from "react"
import { format } from "date-fns"
import { AlertTriangle, AlertCircle } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { ProcessedTransaction } from "@/lib/types"
import { formatINR } from "@/lib/data-processing"

interface ExceptionFlagsProps {
  data: ProcessedTransaction[]
}

export function ExceptionFlags({ data }: ExceptionFlagsProps) {
  const exceptions = useMemo(() => {
    return data.filter((t) => t.hasNegativeMargin || t.hasPricingError)
  }, [data])

  const negativeMarginCount = exceptions.filter((t) => t.hasNegativeMargin).length
  const pricingErrorCount = exceptions.filter((t) => t.hasPricingError).length
  const totalAffected = exceptions.reduce((s, t) => s + t.transactionAmount, 0)

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold">Exception Flags</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 p-3">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            <div>
              <p className="text-xs text-muted-foreground">Negative Margins</p>
              <p className="text-lg font-bold text-foreground">{negativeMarginCount}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 p-3">
            <AlertCircle className="h-5 w-5 text-chart-4" />
            <div>
              <p className="text-xs text-muted-foreground">Pricing Errors</p>
              <p className="text-lg font-bold text-foreground">{pricingErrorCount}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 p-3">
            <AlertTriangle className="h-5 w-5 text-chart-5" />
            <div>
              <p className="text-xs text-muted-foreground">Affected Amount</p>
              <p className="text-lg font-bold text-foreground">{formatINR(totalAffected)}</p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Partner</TableHead>
                <TableHead>Issue</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="text-right">ERP Revenue</TableHead>
                <TableHead className="text-right">Edviron Net Rev.</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {exceptions.slice(0, 50).map((txn) => (
                <TableRow key={txn.orderId}>
                  <TableCell className="font-mono text-xs">{txn.orderId}</TableCell>
                  <TableCell className="text-xs">{format(txn.date, "dd MMM yyyy")}</TableCell>
                  <TableCell className="text-xs">{txn.erpName}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {txn.hasNegativeMargin && (
                        <Badge variant="destructive" className="text-[10px]">
                          Negative Margin
                        </Badge>
                      )}
                      {txn.hasPricingError && (
                        <Badge variant="secondary" className="text-[10px]">
                          Pricing Error
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right text-xs">{formatINR(txn.transactionAmount)}</TableCell>
                  <TableCell
                    className={`text-right text-xs ${txn.erpRevenue < 0 ? "text-destructive" : ""}`}
                  >
                    {formatINR(txn.erpRevenue)}
                  </TableCell>
                  <TableCell
                    className={`text-right text-xs ${txn.edvironNetRevenue < 0 ? "text-destructive" : ""}`}
                  >
                    {formatINR(txn.edvironNetRevenue)}
                  </TableCell>
                </TableRow>
              ))}
              {exceptions.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                    No exceptions found. All transactions have valid pricing and positive margins.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        {exceptions.length > 50 && (
          <p className="text-sm text-muted-foreground">
            Showing first 50 of {exceptions.length} exceptions.
          </p>
        )}
      </CardContent>
    </Card>
  )
}
