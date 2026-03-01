import type { RawTransaction } from "./types"

const gateways = ["Razorpay", "PayU", "CCAvenue", "Cashfree"]
const paymentMethods = ["UPI", "Credit Card", "Debit Card", "Net Banking", "Wallet"]
const banks = ["HDFC Bank", "ICICI Bank", "SBI", "Axis Bank", "Kotak Mahindra", "Punjab National Bank"]
const erpNames = ["SchoolPay ERP", "EduManage Pro", "CampusCare", "FeesMaster", "AcademiQ"]
const studentFirstNames = ["Aarav", "Vihaan", "Ananya", "Diya", "Ishaan", "Priya", "Arjun", "Saanvi", "Reyansh", "Aisha", "Kabir", "Myra", "Advait", "Kiara", "Atharv", "Zara", "Vivaan", "Aadhya", "Aditya", "Riya", "Sai", "Meera", "Krishna", "Nisha", "Rohan", "Tanya", "Rahul", "Sneha", "Vikram", "Pooja"]
const studentLastNames = ["Sharma", "Patel", "Singh", "Kumar", "Verma", "Gupta", "Joshi", "Reddy", "Nair", "Iyer", "Das", "Mehta", "Chauhan", "Rao", "Mishra"]
const statuses: ("SUCCESS" | "FAILED" | "PENDING")[] = ["SUCCESS", "SUCCESS", "SUCCESS", "SUCCESS", "SUCCESS", "SUCCESS", "SUCCESS", "FAILED", "PENDING", "SUCCESS"]

function seededRandom(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807 + 0) % 2147483647
    return (s - 1) / 2147483646
  }
}

function pick<T>(arr: T[], rand: () => number): T {
  return arr[Math.floor(rand() * arr.length)]
}

function generateSampleTransactions(count: number): RawTransaction[] {
  const rand = seededRandom(42)
  const transactions: RawTransaction[] = []

  const baseDate = new Date(2025, 9, 1) // Oct 1, 2025

  for (let i = 0; i < count; i++) {
    const dayOffset = Math.floor(rand() * 90) // 3 months span
    const date = new Date(baseDate)
    date.setDate(date.getDate() + dayOffset)
    date.setHours(Math.floor(rand() * 14) + 8, Math.floor(rand() * 60))

    const amount = Math.round((rand() * 45000 + 5000) * 100) / 100
    const gateway = pick(gateways, rand)
    const status = pick(statuses, rand)
    const erpName = pick(erpNames, rand)

    // Pricing: mix of flat and percentage
    const useFlatPartner = rand() > 0.5
    const useFlatMerchant = rand() > 0.5
    const useFlatBuying = rand() > 0.6

    const partnerPricingFlat = useFlatPartner ? Math.round((rand() * 30 + 10) * 100) / 100 : null
    const partnerPricingPercent = !useFlatPartner ? Math.round((rand() * 1.5 + 0.5) * 100) / 100 : null
    const merchantPricingFlat = useFlatMerchant ? Math.round((rand() * 50 + 20) * 100) / 100 : null
    const merchantPricingPercent = !useFlatMerchant ? Math.round((rand() * 2.0 + 1.0) * 100) / 100 : null
    const edvironBuyingFlat = useFlatBuying ? Math.round((rand() * 15 + 5) * 100) / 100 : null
    const edvironBuyingPercent = !useFlatBuying ? Math.round((rand() * 0.8 + 0.2) * 100) / 100 : null

    const firstName = pick(studentFirstNames, rand)
    const lastName = pick(studentLastNames, rand)

    transactions.push({
      orderId: `ORD-${String(i + 1).padStart(5, "0")}`,
      transactionAmount: amount,
      paymentMethod: pick(paymentMethods, rand),
      bank: pick(banks, rand),
      gateway,
      studentName: `${firstName} ${lastName}`,
      vendorAmount: Math.round(amount * (rand() * 0.05 + 0.93) * 100) / 100,
      partnerPricingFlat,
      partnerPricingPercent,
      merchantPricingFlat,
      merchantPricingPercent,
      edvironBuyingFlat,
      edvironBuyingPercent,
      status,
      captureStatus: status === "SUCCESS" ? "Captured" : status === "PENDING" ? "Pending" : "Failed",
      erpCommission: Math.round((rand() * 100 + 20) * 100) / 100,
      date,
      erpName,
    })
  }

  return transactions
}

export const sampleTransactions = generateSampleTransactions(120)
