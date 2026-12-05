export const LIFECYCLES = ["L1", "L2", "L3", "L4", "L5"] as const
export type Lifecycle = (typeof LIFECYCLES)[number]

export const LIFECYCLE_LABELS: Record<Lifecycle, string> = {
  L1: "Quote accepted",
  L2: "Scheduled",
  L3: "Schedule communicated",
  L4: "Job started",
  L5: "Job completed",
}

export const LIFECYCLE_SHORT: Record<Lifecycle, string> = {
  L1: "L1 Quote",
  L2: "L2 Scheduled",
  L3: "L3 Communicated",
  L4: "L4 Started",
  L5: "L5 Completed",
}

export type WorkKind = "S" | "F" | "SF"
export type TimeOffReason = "vacation" | "sick" | "other"
export type PaymentKey = "p1" | "p2" | "p3"

export type Payment = {
  amountCents: number
  paid: boolean
  paidDate: string | null
}

export type Payments = Record<PaymentKey, Payment>

export type ScheduledDay = {
  date: string
  kind: WorkKind
}

export type Job = {
  id: string
  number: string
  customerName: string
  phone: string
  email: string
  address: string
  notes: string
  lifecycle: Lifecycle
  quoteCents: number
  deliveryDate: string
  acceptedDate: string
  sequence: WorkKind[]
  payments: Payments
  startDate: string | null
  scheduledDays: ScheduledDay[]
  color: string
  createdAt: string
  updatedAt: string
}

export type TimeOff = {
  id: string
  startDate: string
  endDate: string
  staffOut: number
  reason: TimeOffReason
  note: string
}

export type SchedulerState = {
  version: number
  staffCount: number
  jobs: Job[]
  timeOff: TimeOff[]
}

export type DayDemand = {
  shop: number
  field: number
}

export type DayOccupancy = DayDemand & {
  date: string
  available: number
  used: number
  remaining: number
  overstaffed: boolean
  holiday: string | null
  weekend: boolean
  workday: boolean
}

export type EstimateWarning = {
  jobId: string
  jobNumber: string
  customerName: string
  kind: "cannot-meet-delivery" | "unplaced" | "overstaffed"
  message: string
}

export type EstimateResult = {
  jobs: Job[]
  warnings: EstimateWarning[]
  placed: number
  skippedLocked: number
}

export type RevenueKind = "scheduled" | "income"

export type RevenueEvent = {
  id: string
  jobId: string
  jobNumber: string
  customerName: string
  paymentKey: PaymentKey
  amountCents: number
  kind: RevenueKind
  date: string
  lifecycle: Lifecycle
}

export const PAYMENT_LABELS: Record<PaymentKey, string> = {
  p1: "P1 Deposit",
  p2: "P2 Start",
  p3: "P3 Final",
}

export const PAYMENT_LIFECYCLE: Record<PaymentKey, Lifecycle> = {
  p1: "L1",
  p2: "L4",
  p3: "L5",
}

export const JOB_COLORS = [
  "#560E10",
  "#B45F06",
  "#1F6F78",
  "#6B3F1D",
  "#8C1D2C",
  "#3D5A1F",
  "#3F2A56",
  "#A14A2A",
] as const

export const TIME_OFF_LABELS: Record<TimeOffReason, string> = {
  vacation: "Vacation",
  sick: "Sick",
  other: "Other",
}
