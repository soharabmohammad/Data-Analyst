"use client"

import { useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { ProcessedTransaction } from "@/lib/types"
import { computePartnerMetrics, formatINR } from "@/lib/data-processing"

interface PartnerTableProps {
  data: ProcessedTransaction[]
}

export function PartnerTable({ data }: PartnerTableProps) {
  const partnerData = useMemo(() => computePartnerMetrics(data), [data])

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold">Partner (ERP) Performance</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Partner</TableHead>
                <TableHead className="text-right">Transactions</TableHead>
                <TableHead className="text-right">GMV</TableHead>
                <TableHead className="text-right">ERP Revenue</TableHead>
                <TableHead className="text-right">Edviron Revenue</TableHead>
                <TableHead className="text-right">Total Revenue</TableHead>
                <TableHead className="text-right">Avg Take Rate</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {partnerData.map((p) => (
                <TableRow key={p.partner}>
                  <TableCell className="font-medium">{p.partner}</TableCell>
                  <TableCell className="text-right">{p.transactionCount}</TableCell>
                  <TableCell className="text-right">{formatINR(p.gmv)}</TableCell>
                  <TableCell className="text-right">{formatINR(p.erpRevenue)}</TableCell>
                  <TableCell className="text-right">{formatINR(p.edvironRevenue)}</TableCell>
                  <TableCell className="text-right font-semibold">{formatINR(p.totalRevenue)}</TableCell>
                  <TableCell className="text-right">{p.avgTakeRate}%</TableCell>
                </TableRow>
              ))}
              {partnerData.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                    No partner data available.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
