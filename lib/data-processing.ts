import { format, parseISO, isValid, startOfDay } from "date-fns"
import type {
  RawTransaction,
  ProcessedTransaction,
  KpiMetrics,
  TimeSeriesPoint,
  GatewayMetric,
  PartnerMetric,
  PaymentMethodMetric,
  DashboardFilters,
} from "./types"

// --------------- Parsing & Cleaning ---------------

function parseNumber(val: unknown): number {
  if (val === null || val === undefined || val === "") return 0
  const n = typeof val === "number" ? val : Number(String(val).replace(/[^0-9.\-]/g, ""))
  return isNaN(n) ? 0 : n
}

function parseDate(val: unknown): Date {
  if (val instanceof Date && isValid(val)) return val
  if (typeof val === "number") {
    // Excel serial date
    const epoch = new Date(1899, 11, 30)
    return new Date(epoch.getTime() + val * 86400000)
  }
  if (typeof val === "string") {
    const d = parseISO(val)
    if (isValid(d)) return d
    const parts = val.split(/[\/\-]/)
    if (parts.length === 3) {
      const attempt = new Date(`${parts[2]}-${parts[1].padStart(2, "0")}-${parts[0].padStart(2, "0")}`)
      if (isValid(attempt)) return attempt
    }
  }
  return new Date()
}

function parseStatus(val: unknown): "SUCCESS" | "FAILED" | "PENDING" {
  const s = String(val ?? "").toUpperCase().trim()
  if (s === "SUCCESS" || s === "SUCCESSFUL" || s === "CAPTURED") return "SUCCESS"
  if (s === "FAILED" || s === "FAILURE" || s === "REJECTED") return "FAILED"
  return "PENDING"
}

function findColumn(headers: string[], candidates: string[]): number {
  const lower = headers.map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ""))
  for (const c of candidates) {
    const idx = lower.indexOf(c.toLowerCase().replace(/[^a-z0-9]/g, ""))
    if (idx !== -1) return idx
  }
  // Fuzzy match
  for (const c of candidates) {
    const target = c.toLowerCase().replace(/[^a-z0-9]/g, "")
    const idx = lower.findIndex((h) => h.includes(target) || target.includes(h))
    if (idx !== -1) return idx
  }
  return -1
}

