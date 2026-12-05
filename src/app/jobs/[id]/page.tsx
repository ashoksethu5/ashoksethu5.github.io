"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { JobForm } from "@/components/job-form"
import { Button } from "@/components/ui/button"
import { useStore } from "@/lib/store"

export default function Page() {
  const params = useParams<{ id: string }>()
  const { jobs } = useStore()
  const job = jobs.find((item) => item.id === params.id)

  if (!job) {
    return (
      <div className="rounded-xl border bg-card p-8">
        <h1 className="font-heading text-2xl italic">Job not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          It may have been deleted, or this browser does not have that record yet.
        </p>
        <Button nativeButton={false} className="mt-4" render={<Link href="/jobs" />}>
          Back to jobs
        </Button>
      </div>
    )
  }

  return <JobForm job={job} />
}
