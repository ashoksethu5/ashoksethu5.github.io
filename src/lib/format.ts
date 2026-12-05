export function dollarsToCents(value: string | number): number {
  if (typeof value === "number") return Math.round(value * 100)
  const cleaned = value.replace(/[^0-9.]/g, "")
  if (!cleaned) return 0
  return Math.round(Number(cleaned) * 100)
}

export function centsToInput(cents: number): string {
  return (cents / 100).toFixed(2)
}

export function formatMoney(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100)
}

export function formatPercent(value: number): string {
  return `${value}%`
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}
