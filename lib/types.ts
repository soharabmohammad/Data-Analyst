export interface RawTransaction {
  orderId: string
  transactionAmount: number
  paymentMethod: string
  bank: string
  gateway: string
  studentName: string
  vendorAmount: number
  partnerPricingFlat: number | null
  partnerPricingPercent: number | null
  merchantPricingFlat: number | null
  merchantPricingPercent: number | null
  edvironBuyingFlat: number | null
  edvironBuyingPercent: number | null
  status: "SUCCESS" | "FAILED" | "PENDING"
  captureStatus: string
  erpCommission: number
  date: Date
  erpName: string
}

export interface ProcessedTransaction extends RawTransaction {
  partnerPricingAbsolute: number
  merchantPricingAbsolute: number
  edvironBuyingAbsolute: number
  erpRevenue: number
  edvironNetRevenue: number
  edvironGrossRevenue: number
  gatewayFees: number
  amountPayableToErp: number
  amountRetainedByEdviron: number
  hasNegativeMargin: boolean
  hasPricingError: boolean
}

export interface DashboardFilters {
  dateRange: { from: Date | null; to: Date | null }
  partner: string
  gateway: string
  paymentMethod: string
  status: string
}

export interface KpiMetrics {
  totalTransactions: number
  totalGMV: number
  erpRevenue: number
  edvironNetRevenue: number
  edvironGrossRevenue: number
  pendingExposure: number
  uniqueUsers: number
  avgPaymentFrequency: number
  successRate: number
}

export interface TimeSeriesPoint {
  date: string
  erpRevenue: number
  edvironNetRevenue: number
  edvironGrossRevenue: number
  transactionCount: number
  gmv: number
}

export interface GatewayMetric {
  gateway: string
  volume: number
  revenue: number
  successCount: number
  failureCount: number
  successRate: number
}

export interface PartnerMetric {
  partner: string
  transactionCount: number
  gmv: number
  erpRevenue: number
  edvironRevenue: number
  totalRevenue: number
  avgTakeRate: number
}

export interface PaymentMethodMetric {
  method: string
  count: number
  revenue: number
  percentage: number
}
