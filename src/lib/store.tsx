"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import { todayISO } from "./dates"
import { canEditJob, isComplete, rescalePayments } from "./payments"
import { estimateSchedule, applyStartDate } from "./scheduler"
import { createSeed } from "./seed"
import type { Job, PaymentKey, SchedulerState, TimeOff, WorkKind } from "./types"
import { JOB_COLORS } from "./types"

const STORAGE_KEY = "refinishpro-job-scheduler-v1"

const StoreContext = createContext<ReturnType<typeof useSchedulerStore> | null>(null)

function nextNumber(jobs: Job[]): string {
  const max = jobs.reduce((current, job) => {
    const match = job.number.match(/(\d+)$/)
    return match ? Math.max(current, Number(match[1])) : current
  }, 1000)
  return `DR-${max + 1}`
}

function nextColor(jobs: Job[]): string {
  return JOB_COLORS[jobs.length % JOB_COLORS.length]
}

function persist(state: SchedulerState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

function loadState(): SchedulerState {
  if (typeof window === "undefined") return createSeed()
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return createSeed()
  try {
    const parsed = JSON.parse(raw) as SchedulerState
    if (!parsed.jobs || !parsed.timeOff) return createSeed()
    return parsed
  } catch {
    return createSeed()
  }
}

function touch(job: Job): Job {
  return { ...job, updatedAt: todayISO() }
}

function useSchedulerStore() {
  const [state, setState] = useState<SchedulerState>(createSeed)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const persisted = loadState()
    const timeout = window.setTimeout(() => {
      setState(persisted)
      setReady(true)
    }, 0)
    return () => window.clearTimeout(timeout)
  }, [])

  useEffect(() => {
    if (!ready) return
    persist(state)
  }, [ready, state])

  const update = useCallback((updater: (current: SchedulerState) => SchedulerState) => {
    setState((current) => updater(current))
  }, [])

  const saveJob = useCallback((job: Job) => {
    update((current) => {
      const existing = current.jobs.find((item) => item.id === job.id)
      if (existing && isComplete(existing)) return current
      const nextJob = touch(job)
      const jobs = existing
        ? current.jobs.map((item) => (item.id === job.id ? nextJob : item))
        : [...current.jobs, nextJob]
      return { ...current, jobs }
    })
  }, [update])

  const createJob = useCallback(
    (input: {
      customerName: string
      phone: string
      email: string
      address: string
      notes: string
      quoteCents: number
      deliveryDate: string
      acceptedDate: string
      sequence: WorkKind[]
      startDate: string | null
      payments: Job["payments"]
      lifecycle: Job["lifecycle"]
    }): Job => {
      const created = applyStartDate(
        {
          id: crypto.randomUUID(),
          number: nextNumber(state.jobs),
          customerName: input.customerName,
          phone: input.phone,
          email: input.email,
          address: input.address,
          notes: input.notes,
          lifecycle: input.lifecycle,
          quoteCents: input.quoteCents,
          deliveryDate: input.deliveryDate,
          acceptedDate: input.acceptedDate,
          sequence: input.sequence,
          payments: input.payments,
          startDate: null,
          scheduledDays: [],
          color: nextColor(state.jobs),
          createdAt: todayISO(),
          updatedAt: todayISO(),
        },
        input.startDate,
      )
      update((current) => ({
        ...current,
        jobs: [
          ...current.jobs,
          {
            ...created,
            number: current.jobs.some((job) => job.number === created.number)
              ? nextNumber(current.jobs)
              : created.number,
            color: nextColor(current.jobs),
          },
        ],
      }))
      return created
    },
    [state.jobs, update],
  )

  const deleteJob = useCallback((id: string) => {
    update((current) => {
      const job = current.jobs.find((item) => item.id === id)
      if (job && isComplete(job)) return current
      return { ...current, jobs: current.jobs.filter((item) => item.id !== id) }
    })
  }, [update])

  const setStaffCount = useCallback((staffCount: number) => {
    update((current) => ({ ...current, staffCount: Math.max(1, Math.round(staffCount)) }))
  }, [update])

  const addTimeOff = useCallback((entry: Omit<TimeOff, "id">) => {
    update((current) => ({
      ...current,
      timeOff: [...current.timeOff, { ...entry, id: crypto.randomUUID() }],
    }))
  }, [update])

  const deleteTimeOff = useCallback((id: string) => {
    update((current) => ({
      ...current,
      timeOff: current.timeOff.filter((entry) => entry.id !== id),
    }))
  }, [update])

  const runEstimator = useCallback(() => {
    let result = estimateSchedule({
      jobs: state.jobs,
      staffCount: state.staffCount,
      timeOff: state.timeOff,
    })
    update((current) => {
      result = estimateSchedule({
        jobs: current.jobs,
        staffCount: current.staffCount,
        timeOff: current.timeOff,
      })
      return { ...current, jobs: result.jobs.map(touch) }
    })
    return result
  }, [state.jobs, state.staffCount, state.timeOff, update])

  const resetDemo = useCallback(() => {
    const seed = createSeed()
    setState(seed)
    persist(seed)
  }, [])

  const updateQuote = useCallback((job: Job, quoteCents: number): Job => {
    if (!canEditJob(job)) return job
    return {
      ...job,
      quoteCents,
      payments: rescalePayments(quoteCents, job.payments),
    }
  }, [])

  const updatePaymentAmount = useCallback((job: Job, key: PaymentKey, amountCents: number): Job => {
    if (!canEditJob(job) || job.payments[key].paid) return job
    return {
      ...job,
      payments: {
        ...job.payments,
        [key]: { ...job.payments[key], amountCents },
      },
    }
  }, [])

  return useMemo(
    () => ({
      ready,
      state,
      jobs: state.jobs,
      staffCount: state.staffCount,
      timeOff: state.timeOff,
      saveJob,
      createJob,
      deleteJob,
      setStaffCount,
      addTimeOff,
      deleteTimeOff,
      runEstimator,
      resetDemo,
      updateQuote,
      updatePaymentAmount,
    }),
    [
      ready,
      state,
      saveJob,
      createJob,
      deleteJob,
      setStaffCount,
      addTimeOff,
      deleteTimeOff,
      runEstimator,
      resetDemo,
      updateQuote,
      updatePaymentAmount,
    ],
  )
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const store = useSchedulerStore()
  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>
}

export function useStore() {
  const store = useContext(StoreContext)
  if (!store) throw new Error("useStore must be used inside StoreProvider")
  return store
}
