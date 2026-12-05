"use client"

import { CalendarView } from "@/components/calendar-view"
import { EstimatorButton } from "@/components/estimator-button"

export default function Page() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-3xl italic">Calendar</h1>
          <p className="text-sm text-muted-foreground">
            Locked jobs stay put. Unlocked L1/L2 jobs can be reshuffled with the estimator or edited by hand.
          </p>
        </div>
        <EstimatorButton />
      </div>
      <CalendarView mode="week" />
    </div>
  )
}
