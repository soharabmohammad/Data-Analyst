"use client"

import { useMemo, useState } from "react"
import { format } from "date-fns"
import { ArrowUpDown } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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

interface DataTableProps {
  data: ProcessedTransaction[]
}

type SortKey = "date" | "transactionAmount" | "erpRevenue" | "edvironGrossRevenue"
type SortDirection = "asc" | "desc"

export function DataTable({ data }: DataTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("date")
  const [sortDir, setSortDir] = useState<SortDirection>("desc")
  const [page, setPage] = useState(0)
  const pageSize = 20

  const sortedData = useMemo(() => {
    return [...data].sort((a, b) => {
      let aVal: number, bVal: number
      if (sortKey === "date") {
        aVal = a.date.getTime()
        bVal = b.date.getTime()
      } else {
        aVal = a[sortKey] as number
        bVal = b[sortKey] as number
      }
      return sortDir === "asc" ? aVal - bVal : bVal - aVal
    })
  }, [data, sortKey, sortDir])

  const pagedData = useMemo(() => sortedData.slice(page * pageSize, (page + 1) * pageSize), [sortedData, page])
  const totalPages = Math.ceil(data.length / pageSize)

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir(sortDir === "asc" ? "desc" : "asc")
    } else {
      setSortKey(key)
      setSortDir("desc")
    }
  }

  const statusVariant = (status: string) => {
    if (status === "SUCCESS") return "default" as const
    if (status === "FAILED") return "destructive" as const
    return "secondary" as const
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-base font-semibold">
          Transaction Data ({data.length} records)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>
                  <Button variant="ghost" size="sm" className="h-7 gap-1 px-1" onClick={() => toggleSort("date")}>
                    Date <ArrowUpDown className="h-3 w-3" />
                  </Button>
                </TableHead>
                <TableHead>Student</TableHead>
                <TableHead>Gateway</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">
                  <Button variant="ghost" size="sm" className="h-7 gap-1 px-1" onClick={() => toggleSort("transactionAmount")}>
                    Amount <ArrowUpDown className="h-3 w-3" />
                  </Button>
                </TableHead>
                <TableHead className="text-right">
                  <Button variant="ghost" size="sm" className="h-7 gap-1 px-1" onClick={() => toggleSort("erpRevenue")}>
                    ERP Rev. <ArrowUpDown className="h-3 w-3" />
                  </Button>
                </TableHead>
                <TableHead className="text-right">
                  <Button variant="ghost" size="sm" className="h-7 gap-1 px-1" onClick={() => toggleSort("edvironGrossRevenue")}>
                    Gross Rev. <ArrowUpDown className="h-3 w-3" />
                  </Button>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pagedData.map((txn) => (
                <TableRow
                  key={txn.orderId}
                  className={
                    txn.hasNegativeMargin
                      ? "bg-destructive/5"
                      : txn.hasPricingError
                        ? "bg-chart-4/5"
                        : ""
                  }
                >
                  <TableCell className="font-mono text-xs">{txn.orderId}</TableCell>
                  <TableCell className="text-xs">{format(txn.date, "dd MMM yyyy")}</TableCell>
                  <TableCell className="max-w-[120px] truncate text-xs">{txn.studentName}</TableCell>
                  <TableCell className="text-xs">{txn.gateway}</TableCell>
                  <TableCell className="text-xs">{txn.paymentMethod}</TableCell>
                  <TableCell>
                    <Badge variant={statusVariant(txn.status)} className="text-[10px]">
                      {txn.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right text-xs font-medium">
                    {formatINR(txn.transactionAmount)}
                  </TableCell>
                  <TableCell className="text-right text-xs">{formatINR(txn.erpRevenue)}</TableCell>
                  <TableCell className="text-right text-xs font-medium">
                    {formatINR(txn.edvironGrossRevenue)}
                  </TableCell>
                </TableRow>
              ))}
              {pagedData.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} className="h-24 text-center text-muted-foreground">
                    No transactions to display.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        {totalPages > 1 && (
          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Page {page + 1} of {totalPages}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page === 0}
                onClick={() => setPage(page - 1)}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages - 1}
                onClick={() => setPage(page + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