export function parseRawRows(rows: Record<string, unknown>[]): RawTransaction[] {
  if (!rows.length) return []

  const headers = Object.keys(rows[0])

  const col = (candidates: string[]) => {
    const idx = findColumn(headers, candidates)
    return idx >= 0 ? headers[idx] : null
  }

  const orderIdKey = col(["orderid", "order_id", "orderId", "Order ID"])
  const amountKey = col(["transactionamount", "transaction_amount", "transactionAmount", "Transaction Amount", "amount"])
  const methodKey = col(["paymentmethod", "payment_method", "paymentMethod", "Payment Method"])
  const bankKey = col(["bank", "Bank"])
  const gatewayKey = col(["gateway", "Gateway"])
  const studentKey = col(["studentname", "student_name", "studentName", "Student Name", "student"])
  const vendorAmtKey = col(["vendoramount", "vendor_amount", "vendorAmount", "Vendor Amount"])
  const ppFlatKey = col(["partnerpricingflat", "partner_pricing_flat", "partnerPricingFlat", "Partner Pricing Flat"])
  const ppPctKey = col(["partnerpricingpercent", "partner_pricing_percent", "partnerPricingPercent", "Partner Pricing %", "partner_pricing_percentage"])
  const mpFlatKey = col(["merchantpricingflat", "merchant_pricing_flat", "merchantPricingFlat", "Merchant Pricing Flat"])
  const mpPctKey = col(["merchantpricingpercent", "merchant_pricing_percent", "merchantPricingPercent", "Merchant Pricing %", "merchant_pricing_percentage"])
  const ebFlatKey = col(["edvironbuyingflat", "edviron_buying_flat", "edvironBuyingFlat", "Edviron Buying Flat"])
  const ebPctKey = col(["edvironbuyingpercent", "edviron_buying_percent", "edvironBuyingPercent", "Edviron Buying %", "edviron_buying_percentage"])
  const statusKey = col(["status", "Status"])
  const captureKey = col(["capturestatus", "capture_status", "captureStatus", "Capture Status"])
  const commKey = col(["erpcommission", "erp_commission", "erpCommission", "ERP Commission"])
  const dateKey = col(["date", "Date", "transaction_date", "transactionDate", "created_at"])
  const erpKey = col(["erpname", "erp_name", "erpName", "ERP Name", "partner", "Partner", "erp"])

  return rows.map((row, i) => {
    const get = (key: string | null) => (key ? row[key] : null)
    const amt = parseNumber(get(amountKey))
    return {
      orderId: String(get(orderIdKey) ?? `TXN-${i + 1}`),
      transactionAmount: amt,
      paymentMethod: String(get(methodKey) ?? "Unknown"),
      bank: String(get(bankKey) ?? "Unknown"),
      gateway: String(get(gatewayKey) ?? "Unknown"),
      studentName: String(get(studentKey) ?? "Unknown"),
      vendorAmount: parseNumber(get(vendorAmtKey)),
      partnerPricingFlat: get(ppFlatKey) !== null && get(ppFlatKey) !== undefined && get(ppFlatKey) !== "" ? parseNumber(get(ppFlatKey)) : null,
      partnerPricingPercent: get(ppPctKey) !== null && get(ppPctKey) !== undefined && get(ppPctKey) !== "" ? parseNumber(get(ppPctKey)) : null,
      merchantPricingFlat: get(mpFlatKey) !== null && get(mpFlatKey) !== undefined && get(mpFlatKey) !== "" ? parseNumber(get(mpFlatKey)) : null,
      merchantPricingPercent: get(mpPctKey) !== null && get(mpPctKey) !== undefined && get(mpPctKey) !== "" ? parseNumber(get(mpPctKey)) : null,
      edvironBuyingFlat: get(ebFlatKey) !== null && get(ebFlatKey) !== undefined && get(ebFlatKey) !== "" ? parseNumber(get(ebFlatKey)) : null,
      edvironBuyingPercent: get(ebPctKey) !== null && get(ebPctKey) !== undefined && get(ebPctKey) !== "" ? parseNumber(get(ebPctKey)) : null,
      status: parseStatus(get(statusKey)),
      captureStatus: String(get(captureKey) ?? "Unknown"),
      erpCommission: parseNumber(get(commKey)),
      date: parseDate(get(dateKey)),
      erpName: String(get(erpKey) ?? `Partner-${(i % 5) + 1}`),
    }
  })
}

// --------------- Revenue Computation ---------------

function resolvePricing(
  flat: number | null,
  percent: number | null,
  transactionAmount: number
): number {
  // Percentage takes precedence if available
  if (percent !== null && percent > 0) {
    return (percent / 100) * transactionAmount
  }
  if (flat !== null && flat > 0) {
    return flat
  }
  return 0
}

export function processTransactions(raw: RawTransaction[]): ProcessedTransaction[] {
  return raw.map((txn) => {
    const amt = txn.transactionAmount

    const partnerPricingAbsolute = resolvePricing(txn.partnerPricingFlat, txn.partnerPricingPercent, amt)
    const merchantPricingAbsolute = resolvePricing(txn.merchantPricingFlat, txn.merchantPricingPercent, amt)
    const edvironBuyingAbsolute = resolvePricing(txn.edvironBuyingFlat, txn.edvironBuyingPercent, amt)

    const erpRevenue = merchantPricingAbsolute - partnerPricingAbsolute
    const edvironNetRevenue = partnerPricingAbsolute - edvironBuyingAbsolute
    const edvironGrossRevenue = erpRevenue + edvironNetRevenue

    const gatewayFees = edvironBuyingAbsolute
    const amountPayableToErp = erpRevenue
    const amountRetainedByEdviron = edvironNetRevenue

    const hasPricingError =
      (txn.partnerPricingFlat === null && txn.partnerPricingPercent === null) ||
      (txn.merchantPricingFlat === null && txn.merchantPricingPercent === null) ||
      (txn.edvironBuyingFlat === null && txn.edvironBuyingPercent === null)
    const hasNegativeMargin = edvironNetRevenue < 0 || erpRevenue < 0

    return {
      ...txn,
      partnerPricingAbsolute,
      merchantPricingAbsolute,
      edvironBuyingAbsolute,
      erpRevenue,
      edvironNetRevenue,
      edvironGrossRevenue,
      gatewayFees,
      amountPayableToErp,
      amountRetainedByEdviron,
      hasNegativeMargin,
      hasPricingError,
    }
  })
}

