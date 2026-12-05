"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useMemo, useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Field, controlClass } from "@/components/field"
import { SequenceEditor } from "@/components/sequence-editor"
import { JobFlags, WorkBadge } from "@/components/status-badges"
import { formatLong } from "@/lib/dates"
import { centsToInput, dollarsToCents, formatMoney } from "@/lib/format"
import {
  canEditJob,
  canEditPaymentAmount,
  isComplete,
  paidDateError,
  splitError,
} from "@/lib/payments"
import { applyStartDate, occupancyMap } from "@/lib/scheduler"
import { useStore } from "@/lib/store"
import { todayISO } from "@/lib/dates"
import type { Job, Lifecycle, PaymentKey, WorkKind } from "@/lib/types"
import { LIFECYCLE_LABELS, LIFECYCLES, PAYMENT_LABELS } from "@/lib/types"

const emptyJob = (): Job => ({
  id: "",
  number: "New",
  customerName: "",
  phone: "",
  email: "",
  address: "",
  notes: "",
  lifecycle: "L1",
  quoteCents: 0,
  deliveryDate: todayISO(),
  acceptedDate: todayISO(),
  sequence: ["F", "S", "F"],
  payments: {
    p1: { amountCents: 0, paid: false, paidDate: null },
    p2: { amountCents: 0, paid: false, paidDate: null },
    p3: { amountCents: 0, paid: false, paidDate: null },
  },
  startDate: null,
  scheduledDays: [],
  color: "#560E10",
  createdAt: todayISO(),
  updatedAt: todayISO(),
})

