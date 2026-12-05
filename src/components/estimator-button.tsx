"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useStore } from "@/lib/store"

export function EstimatorButton({ className }: { className?: string }) {
  const { runEstimator } = useStore()
  const [open, setOpen] = useState(false)

  function run() {
    const result = runEstimator()
    const late = result.warnings.filter((warning) => warning.kind === "cannot-meet-delivery").length
    const unplaced = result.warnings.filter((warning) => warning.kind === "unplaced").length
    toast.success(
      `Placed ${result.placed} unlocked job${result.placed === 1 ? "" : "s"} around ${result.skippedLocked} locked job${result.skippedLocked === 1 ? "" : "s"}.`,
    )
    if (late || unplaced) {
      toast.warning(
        `${late} cannot meet promised delivery${unplaced ? `, ${unplaced} could not be placed` : ""}.`,
      )
    }
    setOpen(false)
  }

  return (
    <>
      <Button className={className} onClick={() => setOpen(true)}>
        Run estimator
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reschedule unlocked jobs?</DialogTitle>
            <DialogDescription>
              L3–L5 jobs stay locked on the calendar. L1 and L2 jobs are packed around them, earliest delivery first, without exceeding daily staff. This is the basic first-pass estimator — not weekly revenue optimization yet.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={run}>Run estimator</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