// --------------- Filtering ---------------

export function applyFilters(
  data: ProcessedTransaction[],
  filters: DashboardFilters
): ProcessedTransaction[] {
  return data.filter((txn) => {
    if (filters.dateRange.from && txn.date < startOfDay(filters.dateRange.from)) return false
    if (filters.dateRange.to) {
      const endOfTo = new Date(filters.dateRange.to)
      endOfTo.setHours(23, 59, 59, 999)
      if (txn.date > endOfTo) return false
    }
    if (filters.partner && filters.partner !== "all" && txn.erpName !== filters.partner) return false
    if (filters.gateway && filters.gateway !== "all" && txn.gateway !== filters.gateway) return false
    if (filters.paymentMethod && filters.paymentMethod !== "all" && txn.paymentMethod !== filters.paymentMethod) return false
    if (filters.status && filters.status !== "all" && txn.status !== filters.status) return false
    return true
  })
}

// --------------- KPI Computation ---------------

export function computeKpis(data: ProcessedTransaction[]): KpiMetrics {
  const successTxns = data.filter((t) => t.status === "SUCCESS")
  const totalGMV = successTxns.reduce((s, t) => s + t.transactionAmount, 0)
  const erpRevenue = successTxns.reduce((s, t) => s + t.erpRevenue, 0)
  const edvironNetRevenue = successTxns.reduce((s, t) => s + t.edvironNetRevenue, 0)
  const edvironGrossRevenue = successTxns.reduce((s, t) => s + t.edvironGrossRevenue, 0)
  const pendingExposure = data
    .filter((t) => t.status === "PENDING")
    .reduce((s, t) => s + t.transactionAmount, 0)
  const uniqueStudents = new Set(data.map((t) => t.studentName.toLowerCase().trim()))
  const avgFreq = uniqueStudents.size > 0 ? data.length / uniqueStudents.size : 0
  const successRate = data.length > 0 ? (successTxns.length / data.length) * 100 : 0

  return {
    totalTransactions: data.length,
    totalGMV,
    erpRevenue,
    edvironNetRevenue,
    edvironGrossRevenue,
    pendingExposure,
    uniqueUsers: uniqueStudents.size,
    avgPaymentFrequency: Math.round(avgFreq * 10) / 10,
    successRate: Math.round(successRate * 10) / 10,
  }
}

// --------------- Aggregations ---------------

export function computeTimeSeries(
  data: ProcessedTransaction[],
  granularity: "daily" | "weekly" | "monthly" = "daily"
): TimeSeriesPoint[] {
  const successData = data.filter((t) => t.status === "SUCCESS")
  const groups = new Map<string, ProcessedTransaction[]>()

  for (const txn of successData) {
    let key: string
    if (granularity === "monthly") {
      key = format(txn.date, "yyyy-MM")
    } else if (granularity === "weekly") {
      const weekStart = new Date(txn.date)
      weekStart.setDate(weekStart.getDate() - weekStart.getDay())
      key = format(weekStart, "yyyy-MM-dd")
    } else {
      key = format(txn.date, "yyyy-MM-dd")
    }
    const arr = groups.get(key) || []
    arr.push(txn)
    groups.set(key, arr)
  }

  return Array.from(groups.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, txns]) => ({
      date,
      erpRevenue: Math.round(txns.reduce((s, t) => s + t.erpRevenue, 0) * 100) / 100,
      edvironNetRevenue: Math.round(txns.reduce((s, t) => s + t.edvironNetRevenue, 0) * 100) / 100,
      edvironGrossRevenue: Math.round(txns.reduce((s, t) => s + t.edvironGrossRevenue, 0) * 100) / 100,
      transactionCount: txns.length,
      gmv: Math.round(txns.reduce((s, t) => s + t.transactionAmount, 0) * 100) / 100,
    }))
}

