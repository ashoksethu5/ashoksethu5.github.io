import { todayISO } from "./dates"
import type { Job, Lifecycle, Payment, PaymentKey, Payments } from "./types"
import { PAYMENT_LIFECYCLE } from "./types"

const ORDER: Lifecycle[] = ["L1", "L2", "L3", "L4", "L5"]

export function lifecycleIndex(lifecycle: Lifecycle): number {
  return ORDER.indexOf(lifecycle)
}

export function isLocked(job: Pick<Job, "lifecycle">): boolean {
  return lifecycleIndex(job.lifecycle) >= lifecycleIndex("L3")
}

export function allPaymentsPaid(payments: Payments): boolean {
  return payments.p1.paid && payments.p2.paid && payments.p3.paid
}

export function isComplete(job: Pick<Job, "lifecycle" | "payments">): boolean {
  return job.lifecycle === "L5" && allPaymentsPaid(job.payments)
}

export function canEditJob(job: Pick<Job, "lifecycle" | "payments">): boolean {
  return !isComplete(job)
}

export function paymentTotal(payments: Payments): number {
  return payments.p1.amountCents + payments.p2.amountCents + payments.p3.amountCents
}

export function defaultPayments(quoteCents: number): Payments {
  const p1 = Math.round(quoteCents * 0.5)
  const p2 = Math.round(quoteCents * 0.25)
  const p3 = quoteCents - p1 - p2
  return {
    p1: blankPayment(p1),
    p2: blankPayment(p2),
    p3: blankPayment(p3),
  }
}

export function blankPayment(amountCents: number): Payment {
  return { amountCents, paid: false, paidDate: null }
}

export function splitError(quoteCents: number, payments: Payments): string | null {
  if (quoteCents < 0) return "Quote must be zero or greater."
  if (payments.p1.amountCents < 0 || payments.p2.amountCents < 0 || payments.p3.amountCents < 0) {
    return "Payment amounts cannot be negative."
  }
  if (paymentTotal(payments) !== quoteCents) {
    return "P1 + P2 + P3 must equal the quote amount."
  }
  return null
}

export function paidDateError(paidDate: string | null, paid: boolean, today = todayISO()): string | null {
  if (!paid) return null
  if (!paidDate) return "Paid date is required once a payment is marked paid."
  if (paidDate > today) return "Paid date cannot be later than today."
  return null
}

export function canEditPaymentAmount(payment: Payment, job: Pick<Job, "lifecycle" | "payments">): boolean {
  if (!canEditJob(job)) return false
  return !payment.paid
}

export function isPaymentDue(job: Pick<Job, "lifecycle">, key: PaymentKey): boolean {
  return lifecycleIndex(job.lifecycle) >= lifecycleIndex(PAYMENT_LIFECYCLE[key])
}

export function rescalePayments(quoteCents: number, current: Payments): Payments {
  const paidCents =
    (current.p1.paid ? current.p1.amountCents : 0) +
    (current.p2.paid ? current.p2.amountCents : 0) +
    (current.p3.paid ? current.p3.amountCents : 0)

  const unpaidKeys = (["p1", "p2", "p3"] as PaymentKey[]).filter((key) => !current[key].paid)
  if (unpaidKeys.length === 0) return current

  const remaining = quoteCents - paidCents
  if (remaining < 0) {
    return {
      p1: current.p1.paid ? current.p1 : { ...current.p1, amountCents: 0 },
      p2: current.p2.paid ? current.p2 : { ...current.p2, amountCents: 0 },
      p3: current.p3.paid ? current.p3 : { ...current.p3, amountCents: 0 },
    }
  }

  if (!current.p1.paid && !current.p2.paid && !current.p3.paid) {
    return defaultPayments(quoteCents)
  }

  const weights = unpaidKeys.map((key) => Math.max(current[key].amountCents, 1))
  const weightSum = weights.reduce((sum, weight) => sum + weight, 0)
  const next: Payments = { ...current }
  let allocated = 0
  unpaidKeys.forEach((key, index) => {
    const isLast = index === unpaidKeys.length - 1
    const amount = isLast
      ? remaining - allocated
      : Math.round((remaining * weights[index]) / weightSum)
    next[key] = { ...current[key], amountCents: amount }
    allocated += amount
  })
  return next
}

export function markPaid(payment: Payment, paid: boolean, paidDate: string | null, today = todayISO()): Payment {
  if (!paid) return { ...payment, paid: false, paidDate: null }
  return { ...payment, paid: true, paidDate: paidDate && paidDate <= today ? paidDate : today }
}
