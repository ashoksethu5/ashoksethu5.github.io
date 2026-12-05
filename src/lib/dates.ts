const TIME_ZONE = "America/Detroit"

export function todayISO(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now)
}

export function parseISO(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number)
  return new Date(Date.UTC(year, month - 1, day, 12, 0, 0))
}

export function toISO(date: Date): string {
  return date.toISOString().slice(0, 10)
}

export function addDays(iso: string, days: number): string {
  const date = parseISO(iso)
  date.setUTCDate(date.getUTCDate() + days)
  return toISO(date)
}

export function weekday(iso: string): number {
  return parseISO(iso).getUTCDay()
}

export function isWeekend(iso: string): boolean {
  const day = weekday(iso)
  return day === 0 || day === 6
}

export function compareISO(a: string, b: string): number {
  return a.localeCompare(b)
}

export function minISO(a: string, b: string): string {
  return compareISO(a, b) <= 0 ? a : b
}

export function maxISO(a: string, b: string): string {
  return compareISO(a, b) >= 0 ? a : b
}

export function isOnOrBefore(a: string, b: string): boolean {
  return compareISO(a, b) <= 0
}

export function isOnOrAfter(a: string, b: string): boolean {
  return compareISO(a, b) >= 0
}

export function inRange(iso: string, start: string, end: string): boolean {
  return isOnOrAfter(iso, start) && isOnOrBefore(iso, end)
}

export function eachDay(start: string, end: string): string[] {
  if (compareISO(start, end) > 0) return []
  const days: string[] = []
  let cursor = start
  while (isOnOrBefore(cursor, end)) {
    days.push(cursor)
    cursor = addDays(cursor, 1)
  }
  return days
}

export function startOfWeek(iso: string): string {
  const day = weekday(iso)
  const offset = day === 0 ? 6 : day - 1
  return addDays(iso, -offset)
}

export function endOfWeek(iso: string): string {
  return addDays(startOfWeek(iso), 6)
}

export function startOfMonth(iso: string): string {
  return `${iso.slice(0, 7)}-01`
}

export function endOfMonth(iso: string): string {
  const date = parseISO(`${iso.slice(0, 7)}-01`)
  date.setUTCMonth(date.getUTCMonth() + 1)
  date.setUTCDate(0)
  return toISO(date)
}

export function addMonths(iso: string, months: number): string {
  const date = parseISO(iso)
  const day = date.getUTCDate()
  date.setUTCDate(1)
  date.setUTCMonth(date.getUTCMonth() + months)
  const last = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0, 12))
  date.setUTCDate(Math.min(day, last.getUTCDate()))
  return toISO(date)
}

export function formatLong(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(parseISO(iso))
}

export function formatMedium(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(parseISO(iso))
}

export function formatShort(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(parseISO(iso))
}

export function formatWeekday(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    timeZone: "UTC",
  }).format(parseISO(iso))
}

export function monthTitle(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(parseISO(iso))
}

export function nthWeekdayOfMonth(
  year: number,
  month: number,
  weekdayNumber: number,
  n: number,
): string {
  let iso = toISO(new Date(Date.UTC(year, month - 1, 1, 12)))
  let count = 0
  while (iso.startsWith(`${year}-${String(month).padStart(2, "0")}`)) {
    if (weekday(iso) === weekdayNumber) {
      count += 1
      if (count === n) return iso
    }
    iso = addDays(iso, 1)
  }
  throw new Error(`Could not find weekday ${weekdayNumber} occurrence ${n} in ${year}-${month}`)
}

export function lastWeekdayOfMonth(
  year: number,
  month: number,
  weekdayNumber: number,
): string {
  const last = endOfMonth(`${year}-${String(month).padStart(2, "0")}-01`)
  let iso = last
  while (iso.startsWith(`${year}-${String(month).padStart(2, "0")}`)) {
    if (weekday(iso) === weekdayNumber) return iso
    iso = addDays(iso, -1)
  }
  throw new Error(`Could not find last weekday ${weekdayNumber} in ${year}-${month}`)
}
