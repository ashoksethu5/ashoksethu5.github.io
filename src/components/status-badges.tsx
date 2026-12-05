import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { isComplete, isLocked } from "@/lib/payments"
import { jobIsAtRisk } from "@/lib/scheduler"
import type { Job, Lifecycle, WorkKind } from "@/lib/types"
import { LIFECYCLE_SHORT } from "@/lib/types"

const LIFECYCLE_CLASS: Record<Lifecycle, string> = {
  L1: "border-transparent bg-[#efe6dc] text-[#6b3f1d]",
  L2: "border-transparent bg-[#f3e0c7] text-[#8a4b05]",
  L3: "border-transparent bg-[#d9eef1] text-[#1f6f78]",
  L4: "border-transparent bg-[#560e10] text-white",
  L5: "border-transparent bg-[#e8e4df] text-[#4b433d]",
}

export function LifecycleBadge({ lifecycle }: { lifecycle: Lifecycle }) {
  return <Badge className={LIFECYCLE_CLASS[lifecycle]}>{LIFECYCLE_SHORT[lifecycle]}</Badge>
}

export function WorkBadge({ kind }: { kind: WorkKind }) {
  const label = kind === "S" ? "Shop" : kind === "F" ? "Field" : "Shop + Field"
  return (
    <Badge
      className={cn(
        "rounded-md border-transparent font-semibold tracking-wide",
        kind === "S" && "bg-[#560e10] text-white",
        kind === "F" && "bg-[#1f6f78] text-white",
        kind === "SF" && "bg-[#b45f06] text-white",
      )}
    >
      {kind} · {label}
    </Badge>
  )
}

export function JobFlags({ job }: { job: Job }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      <LifecycleBadge lifecycle={job.lifecycle} />
      {isComplete(job) ? (
        <Badge className="border-transparent bg-emerald-100 text-emerald-900">Complete</Badge>
      ) : isLocked(job) ? (
        <Badge className="border-transparent bg-zinc-800 text-white">Locked</Badge>
      ) : (
        <Badge variant="outline">Unlocked</Badge>
      )}
      {jobIsAtRisk(job) && !isComplete(job) ? (
        <Badge className="border-transparent bg-red-100 text-red-800">At risk</Badge>
      ) : null}
    </div>
  )
}
