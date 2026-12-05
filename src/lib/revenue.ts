import { inRange } from "./dates"
import { isPaymentDue } from "./payments"
import { jobEndDate, jobStartDate } from "./scheduler"
import type { Job, PaymentKey, RevenueEvent } from "./types"

function attributedDate(job: Job, key: PaymentKey): string {
  if (key === "p1") return job.acceptedDate
  if (key === "p2") return jobStartDate(job) ?? job.acceptedDate
  return jobEndDate(job) ?? job.deliveryDate
}

export function revenueEvents(jobs: Job[]): RevenueEvent[] {
  const events: RevenueEvent[] = []
  for (const job of jobs) {
    for (const key of ["p1", "p2", "p3"] as PaymentKey[]) {
      const payment = job.payments[key]
      if (payment.amountCents <= 0) continue
      if (payment.paid) {
        events.push({
          id: `${job.id}-${key}-income`,
          jobId: job.id,
          jobNumber: job.number,
          customerName: job.customerName,
          paymentKey: key,
          amountCents: payment.amountCents,
          kind: "income",
          date: payment.paidDate ?? attributedDate(job, key),
          lifecycle: job.lifecycle,
        })
        continue
      }
      if (!isPaymentDue(job, key)) continue
      events.push({
        id: `${job.id}-${key}-scheduled`,
        jobId: job.id,
        jobNumber: job.number,
        customerName: job.customerName,
        paymentKey: key,
        amountCents: payment.amountCents,
        kind: "scheduled",
        date: attributedDate(job, key),
        lifecycle: job.lifecycle,
      })
    }
  }
  return events.sort((a, b) => a.date.localeCompare(b.date) || a.jobNumber.localeCompare(b.jobNumber))
}

export function revenueInRange(jobs: Job[], start: string, end: string) {
  const events = revenueEvents(jobs).filter((event) => inRange(event.date, start, end))
  const incomeCents = events
    .filter((event) => event.kind === "income")
    .reduce((sum, event) => sum + event.amountCents, 0)
  const scheduledCents = events
    .filter((event) => event.kind === "scheduled")
    .reduce((sum, event) => sum + event.amountCents, 0)
  return { events, incomeCents, scheduledCents, totalCents: incomeCents + scheduledCents }
}

export function outstandingScheduled(jobs: Job[]) {
  return revenueEvents(jobs)
    .filter((event) => event.kind === "scheduled")
    .reduce((sum, event) => sum + event.amountCents, 0)
}

export function dailyRevenue(jobs: Job[], start: string, end: string) {
  const { events } = revenueInRange(jobs, start, end)
  const days = new Map<string, { date: string; incomeCents: number; scheduledCents: number }>()
  for (const event of events) {
    const current = days.get(event.date) ?? { date: event.date, incomeCents: 0, scheduledCents: 0 }
    if (event.kind === "income") current.incomeCents += event.amountCents
    else current.scheduledCents += event.amountCents
    days.set(event.date, current)
  }
  return [...days.values()].sort((a, b) => a.date.localeCompare(b.date))
}
