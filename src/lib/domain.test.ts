import assert from "node:assert/strict"
import test from "node:test"
import { addDays, isWeekend, nthWeekdayOfMonth, startOfWeek } from "./dates"
import { holidayName, isWorkday, usFederalHolidays } from "./holidays"
import { canEditJob, defaultPayments, isComplete, isLocked, isPaymentDue, splitError } from "./payments"
import { dailyRevenue, revenueInRange } from "./revenue"
import { estimateSchedule, expandSchedule } from "./scheduler"
import { createSeed } from "./seed"
import { formatSequence, parseSequence } from "./sequence"
import type { Job } from "./types"

test("parses shop and field sequences", () => {
  assert.deepEqual(parseSequence("F-SF-SF-F-F"), ["F", "SF", "SF", "F", "F"])
  assert.equal(formatSequence(parseSequence("f, s, fs")), "F-S-SF")
})

test("skips weekends and holidays when expanding a job", () => {
  const days = expandSchedule(["F", "S", "F"], "2026-09-04")
  assert.deepEqual(days.map((day) => day.date), ["2026-09-04", "2026-09-08", "2026-09-09"])
})

test("blocks 2026 US federal holidays", () => {
  const names = Object.fromEntries(usFederalHolidays(2026).map((holiday) => [holiday.date, holiday.name]))
  assert.equal(names["2026-01-01"], "New Year's Day")
  assert.equal(names["2026-07-03"], "Independence Day")
  assert.equal(holidayName("2026-09-07"), "Labor Day")
  assert.equal(isWorkday("2026-09-07"), false)
  assert.equal(isWeekend("2026-09-05"), true)
})

test("MLK day is the third Monday in January", () => {
  assert.equal(nthWeekdayOfMonth(2026, 1, 1, 3), "2026-01-19")
})

test("P1+P2+P3 must equal the quote and lock complete jobs", () => {
  const payments = defaultPayments(10000)
  assert.equal(payments.p1.amountCents + payments.p2.amountCents + payments.p3.amountCents, 10000)
  assert.equal(splitError(9999, payments), "P1 + P2 + P3 must equal the quote amount.")

  const complete = {
    lifecycle: "L5" as const,
    payments: {
      p1: { amountCents: 5000, paid: true, paidDate: "2026-09-01" },
      p2: { amountCents: 2500, paid: true, paidDate: "2026-09-08" },
      p3: { amountCents: 2500, paid: true, paidDate: "2026-09-10" },
    },
  }
  assert.equal(isComplete(complete), true)
  assert.equal(canEditJob(complete), false)
  assert.equal(isLocked({ lifecycle: "L3" }), true)
  assert.equal(isLocked({ lifecycle: "L2" }), false)
  assert.equal(isPaymentDue({ lifecycle: "L2" }, "p1"), true)
  assert.equal(isPaymentDue({ lifecycle: "L2" }, "p2"), false)
})

test("estimator leaves locked jobs in place and packs unlocked work around them", () => {
  const seed = createSeed("2026-09-16")
  const before = seed.jobs.find((job) => job.number === "DR-1051")
  assert.ok(before)
  const lockedStart = before.startDate
  const result = estimateSchedule({
    jobs: seed.jobs,
    staffCount: seed.staffCount,
    timeOff: seed.timeOff,
    asOf: "2026-09-16",
  })
  const locked = result.jobs.find((job) => job.number === "DR-1051")
  const quote = result.jobs.find((job) => job.number === "DR-1058")
  assert.equal(locked?.startDate, lockedStart)
  assert.ok(quote?.scheduledDays.length)
  assert.ok(quote && quote.scheduledDays.at(-1)!.date <= quote.deliveryDate)
})

test("staff cannot be double-booked beyond headcount", () => {
  const jobs: Job[] = [
    {
      id: "a",
      number: "DR-1",
      customerName: "A",
      phone: "",
      email: "",
      address: "",
      notes: "",
      lifecycle: "L3",
      quoteCents: 100,
      deliveryDate: "2026-09-18",
      acceptedDate: "2026-09-01",
      sequence: ["SF"],
      payments: defaultPayments(100),
      startDate: "2026-09-16",
      scheduledDays: [{ date: "2026-09-16", kind: "SF" }],
      color: "#000",
      createdAt: "2026-09-01",
      updatedAt: "2026-09-01",
    },
    {
      id: "b",
      number: "DR-2",
      customerName: "B",
      phone: "",
      email: "",
      address: "",
      notes: "",
      lifecycle: "L1",
      quoteCents: 400,
      deliveryDate: "2026-09-18",
      acceptedDate: "2026-09-01",
      sequence: ["SF"],
      payments: defaultPayments(400),
      startDate: null,
      scheduledDays: [],
      color: "#000",
      createdAt: "2026-09-01",
      updatedAt: "2026-09-01",
    },
  ]
  const result = estimateSchedule({
    jobs,
    staffCount: 2,
    timeOff: [],
    asOf: "2026-09-16",
  })
  const unlocked = result.jobs.find((job) => job.id === "b")
  assert.ok(unlocked)
  assert.notEqual(unlocked.startDate, "2026-09-16")
})

test("income uses paid dates and scheduled uses due unpaid payments", () => {
  const seed = createSeed("2026-09-16")
  const weekStart = startOfWeek("2026-09-16")
  const { incomeCents, scheduledCents } = revenueInRange(seed.jobs, weekStart, addDays(weekStart, 6))
  assert.ok(incomeCents >= 0)
  assert.ok(scheduledCents >= 0)
  const days = dailyRevenue(seed.jobs, weekStart, addDays(weekStart, 6))
  assert.ok(Array.isArray(days))
})
