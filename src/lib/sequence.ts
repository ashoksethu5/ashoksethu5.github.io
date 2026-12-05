import { addDays } from "./dates"
import { isWorkday } from "./holidays"
import type { DayDemand, WorkKind } from "./types"

export function parseSequence(input: string): WorkKind[] {
  return input
    .toUpperCase()
    .split(/[-,\s]+/)
    .map((token) => token.trim())
    .filter(Boolean)
    .map((token) => {
      if (token === "S") return "S"
      if (token === "F") return "F"
      if (token === "SF" || token === "FS") return "SF"
      throw new Error(`Unknown work token "${token}". Use S, F, or SF.`)
    })
}

export function formatSequence(sequence: WorkKind[]): string {
  return sequence.join("-")
}

export function demandForKind(kind: WorkKind): DayDemand {
  if (kind === "S") return { shop: 1, field: 0 }
  if (kind === "F") return { shop: 0, field: 1 }
  return { shop: 1, field: 1 }
}

export function addDemands(a: DayDemand, b: DayDemand): DayDemand {
  return { shop: a.shop + b.shop, field: a.field + b.field }
}

export function emptyDemand(): DayDemand {
  return { shop: 0, field: 0 }
}

export function staffNeeded(demand: DayDemand): number {
  return demand.shop + demand.field
}

export function nextWorkday(fromISO: string, inclusive = true): string {
  let cursor = inclusive ? fromISO : addDays(fromISO, 1)
  for (let i = 0; i < 400; i += 1) {
    if (isWorkday(cursor)) return cursor
    cursor = addDays(cursor, 1)
  }
  throw new Error(`No workday found after ${fromISO}`)
}

export function workdaysFrom(startISO: string, count: number): string[] {
  if (count <= 0) return []
  const days: string[] = []
  let cursor = nextWorkday(startISO, true)
  while (days.length < count) {
    days.push(cursor)
    cursor = nextWorkday(cursor, false)
  }
  return days
}

export function lastWorkdayOnOrBefore(iso: string): string {
  let cursor = iso
  for (let i = 0; i < 400; i += 1) {
    if (isWorkday(cursor)) return cursor
    cursor = addDays(cursor, -1)
  }
  throw new Error(`No workday found before ${iso}`)
}
