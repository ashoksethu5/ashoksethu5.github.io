"use client"

import { useMemo, useState } from "react"
import { Field } from "@/components/field"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { endOfWeek, formatMedium, startOfMonth, startOfWeek, todayISO } from "@/lib/dates"
import { formatMoney } from "@/lib/format"
import { dailyRevenue, revenueInRange } from "@/lib/revenue"
import { useStore } from "@/lib/store"
import { PAYMENT_LABELS } from "@/lib/types"
import Link from "next/link"

type RangeKey = "today" | "week" | "mtd" | "custom"

export function RevenuePage() {
  const { jobs } = useStore()
  const today = todayISO()
  const [range, setRange] = useState<RangeKey>("week")
  const [customStart, setCustomStart] = useState(startOfMonth(today))
  const [customEnd, setCustomEnd] = useState(today)

  const { start, end, label } = useMemo(() => {
    if (range === "today") return { start: today, end: today, label: "Today" }
    if (range === "week") return { start: startOfWeek(today), end: endOfWeek(today), label: "This week" }
    if (range === "mtd") return { start: startOfMonth(today), end: today, label: "Month to date" }
    return { start: customStart, end: customEnd, label: "Custom range" }
  }, [range, today, customStart, customEnd])

  const summary = revenueInRange(jobs, start, end)
  const days = dailyRevenue(jobs, start, end)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl italic">Revenue</h1>
        <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
          Income is P1/P2/P3 marked paid, dated on the paid date. Scheduled is unpaid but already due: P1 from L1, P2 from L4, P3 from L5.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {([
          ["today", "Daily"],
          ["week", "Weekly"],
          ["mtd", "Month to date"],
          ["custom", "Custom"],
        ] as const).map(([value, text]) => (
          <Button key={value} variant={range === value ? "default" : "outline"} onClick={() => setRange(value)}>
            {text}
          </Button>
        ))}
      </div>

      {range === "custom" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Start">
            <Input type="date" value={customStart} onChange={(event) => setCustomStart(event.target.value)} />
          </Field>
          <Field label="End">
            <Input type="date" value={customEnd} onChange={(event) => setCustomEnd(event.target.value)} />
          </Field>
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-5">
            <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">{label} income</p>
            <p className="mt-2 font-heading text-3xl">{formatMoney(summary.incomeCents)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">{label} scheduled</p>
            <p className="mt-2 font-heading text-3xl">{formatMoney(summary.scheduledCents)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Combined</p>
            <p className="mt-2 font-heading text-3xl">{formatMoney(summary.totalCents)}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>By day</CardTitle>
        </CardHeader>
        <CardContent>
          {days.length === 0 ? (
            <p className="text-sm text-muted-foreground">No paid or due payments fall in this range.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Income</TableHead>
                  <TableHead>Scheduled</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {days.map((day) => (
                  <TableRow key={day.date}>
                    <TableCell>{formatMedium(day.date)}</TableCell>
                    <TableCell>{formatMoney(day.incomeCents)}</TableCell>
                    <TableCell>{formatMoney(day.scheduledCents)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Payment events</CardTitle>
        </CardHeader>
        <CardContent>
          {summary.events.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nothing to show for these dates.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Job</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {summary.events.map((event) => (
                  <TableRow key={event.id}>
                    <TableCell>{formatMedium(event.date)}</TableCell>
                    <TableCell>
                      <Link href={`/jobs/${event.jobId}`} className="hover:underline">
                        {event.customerName}
                      </Link>
                      <div className="text-xs text-muted-foreground">{event.jobNumber}</div>
                    </TableCell>
                    <TableCell>{PAYMENT_LABELS[event.paymentKey]}</TableCell>
                    <TableCell className="capitalize">{event.kind}</TableCell>
                    <TableCell>{formatMoney(event.amountCents)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
