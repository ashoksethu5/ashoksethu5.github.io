import { addDays, eachDay, inRange, isWeekend, todayISO } from "./dates"
import { holidayName, isWorkday } from "./holidays"
import { isLocked } from "./payments"
import {
  addDemands,
  demandForKind,
  emptyDemand,
  lastWorkdayOnOrBefore,
  nextWorkday,
  staffNeeded,
  workdaysFrom,
} from "./sequence"
import type {
  DayDemand,
  DayOccupancy,
  EstimateResult,
  EstimateWarning,
  Job,
  ScheduledDay,
  TimeOff,
  WorkKind,
} from "./types"

export function staffOutOn(date: string, timeOff: TimeOff[]): number {
  return timeOff.reduce((sum, entry) => {
    if (inRange(date, entry.startDate, entry.endDate)) return sum + entry.staffOut
    return sum
  }, 0)
}

export function availableStaff(date: string, staffCount: number, timeOff: TimeOff[]): number {
  if (!isWorkday(date)) return 0
  return Math.max(0, staffCount - staffOutOn(date, timeOff))
}

export function expandSchedule(sequence: WorkKind[], startDate: string): ScheduledDay[] {
  if (sequence.length === 0) return []
  const days = workdaysFrom(startDate, sequence.length)
  return days.map((date, index) => ({ date, kind: sequence[index] }))
}

export function jobEndDate(job: Pick<Job, "scheduledDays">): string | null {
  if (job.scheduledDays.length === 0) return null
  return job.scheduledDays[job.scheduledDays.length - 1].date
}

export function jobStartDate(job: Pick<Job, "scheduledDays" | "startDate">): string | null {
  if (job.scheduledDays.length > 0) return job.scheduledDays[0].date
  return job.startDate
}

export function applyStartDate(job: Job, startDate: string | null): Job {
  if (!startDate) {
    return { ...job, startDate: null, scheduledDays: [] }
  }
  const scheduledDays = expandSchedule(job.sequence, startDate)
  return {
    ...job,
    startDate: scheduledDays[0]?.date ?? startDate,
    scheduledDays,
  }
}

export function occupancyMap(
  jobs: Job[],
  staffCount: number,
  timeOff: TimeOff[],
  start: string,
  end: string,
): Map<string, DayOccupancy> {
  const map = new Map<string, DayOccupancy>()
  for (const date of eachDay(start, end)) {
    const holiday = holidayName(date)
    const weekend = isWeekend(date)
    const workday = isWorkday(date)
    const available = availableStaff(date, staffCount, timeOff)
    map.set(date, {
      date,
      shop: 0,
      field: 0,
      available,
      used: 0,
      remaining: available,
      overstaffed: false,
      holiday,
      weekend,
      workday,
    })
  }

  for (const job of jobs) {
    for (const day of job.scheduledDays) {
      const current = map.get(day.date)
      if (!current) continue
      const demand = demandForKind(day.kind)
      const shop = current.shop + demand.shop
      const field = current.field + demand.field
      const used = shop + field
      map.set(day.date, {
        ...current,
        shop,
        field,
        used,
        remaining: current.available - used,
        overstaffed: used > current.available,
      })
    }
  }

  return map
}

export function demandOnDate(jobs: Job[], date: string): DayDemand {
  return jobs.reduce((demand, job) => {
    const day = job.scheduledDays.find((entry) => entry.date === date)
    if (!day) return demand
    return addDemands(demand, demandForKind(day.kind))
  }, emptyDemand())
}

function canFit(
  sequence: WorkKind[],
  startDate: string,
  occupancy: Map<string, { shop: number; field: number; available: number }>,
  staffCount: number,
  timeOff: TimeOff[],
): boolean {
  const days = workdaysFrom(startDate, sequence.length)
  for (let i = 0; i < days.length; i += 1) {
    const date = days[i]
    const extra = demandForKind(sequence[i])
    const existing = occupancy.get(date) ?? {
      shop: 0,
      field: 0,
      available: availableStaff(date, staffCount, timeOff),
    }
    if (existing.shop + extra.shop + existing.field + extra.field > existing.available) {
      return false
    }
  }
  return true
}

function placeInto(
  sequence: WorkKind[],
  startDate: string,
  occupancy: Map<string, { shop: number; field: number; available: number }>,
  staffCount: number,
  timeOff: TimeOff[],
): ScheduledDay[] {
  const scheduledDays = expandSchedule(sequence, startDate)
  for (const day of scheduledDays) {
    const extra = demandForKind(day.kind)
    const existing = occupancy.get(day.date) ?? {
      shop: 0,
      field: 0,
      available: availableStaff(day.date, staffCount, timeOff),
    }
    occupancy.set(day.date, {
      shop: existing.shop + extra.shop,
      field: existing.field + extra.field,
      available: existing.available,
    })
  }
  return scheduledDays
}

