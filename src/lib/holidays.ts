import {
  addDays,
  isWeekend,
  lastWeekdayOfMonth,
  nthWeekdayOfMonth,
  toISO,
  weekday,
} from "./dates"

export type Holiday = {
  date: string
  name: string
}

function observed(iso: string): string {
  const day = weekday(iso)
  if (day === 6) return addDays(iso, -1)
  if (day === 0) return addDays(iso, 1)
  return iso
}

function fixed(year: number, month: number, day: number): string {
  return toISO(new Date(Date.UTC(year, month - 1, day, 12)))
}

export function usFederalHolidays(year: number): Holiday[] {
  const raw: Holiday[] = [
    { date: observed(fixed(year, 1, 1)), name: "New Year's Day" },
    { date: nthWeekdayOfMonth(year, 1, 1, 3), name: "Martin Luther King Jr. Day" },
    { date: nthWeekdayOfMonth(year, 2, 1, 3), name: "Presidents' Day" },
    { date: lastWeekdayOfMonth(year, 5, 1), name: "Memorial Day" },
    { date: observed(fixed(year, 6, 19)), name: "Juneteenth" },
    { date: observed(fixed(year, 7, 4)), name: "Independence Day" },
    { date: nthWeekdayOfMonth(year, 9, 1, 1), name: "Labor Day" },
    { date: nthWeekdayOfMonth(year, 10, 1, 2), name: "Columbus Day" },
    { date: observed(fixed(year, 11, 11)), name: "Veterans Day" },
    { date: nthWeekdayOfMonth(year, 11, 4, 4), name: "Thanksgiving" },
    { date: observed(fixed(year, 12, 25)), name: "Christmas Day" },
  ]

  const unique = new Map<string, Holiday>()
  for (const holiday of raw) unique.set(holiday.date, holiday)
  return [...unique.values()].sort((a, b) => a.date.localeCompare(b.date))
}

const holidayCache = new Map<string, string>()
const loadedYears = new Set<number>()

function ensureYear(year: number) {
  if (loadedYears.has(year)) return
  loadedYears.add(year)
  for (const holiday of usFederalHolidays(year)) {
    holidayCache.set(holiday.date, holiday.name)
  }
}

export function holidayName(iso: string): string | null {
  const year = Number(iso.slice(0, 4))
  ensureYear(year - 1)
  ensureYear(year)
  ensureYear(year + 1)
  return holidayCache.get(iso) ?? null
}

export function isHoliday(iso: string): boolean {
  return holidayName(iso) !== null
}

export function isWorkday(iso: string): boolean {
  return !isWeekend(iso) && !isHoliday(iso)
}
