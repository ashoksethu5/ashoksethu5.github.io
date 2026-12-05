"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { EstimatorButton } from "@/components/estimator-button"
import { JobFlags } from "@/components/status-badges"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatMedium } from "@/lib/dates"
import { formatMoney } from "@/lib/format"
import { isComplete, isLocked } from "@/lib/payments"
import { jobEndDate, jobIsAtRisk } from "@/lib/scheduler"
import { useStore } from "@/lib/store"
import { formatSequence } from "@/lib/sequence"

type Filter = "all" | "unlocked" | "locked" | "complete" | "risk"

export function JobsPage() {
  const { jobs } = useStore()
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<Filter>("all")

  const rows = useMemo(() => {
    return jobs
      .filter((job) => {
        const haystack = `${job.number} ${job.customerName} ${job.address}`.toLowerCase()
        if (query && !haystack.includes(query.toLowerCase())) return false
        if (filter === "unlocked") return !isLocked(job) && !isComplete(job)
        if (filter === "locked") return isLocked(job) && !isComplete(job)
        if (filter === "complete") return isComplete(job)
        if (filter === "risk") return jobIsAtRisk(job) && !isComplete(job)
        return true
      })
      .sort((a, b) => a.deliveryDate.localeCompare(b.deliveryDate))
  }, [jobs, query, filter])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-3xl italic">Jobs</h1>
          <p className="text-sm text-muted-foreground">
            Every accepted quote through completion. L3–L5 jobs are locked for the estimator.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <EstimatorButton />
          <Button nativeButton={false} render={<Link href="/jobs/new" />}>New L1 quote</Button>
        </div>
      </div>
      <div className="flex flex-col gap-3 lg:flex-row">
        <Input
          placeholder="Search customer, job number, or address"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="lg:max-w-sm"
        />
        <div className="flex flex-wrap gap-2">
          {([
            ["all", "All"],
            ["unlocked", "Unlocked"],
            ["locked", "Locked"],
            ["complete", "Complete"],
            ["risk", "At risk"],
          ] as const).map(([value, label]) => (
            <Button key={value} variant={filter === value ? "default" : "outline"} onClick={() => setFilter(value)}>
              {label}
            </Button>
          ))}
        </div>
      </div>
      {rows.length === 0 ? (
        <div className="rounded-xl border bg-card p-8 text-sm text-muted-foreground">
          No jobs match this view. Create an L1 quote or clear the search.
        </div>
      ) : (
        <div className="rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Job</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Quote</TableHead>
                <TableHead>Sequence</TableHead>
                <TableHead>Calendar</TableHead>
                <TableHead>Delivery</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((job) => (
                <TableRow key={job.id}>
                  <TableCell>
                    <Link href={`/jobs/${job.id}`} className="font-medium hover:underline">
                      {job.customerName}
                    </Link>
                    <div className="text-xs text-muted-foreground">{job.number}</div>
                  </TableCell>
                  <TableCell>
                    <JobFlags job={job} />
                  </TableCell>
                  <TableCell>{formatMoney(job.quoteCents)}</TableCell>
                  <TableCell className="font-mono text-xs">{formatSequence(job.sequence)}</TableCell>
                  <TableCell className="text-sm">
                    {job.scheduledDays.length
                      ? `${formatMedium(job.scheduledDays[0].date)} – ${formatMedium(jobEndDate(job)!)}`
                      : "Unscheduled"}
                  </TableCell>
                  <TableCell>{formatMedium(job.deliveryDate)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