function searchStarts(from: string, until: string): string[] {
  const starts: string[] = []
  let cursor = nextWorkday(from, true)
  while (cursor <= until) {
    starts.push(cursor)
    cursor = nextWorkday(cursor, false)
  }
  return starts
}

export function estimateSchedule(options: {
  jobs: Job[]
  staffCount: number
  timeOff: TimeOff[]
  asOf?: string
  horizonDays?: number
}): EstimateResult {
  const asOf = options.asOf ?? todayISO()
  const horizonDays = options.horizonDays ?? 180
  const horizonEnd = addDays(asOf, horizonDays)
  const occupancy = new Map<string, { shop: number; field: number; available: number }>()
  const warnings: EstimateWarning[] = []
  let skippedLocked = 0

  const nextJobs = options.jobs.map((job) => ({ ...job, scheduledDays: [...job.scheduledDays] }))

  for (const job of nextJobs) {
    if (!isLocked(job) || job.scheduledDays.length === 0) continue
    skippedLocked += 1
    for (const day of job.scheduledDays) {
      const extra = demandForKind(day.kind)
      const existing = occupancy.get(day.date) ?? {
        shop: 0,
        field: 0,
        available: availableStaff(day.date, options.staffCount, options.timeOff),
      }
      occupancy.set(day.date, {
        shop: existing.shop + extra.shop,
        field: existing.field + extra.field,
        available: existing.available,
      })
    }
  }

  const unlocked = nextJobs
    .filter((job) => !isLocked(job))
    .sort((a, b) => {
      const byDelivery = a.deliveryDate.localeCompare(b.deliveryDate)
      if (byDelivery !== 0) return byDelivery
      if (b.quoteCents !== a.quoteCents) return b.quoteCents - a.quoteCents
      return a.number.localeCompare(b.number)
    })

  let placed = 0
  for (const job of unlocked) {
    if (job.sequence.length === 0) {
      job.startDate = null
      job.scheduledDays = []
      warnings.push({
        jobId: job.id,
        jobNumber: job.number,
        customerName: job.customerName,
        kind: "unplaced",
        message: "No shop/field sequence, so this job was left unscheduled.",
      })
      continue
    }

    const latestStart = lastWorkdayOnOrBefore(job.deliveryDate)
    const dueStarts = searchStarts(asOf, latestStart)
    let chosen: ScheduledDay[] | null = null
    for (const start of dueStarts) {
      const end = workdaysFrom(start, job.sequence.length).at(-1)
      if (!end || end > job.deliveryDate) continue
      if (canFit(job.sequence, start, occupancy, options.staffCount, options.timeOff)) {
        chosen = placeInto(job.sequence, start, occupancy, options.staffCount, options.timeOff)
        break
      }
    }

    if (!chosen) {
      const fallbackStarts = searchStarts(asOf, horizonEnd)
      for (const start of fallbackStarts) {
        if (canFit(job.sequence, start, occupancy, options.staffCount, options.timeOff)) {
          chosen = placeInto(job.sequence, start, occupancy, options.staffCount, options.timeOff)
          break
        }
      }
    }

    if (!chosen) {
      job.startDate = null
      job.scheduledDays = []
      warnings.push({
        jobId: job.id,
        jobNumber: job.number,
        customerName: job.customerName,
        kind: "unplaced",
        message: "Not enough staff capacity to place this job in the planning window.",
      })
      continue
    }

    job.startDate = chosen[0].date
    job.scheduledDays = chosen
    placed += 1
    const end = chosen[chosen.length - 1].date
    if (end > job.deliveryDate) {
      warnings.push({
        jobId: job.id,
        jobNumber: job.number,
        customerName: job.customerName,
        kind: "cannot-meet-delivery",
        message: `Placed ${chosen[0].date}–${end}, which is after promised delivery ${job.deliveryDate}.`,
      })
    }
  }

  return { jobs: nextJobs, warnings, placed, skippedLocked }
}

export function jobIsAtRisk(job: Job): boolean {
  const end = jobEndDate(job)
  if (!end) return job.lifecycle !== "L5"
  return end > job.deliveryDate
}

export function utilization(occupancy: DayOccupancy[]): { used: number; available: number; pct: number } {
  const workdays = occupancy.filter((day) => day.workday)
  const used = workdays.reduce((sum, day) => sum + day.used, 0)
  const available = workdays.reduce((sum, day) => sum + day.available, 0)
  return { used, available, pct: available === 0 ? 0 : Math.round((used / available) * 100) }
}

export function jobsOnDate(jobs: Job[], date: string): Array<Job & { kind: WorkKind }> {
  return jobs.flatMap((job) => {
    const day = job.scheduledDays.find((entry) => entry.date === date)
    return day ? [{ ...job, kind: day.kind }] : []
  })
}

export function staffNeededForKind(kind: WorkKind): number {
  return staffNeeded(demandForKind(kind))
}
