"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useStore } from "@/lib/store"
import { toast } from "sonner"

export function NotesPage() {
  const { resetDemo } = useStore()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl italic">Requirements notes</h1>
        <p className="mt-1 max-w-3xl text-muted-foreground">
          First-pass reading of the job flow, what shipped in this MVP, and the questions worth taking back to your manager before we layer on optimization.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>What this first slice does</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm leading-6">
          <p>L1–L5 lifecycle, with L3–L5 locked for the estimator and L5 + all three payments paid marked Complete and frozen.</p>
          <p>Quote Q, promised delivery D, and P1/P2/P3 that must sum to Q. Paid amounts cannot be edited. Paid date cannot be in the future.</p>
          <p>Shop / field sequences such as F-SF-SF-F-F, expanded across workdays only. Weekends and observed US federal holidays are blocked.</p>
          <p>Staff headcount plus bulk vacation/sick ranges. Each SF day consumes one shop person and one field person.</p>
          <p>A basic estimator: earliest delivery first, pack as early as possible, never move locked jobs, never exceed that day’s available staff. Weekly revenue maximization is explicitly later.</p>
          <p>Scheduled vs income for today, this week, month-to-date, and a custom range.</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>How I interpreted the flow</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-6">
          <p>
            Lifecycle is operational status, updated by hand. The parentheticals about P1/P2/P3 are the usual moment those deposits happen, not an automatic paid flag. That is why a job can sit in L4 with P2 still unpaid.
          </p>
          <p>
            Scheduled revenue is unpaid money that is already due: P1 once the job is L1 or later, P2 from L4, P3 from L5. Income is the same payments after they are marked paid. I dated scheduled P1 on quote-accepted, P2 on the first workday, and P3 on the last workday or promised D.
          </p>
          <p>
            Default split is 50 / 25 / 25, with leftover cents on P3. Changing Q redistributes only unpaid buckets.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Questions before the next pass</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="list-decimal space-y-3 pl-5 text-sm leading-6">
            <li>Is the default deposit split 50/25/25, or do you usually take something else (for example 50/50 with no P3 until extras)?</li>
            <li>Should Scheduled P1 still count after the job leaves L1, or only while it sits exactly in L1/L4/L5 as written?</li>
            <li>Which date should a scheduled payment land on for daily/weekly totals — quote date, start date, promised D, or the day you expect to collect?</li>
            <li>Do you want Columbus Day and other federal holidays blocked, or only the days the Detroit crew actually takes off?</li>
            <li>Can a day ever need two shop or two field people on the same job, or is S / F / SF the full vocabulary?</li>
            <li>Should time off be a headcount, or named people once you have a stable crew list?</li>
            <li>Can a job skip L2 or L3, or must it walk the states in order?</li>
            <li>When the estimator cannot meet D, should it still place the job late (current behavior) or leave it unscheduled?</li>
            <li>For refinishpro.com/jobscheduler, we will need the same kind of domain credentials you used for the medspa site. This preview runs locally until then. Data currently lives in the browser, not a shared database.</li>
          </ol>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Demo data</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p>
            The app ships with a Detroit-flavored sample week so the calendar is not empty. Resetting restores that sample and clears your local edits on this browser.
          </p>
          <Button
            variant="outline"
            onClick={() => {
              resetDemo()
              toast.success("Demo jobs restored.")
            }}
          >
            Reset demo data
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