export function computeGatewayMetrics(data: ProcessedTransaction[]): GatewayMetric[] {
  const groups = new Map<string, ProcessedTransaction[]>()
  for (const txn of data) {
    const arr = groups.get(txn.gateway) || []
    arr.push(txn)
    groups.set(txn.gateway, arr)
  }

  return Array.from(groups.entries()).map(([gateway, txns]) => {
    const successTxns = txns.filter((t) => t.status === "SUCCESS")
    const failedTxns = txns.filter((t) => t.status === "FAILED")
    return {
      gateway,
      volume: txns.length,
      revenue: Math.round(successTxns.reduce((s, t) => s + t.edvironGrossRevenue, 0) * 100) / 100,
      successCount: successTxns.length,
      failureCount: failedTxns.length,
      successRate: txns.length > 0 ? Math.round((successTxns.length / txns.length) * 1000) / 10 : 0,
    }
  })
}

export function computePartnerMetrics(data: ProcessedTransaction[]): PartnerMetric[] {
  const groups = new Map<string, ProcessedTransaction[]>()
  for (const txn of data) {
    const arr = groups.get(txn.erpName) || []
    arr.push(txn)
    groups.set(txn.erpName, arr)
  }

  return Array.from(groups.entries()).map(([partner, txns]) => {
    const successTxns = txns.filter((t) => t.status === "SUCCESS")
    const gmv = successTxns.reduce((s, t) => s + t.transactionAmount, 0)
    const erpRev = successTxns.reduce((s, t) => s + t.erpRevenue, 0)
    const edvRev = successTxns.reduce((s, t) => s + t.edvironNetRevenue, 0)
    return {
      partner,
      transactionCount: txns.length,
      gmv: Math.round(gmv * 100) / 100,
      erpRevenue: Math.round(erpRev * 100) / 100,
      edvironRevenue: Math.round(edvRev * 100) / 100,
      totalRevenue: Math.round((erpRev + edvRev) * 100) / 100,
      avgTakeRate: gmv > 0 ? Math.round(((erpRev + edvRev) / gmv) * 10000) / 100 : 0,
    }
  })
}

export function computePaymentMethodMetrics(data: ProcessedTransaction[]): PaymentMethodMetric[] {
  const successData = data.filter((t) => t.status === "SUCCESS")
  const groups = new Map<string, ProcessedTransaction[]>()
  for (const txn of successData) {
    const arr = groups.get(txn.paymentMethod) || []
    arr.push(txn)
    groups.set(txn.paymentMethod, arr)
  }

  const total = successData.length
  return Array.from(groups.entries()).map(([method, txns]) => ({
    method,
    count: txns.length,
    revenue: Math.round(txns.reduce((s, t) => s + t.edvironGrossRevenue, 0) * 100) / 100,
    percentage: total > 0 ? Math.round((txns.length / total) * 1000) / 10 : 0,
  }))
}

// --------------- Utility ---------------

export function formatINR(value: number): string {
  if (Math.abs(value) >= 10000000) {
    return `₹${(value / 10000000).toFixed(2)} Cr`
  }
  if (Math.abs(value) >= 100000) {
    return `₹${(value / 100000).toFixed(2)} L`
  }
  return `₹${value.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`
}

export function getUniqueValues(data: ProcessedTransaction[], key: keyof ProcessedTransaction): string[] {
  return Array.from(new Set(data.map((t) => String(t[key])))).sort()
}