export function JobForm({ job }: { job?: Job }) {
  const router = useRouter()
  const store = useStore()
  const isNew = !job
  const [draft, setDraft] = useState<Job>(() => {
    if (job) return job
    const created = emptyJob()
    return applyStartDate({ ...created, quoteCents: 240000, payments: {
      p1: { amountCents: 120000, paid: false, paidDate: null },
      p2: { amountCents: 60000, paid: false, paidDate: null },
      p3: { amountCents: 60000, paid: false, paidDate: null },
    } }, null)
  })
  const frozen = !isNew && isComplete(draft)
  const editable = isNew || canEditJob(draft)

  const occupancy = useMemo(() => {
    const days = draft.scheduledDays
    if (days.length === 0) return []
    const start = days[0].date
    const end = days[days.length - 1].date
    const others = store.jobs.filter((item) => item.id !== draft.id)
    return [...occupancyMap([draft, ...others], store.staffCount, store.timeOff, start, end).values()]
  }, [draft, store.jobs, store.staffCount, store.timeOff])

  const overstaffedDays = occupancy.filter((day) => day.overstaffed)
  const paymentError = splitError(draft.quoteCents, draft.payments)

  function set<K extends keyof Job>(key: K, value: Job[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  function setSequence(sequence: WorkKind[]) {
    setDraft((current) => applyStartDate({ ...current, sequence }, current.startDate))
  }

  function setStart(startDate: string) {
    setDraft((current) => applyStartDate(current, startDate || null))
  }

  function setQuote(value: string) {
    const quoteCents = dollarsToCents(value)
    setDraft((current) => store.updateQuote(current, quoteCents))
  }

  function setPaymentAmount(key: PaymentKey, value: string) {
    setDraft((current) => store.updatePaymentAmount(current, key, dollarsToCents(value)))
  }

  function setPaid(key: PaymentKey, paid: boolean) {
    setDraft((current) => ({
      ...current,
      payments: {
        ...current.payments,
        [key]: paid
          ? {
              ...current.payments[key],
              paid: true,
              paidDate: current.payments[key].paidDate ?? todayISO(),
            }
          : { ...current.payments[key], paid: false, paidDate: null },
      },
    }))
  }

  function save() {
    if (!draft.customerName.trim()) {
      toast.error("Customer name is required.")
      return
    }
    if (draft.quoteCents <= 0) {
      toast.error("Quote amount must be greater than zero.")
      return
    }
    if (draft.sequence.length === 0) {
      toast.error("Add at least one shop or field day.")
      return
    }
    if (paymentError) {
      toast.error(paymentError)
      return
    }
    for (const key of ["p1", "p2", "p3"] as PaymentKey[]) {
      const error = paidDateError(draft.payments[key].paidDate, draft.payments[key].paid)
      if (error) {
        toast.error(`${PAYMENT_LABELS[key]}: ${error}`)
        return
      }
    }
    if (["L2", "L3", "L4", "L5"].includes(draft.lifecycle) && draft.scheduledDays.length === 0) {
      toast.error("Schedule the job before moving it past L1.")
      return
    }

    if (isNew) {
      const created = store.createJob({
        customerName: draft.customerName.trim(),
        phone: draft.phone.trim(),
        email: draft.email.trim(),
        address: draft.address.trim(),
        notes: draft.notes.trim(),
        quoteCents: draft.quoteCents,
        deliveryDate: draft.deliveryDate,
        acceptedDate: draft.acceptedDate,
        sequence: draft.sequence,
        startDate: draft.startDate,
        payments: draft.payments,
        lifecycle: draft.lifecycle,
      })
      toast.success(`${created.number} saved.`)
      router.push(`/jobs/${created.id}`)
      return
    }

    store.saveJob(draft)
    toast.success(`${draft.number} updated.`)
  }

  function remove() {
    if (!job) return
    store.deleteJob(job.id)
    toast.success(`${job.number} removed.`)
    router.push("/jobs")
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
            {isNew ? "New L1 quote" : draft.number}
          </p>
          <h1 className="font-heading text-3xl italic">
            {draft.customerName || "New customer"}
          </h1>
          {!isNew ? (
            <div className="mt-3">
              <JobFlags job={draft} />
            </div>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button nativeButton={false} variant="outline" render={<Link href="/jobs" />}>
            Back to jobs
          </Button>
          {editable ? (
            <Button onClick={save}>{isNew ? "Create job" : "Save changes"}</Button>
          ) : null}
        </div>
      </div>

      {frozen ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-950">
          This job is L5 and fully paid, so it is marked Complete and can no longer be edited.
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Customer and quote</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field label="Customer name" className="sm:col-span-2">
              <Input
                value={draft.customerName}
                disabled={!editable}
                onChange={(event) => set("customerName", event.target.value)}
              />
            </Field>
            <Field label="Phone">
              <Input value={draft.phone} disabled={!editable} onChange={(event) => set("phone", event.target.value)} />
            </Field>
            <Field label="Email">
              <Input value={draft.email} disabled={!editable} onChange={(event) => set("email", event.target.value)} />
            </Field>
            <Field label="Address" className="sm:col-span-2">
              <Input value={draft.address} disabled={!editable} onChange={(event) => set("address", event.target.value)} />
            </Field>
            <Field label="Quote amount (Q)">
              <Input
                inputMode="decimal"
                disabled={!editable}
                defaultValue={centsToInput(draft.quoteCents)}
                key={draft.quoteCents}
                onBlur={(event) => setQuote(event.target.value)}
              />
            </Field>
            <Field label="Promised delivery (D)">
              <Input
                type="date"
                value={draft.deliveryDate}
                disabled={!editable}
                onChange={(event) => set("deliveryDate", event.target.value)}
              />
            </Field>
            <Field label="Quote accepted">
              <Input
                type="date"
                value={draft.acceptedDate}
                disabled={!editable}
                onChange={(event) => set("acceptedDate", event.target.value)}
              />
            </Field>
            <Field label="Lifecycle">
              <select
                className={controlClass}
                value={draft.lifecycle}
                disabled={!editable}
                onChange={(event) => set("lifecycle", event.target.value as Lifecycle)}
              >
                {LIFECYCLES.map((lifecycle) => (
                  <option key={lifecycle} value={lifecycle}>
                    {lifecycle} · {LIFECYCLE_LABELS[lifecycle]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Notes" className="sm:col-span-2">
              <Textarea
                rows={4}
                value={draft.notes}
                disabled={!editable}
                onChange={(event) => set("notes", event.target.value)}
              />
            </Field>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payments</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Default split is 50 / 25 / 25. Amounts freeze once marked paid. Paid date cannot be in the future.
            </p>
            {(["p1", "p2", "p3"] as PaymentKey[]).map((key) => {
              const payment = draft.payments[key]
              return (
                <div key={key} className="rounded-lg border p-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <p className="text-sm font-medium">{PAYMENT_LABELS[key]}</p>
                    <span className="text-sm text-muted-foreground">{formatMoney(payment.amountCents)}</span>
                  </div>
                  <div className="grid gap-2">
                    <Input
                      inputMode="decimal"
                      disabled={!canEditPaymentAmount(payment, draft) || !editable}
                      defaultValue={centsToInput(payment.amountCents)}
                      key={`${key}-${payment.amountCents}-${payment.paid}`}
                      onBlur={(event) => setPaymentAmount(key, event.target.value)}
                    />
                    <label className="flex items-center gap-2 text-sm">
                      <Checkbox
                        checked={payment.paid}
                        disabled={!editable}
                        onCheckedChange={(checked) => setPaid(key, Boolean(checked))}
                      />
                      Paid
                    </label>
                    <Input
                      type="date"
                      max={todayISO()}
                      disabled={!editable || !payment.paid}
                      value={payment.paidDate ?? ""}
                      onChange={(event) =>
                        setDraft((current) => ({
                          ...current,
                          payments: {
                            ...current.payments,
                            [key]: { ...current.payments[key], paidDate: event.target.value || null },
                          },
                        }))
                      }
                    />
                  </div>
                </div>
              )
            })}
            <div className="text-sm">
              Total {formatMoney(draft.payments.p1.amountCents + draft.payments.p2.amountCents + draft.payments.p3.amountCents)}
              {paymentError ? <span className="mt-1 block text-destructive">{paymentError}</span> : (
                <span className="mt-1 block text-muted-foreground">Matches quote {formatMoney(draft.quoteCents)}.</span>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Shop and field plan</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <SequenceEditor sequence={draft.sequence} onChange={setSequence} disabled={!editable} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="First workday" hint="Leave blank to let the estimator place this job.">
              <Input
                type="date"
                value={draft.startDate ?? ""}
                disabled={!editable}
                onChange={(event) => setStart(event.target.value)}
              />
            </Field>
            <div className="rounded-lg bg-muted/70 p-3 text-sm">
              <p className="font-medium">Expanded workdays</p>
              {draft.scheduledDays.length === 0 ? (
                <p className="mt-1 text-muted-foreground">Not on the calendar yet.</p>
              ) : (
                <ul className="mt-2 space-y-1">
                  {draft.scheduledDays.map((day) => (
                    <li key={day.date} className="flex items-center justify-between gap-2">
                      <span>{formatLong(day.date)}</span>
                      <WorkBadge kind={day.kind} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          {overstaffedDays.length > 0 ? (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-900">
              Staff capacity is exceeded on {overstaffedDays.map((day) => formatLong(day.date)).join(", ")}. You can still save; the estimator will try to repair unlocked jobs.
            </div>
          ) : null}
        </CardContent>
      </Card>

      {!isNew && editable ? (
        <div className="flex justify-end">
          <Button variant="destructive" onClick={remove}>
            Delete job
          </Button>
        </div>
      ) : null}
    </div>
  )
}
