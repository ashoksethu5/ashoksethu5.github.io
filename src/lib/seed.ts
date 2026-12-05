import { addDays, startOfWeek, todayISO } from "./dates"
import { defaultPayments } from "./payments"
import { applyStartDate } from "./scheduler"
import type { Job, SchedulerState } from "./types"
import { JOB_COLORS } from "./types"

function job(partial: Omit<Job, "scheduledDays" | "startDate" | "createdAt" | "updatedAt" | "color"> & {
  startDate?: string | null
  color?: string
  createdAt?: string
}): Job {
  const createdAt = partial.createdAt ?? partial.acceptedDate
  const base: Job = {
    ...partial,
    phone: partial.phone,
    email: partial.email,
    address: partial.address,
    notes: partial.notes,
    color: partial.color ?? JOB_COLORS[0],
    startDate: partial.startDate ?? null,
    scheduledDays: [],
    createdAt,
    updatedAt: createdAt,
  }
  return partial.startDate ? applyStartDate(base, partial.startDate) : base
}

export function createSeed(today = todayISO()): SchedulerState {
  const weekStart = startOfWeek(today)
  const lastWeek = addDays(weekStart, -7)
  const nextWeek = addDays(weekStart, 7)
  const inTwoWeeks = addDays(weekStart, 14)
  const inThreeWeeks = addDays(weekStart, 21)

  const jobs: Job[] = [
    job({
      id: "job-complete-chen",
      number: "DR-1042",
      customerName: "Priya Chen",
      phone: "(313) 555-0142",
      email: "priya.chen@email.com",
      address: "1844 Seminole St, Detroit",
      notes: "Front oak door, espresso stain, existing hardware reused.",
      lifecycle: "L5",
      quoteCents: 280000,
      deliveryDate: addDays(lastWeek, 4),
      acceptedDate: addDays(lastWeek, -10),
      sequence: ["F", "S", "S", "F"],
      startDate: lastWeek,
      color: JOB_COLORS[0],
      payments: {
        p1: { amountCents: 140000, paid: true, paidDate: addDays(lastWeek, -10) },
        p2: { amountCents: 70000, paid: true, paidDate: lastWeek },
        p3: { amountCents: 70000, paid: true, paidDate: addDays(lastWeek, 4) },
      },
    }),
    job({
      id: "job-started-owens",
      number: "DR-1048",
      customerName: "Marcus Owens",
      phone: "(248) 555-0190",
      email: "marcus.owens@email.com",
      address: "72 W Grand Blvd, Detroit",
      notes: "Double door. Customer wants a darker walnut than the sample.",
      lifecycle: "L4",
      quoteCents: 420000,
      deliveryDate: addDays(weekStart, 4),
      acceptedDate: addDays(weekStart, -12),
      sequence: ["F", "SF", "S", "F"],
      startDate: weekStart,
      color: JOB_COLORS[1],
      payments: {
        p1: { amountCents: 210000, paid: true, paidDate: addDays(weekStart, -12) },
        p2: { amountCents: 105000, paid: false, paidDate: null },
        p3: { amountCents: 105000, paid: false, paidDate: null },
      },
    }),
    job({
      id: "job-locked-nguyen",
      number: "DR-1051",
      customerName: "Linh Nguyen",
      phone: "(734) 555-0118",
      email: "linh.nguyen@email.com",
      address: "905 Forest Ave, Ann Arbor",
      notes: "Schedule already sent. Do not move this job.",
      lifecycle: "L3",
      quoteCents: 195000,
      deliveryDate: addDays(nextWeek, 4),
      acceptedDate: addDays(weekStart, -6),
      sequence: ["F", "S", "F"],
      startDate: nextWeek,
      color: JOB_COLORS[2],
      payments: {
        p1: { amountCents: 97500, paid: true, paidDate: addDays(weekStart, -6) },
        p2: { amountCents: 48750, paid: false, paidDate: null },
        p3: { amountCents: 48750, paid: false, paidDate: null },
      },
    }),
    job({
      id: "job-scheduled-patel",
      number: "DR-1054",
      customerName: "Anita Patel",
      phone: "(586) 555-0177",
      email: "anita.patel@email.com",
      address: "441 Maple Rd, Birmingham",
      notes: "Unlocked. Estimator may reshuffle around locked work.",
      lifecycle: "L2",
      quoteCents: 310000,
      deliveryDate: addDays(inTwoWeeks, 3),
      acceptedDate: addDays(weekStart, -3),
      sequence: ["F", "SF", "SF", "F"],
      startDate: addDays(nextWeek, 2),
      color: JOB_COLORS[3],
      payments: {
        p1: { amountCents: 155000, paid: true, paidDate: addDays(weekStart, -3) },
        p2: { amountCents: 77500, paid: false, paidDate: null },
        p3: { amountCents: 77500, paid: false, paidDate: null },
      },
    }),
    job({
      id: "job-quote-brooks",
      number: "DR-1058",
      customerName: "James Brooks",
      phone: "(313) 555-0164",
      email: "jbrooks@email.com",
      address: "2201 W Jefferson, Detroit",
      notes: "Commercial entry. Needs to finish before month-end inspection.",
      lifecycle: "L1",
      quoteCents: 540000,
      deliveryDate: addDays(inThreeWeeks, 2),
      acceptedDate: today,
      sequence: ["F", "SF", "S", "S", "F"],
      startDate: null,
      color: JOB_COLORS[4],
      payments: defaultPayments(540000),
    }),
    job({
      id: "job-quote-harris",
      number: "DR-1059",
      customerName: "Dana Harris",
      phone: "(947) 555-0129",
      email: "dana.harris@email.com",
      address: "18 Kercheval Ave, Grosse Pointe",
      notes: "Single door, marine-grade finish, brass kick plate after rehang.",
      lifecycle: "L1",
      quoteCents: 165000,
      deliveryDate: addDays(inTwoWeeks, 4),
      acceptedDate: addDays(today, -1),
      sequence: ["F", "S", "F"],
      startDate: null,
      color: JOB_COLORS[5],
      payments: defaultPayments(165000),
    }),
  ]

  return {
    version: 1,
    staffCount: 4,
    jobs,
    timeOff: [
      {
        id: "off-jordan-thu-fri",
        startDate: addDays(weekStart, 10),
        endDate: addDays(weekStart, 11),
        staffOut: 1,
        reason: "vacation",
        note: "Jordan PTO",
      },
    ],
  }
}
