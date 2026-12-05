"use client"

import Link from "next/link"
import { EstimatorButton } from "@/components/estimator-button"
import { CalendarView } from "@/components/calendar-view"
import { JobFlags } from "@/components/status-badges"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatLong, startOfMonth, startOfWeek, todayISO } from "@/lib/dates"
import { formatMoney } from "@/lib/format"
import { isComplete, isLocked } from "@/lib/payments"
import { outstandingScheduled, revenueInRange } from "@/lib/revenue"
import { jobEndDate, jobIsAtRisk, jobsOnDate } from "@/lib/scheduler"
import { useStore } from "@/lib/store"

export function DashboardPage() {
  const { jobs, staffCount } = useStore()
  const today = todayISO()
  const weekStart = startOfWeek(today)
  const monthStart = startOfMonth(today)
  const todayRevenue = revenueInRange(jobs, today, today)
  const weekRevenue = revenueInRange(jobs, weekStart, today)
  const monthRevenue = revenueInRange(jobs, monthStart, today)
  const todayJobs = jobsOnDate(jobs, today)
  const unscheduled = jobs.filter((job) => !isLocked(job) && job.scheduledDays.length === 0 && !isComplete(job))
  const atRisk = jobs.filter((job) => jobIsAtRisk(job) && !isComplete(job))
  const unlocked = jobs.filter((job) => !isLocked(job) && !isComplete(job))

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">RefinishPro · Detroit</p>
          <h1 className="font-heading text-4xl italic">Don’t replace. Schedule it.</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Quote-accepted jobs, shop and field capacity, deposits, and delivery dates in one board. {formatLong(today)} · {staffCount} craftsmen on the roster.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button nativeButton={false} variant="outline" render={<Link href="/jobs/new" />}>
            New L1 quote
          </Button>
          <EstimatorButton />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Kpi title="Today’s income" value={formatMoney(todayRevenue.incomeCents)} hint={`${formatMoney(todayRevenue.scheduledCents)} still scheduled`} />
        <Kpi title="Week-to-date income" value={formatMoney(weekRevenue.incomeCents)} hint={`${formatMoney(weekRevenue.scheduledCents)} scheduled this week`} />
        <Kpi title="Month-to-date income" value={formatMoney(monthRevenue.incomeCents)} hint={`${formatMoney(monthRevenue.scheduledCents)} scheduled MTD`} />
        <Kpi title="Outstanding scheduled" value={formatMoney(outstandingScheduled(jobs))} hint={`${unlocked.length} unlocked jobs the estimator can move`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Today on the floor</CardTitle>
          </CardHeader>
          <CardContent>
            {todayJobs.length === 0 ? (
              <p className="text-sm text-muted-foreground">No shop or field work is booked today. Check the calendar or run the estimator.</p>
            ) : (
              <div className="space-y-3">
                {todayJobs.map((job) => (
                  <Link key={job.id} href={`/jobs/${job.id}`} className="flex flex-col gap-2 rounded-lg border p-3 hover:bg-muted/50 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-medium">{job.customerName}</p>
                      <p className="text-sm text-muted-foreground">
                        {job.number} · promised {formatLong(job.deliveryDate)}
                      </p>
                    </div>
                    <JobFlags job={job} />
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Needs a date</CardTitle>
            </CardHeader>
            <CardContent>
              {unscheduled.length === 0 ? (
                <p className="text-sm text-muted-foreground">Every unlocked job has a place on the calendar.</p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {unscheduled.map((job) => (
                    <li key={job.id}>
                      <Link href={`/jobs/${job.id}`} className="font-medium hover:underline">
                        {job.customerName}
                      </Link>
                      <span className="text-muted-foreground"> · due {formatLong(job.deliveryDate)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>At risk of missing D</CardTitle>
            </CardHeader>
            <CardContent>
              {atRisk.length === 0 ? (
                <p className="text-sm text-muted-foreground">No scheduled jobs currently finish after the promised date.</p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {atRisk.map((job) => (
                    <li key={job.id}>
                      <Link href={`/jobs/${job.id}`} className="font-medium hover:underline">
                        {job.customerName}
                      </Link>
                      <span className="text-muted-foreground">
                        {" "}
                        · ends {jobEndDate(job) ? formatLong(jobEndDate(job)!) : "unscheduled"} / due {formatLong(job.deliveryDate)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <CalendarView />
    </div>
  )
}

function Kpi({ title, value, hint }: { title: string; value: string; hint: string }) {
  return (
    <Card>
      <CardContent className="pt-5">
        <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">{title}</p>
        <p className="mt-2 font-heading text-3xl">{value}</p>
        <p className="mt-1 text-sm text-muted-foreground">{hint}</p>
      </CardContent>
    </Card>
  )
}
