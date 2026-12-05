"use client"

import Link from "next/link"
import { addDays, addMonths, eachDay, endOfMonth, endOfWeek, formatShort, formatWeekday, monthTitle, startOfMonth, startOfWeek, todayISO } from "@/lib/dates"
import { occupancyMap, jobsOnDate, utilization } from "@/lib/scheduler"
import { useStore } from "@/lib/store"
import { JobFlags, WorkBadge } from "@/components/status-badges"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useMemo, useState } from "react"

export function CalendarView({ mode = "week" }: { mode?: "week" | "month" }) {
  const { jobs, staffCount, timeOff } = useStore()
  const [anchor, setAnchor] = useState(todayISO())
  const [view, setView] = useState<"week" | "month">(mode)
  const today = todayISO()

  const range = useMemo(() => {
    if (view === "week") {
      const start = startOfWeek(anchor)
      return { start, end: endOfWeek(anchor), days: eachDay(start, endOfWeek(anchor)) }
    }
    const monthStart = startOfMonth(anchor)
    const start = startOfWeek(monthStart)
    const end = endOfWeek(endOfMonth(anchor))
    return { start, end, days: eachDay(start, end) }
  }, [anchor, view])

  const occupancy = occupancyMap(jobs, staffCount, timeOff, range.start, range.end)
  const stats = utilization([...occupancy.values()])

  function shift(direction: number) {
    setAnchor((current) => (view === "week" ? addDays(current, direction * 7) : addMonths(current, direction)))
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-2xl italic">
            {view === "week" ? `${formatShort(range.start)} – ${formatShort(range.end)}` : monthTitle(anchor)}
          </h2>
          <p className="text-sm text-muted-foreground">
            {staffCount} staff · {stats.pct}% utilized this {view} · {stats.used}/{stats.available} staff-days
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant={view === "week" ? "default" : "outline"} onClick={() => setView("week")}>
            Week
          </Button>
          <Button variant={view === "month" ? "default" : "outline"} onClick={() => setView("month")}>
            Month
          </Button>
          <Button variant="outline" size="icon" onClick={() => shift(-1)}>
            <ChevronLeft />
          </Button>
          <Button variant="outline" onClick={() => setAnchor(todayISO())}>
            Today
          </Button>
          <Button variant="outline" size="icon" onClick={() => shift(1)}>
            <ChevronRight />
          </Button>
        </div>
      </div>

      {view === "month" ? (
        <div className="grid grid-cols-7 gap-2">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((label) => (
            <div key={label} className="px-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {label}
            </div>
          ))}
          {range.days.map((date) => {
            const day = occupancy.get(date)
            const dayJobs = jobsOnDate(jobs, date)
            const muted = day?.weekend || Boolean(day?.holiday)
            return (
              <div
                key={date}
                className={cn(
                  "min-h-28 rounded-xl border bg-card p-2",
                  date === today && "ring-2 ring-primary",
                  muted && "bg-muted/50",
                  day?.overstaffed && "border-red-300",
                )}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium">{date.slice(8)}</span>
                  {day?.holiday ? <span className="text-[10px] text-amber">{day.holiday}</span> : null}
                </div>
                {day && !muted ? (
                  <p className="mt-1 text-[10px] text-muted-foreground">
                    {day.used}/{day.available} staff
                  </p>
                ) : null}
                <div className="mt-1 space-y-1">
                  {dayJobs.map((job) => (
                    <Link
                      key={`${job.id}-${date}`}
                      href={`/jobs/${job.id}`}
                      className="block truncate rounded px-1 py-0.5 text-[11px] text-white"
                      style={{ background: job.color }}
                    >
                      {job.customerName} · {job.kind}
                    </Link>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="grid gap-3 lg:grid-cols-5">
          {range.days
            .filter((date) => {
              const day = occupancy.get(date)
              return day && !day.weekend
            })
            .map((date) => {
              const day = occupancy.get(date)!
              const dayJobs = jobsOnDate(jobs, date)
              return (
                <Card key={date} className={cn(date === today && "ring-2 ring-primary", day.overstaffed && "ring-2 ring-red-400")}>
                  <CardContent className="pt-4">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">{formatWeekday(date)}</p>
                    <p className="font-heading text-xl">{formatShort(date)}</p>
                    {day.holiday ? (
                      <p className="mt-2 text-sm text-amber">{day.holiday} · no production</p>
                    ) : (
                      <p className="mt-2 text-sm text-muted-foreground">
                        {day.used} of {day.available} staff · {day.shop} shop / {day.field} field
                      </p>
                    )}
                    <div className="mt-3 space-y-2">
                      {dayJobs.length === 0 && !day.holiday ? (
                        <p className="text-sm text-muted-foreground">No jobs booked.</p>
                      ) : null}
                      {dayJobs.map((job) => (
                        <Link
                          key={job.id}
                          href={`/jobs/${job.id}`}
                          className="block rounded-lg border p-2 hover:bg-muted/60"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-medium">{job.customerName}</p>
                              <p className="text-xs text-muted-foreground">{job.number}</p>
                            </div>
                            <WorkBadge kind={job.kind} />
                          </div>
                          <div className="mt-2">
                            <JobFlags job={job} />
                          </div>
                        </Link>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
        </div>
      )}
      {view === "week" ? (
        <p className="text-xs text-muted-foreground">
          Saturdays and Sundays are hidden because production only runs on workdays. Holidays still appear so they can be blocked.
        </p>
      ) : (
        <p className="text-xs text-muted-foreground">
          Weekends are muted. Observed US public holidays are blocked and labeled on the calendar.
        </p>
      )}
    </div>
  )
}
