"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Field, controlClass } from "@/components/field"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { addDays, formatMedium, todayISO } from "@/lib/dates"
import { usFederalHolidays } from "@/lib/holidays"
import { occupancyMap, utilization } from "@/lib/scheduler"
import { useStore } from "@/lib/store"
import type { TimeOffReason } from "@/lib/types"
import { TIME_OFF_LABELS } from "@/lib/types"

export function StaffPage() {
  const { staffCount, setStaffCount, timeOff, addTimeOff, deleteTimeOff, jobs } = useStore()
  const today = todayISO()
  const year = Number(today.slice(0, 4))
  const holidays = [...usFederalHolidays(year), ...usFederalHolidays(year + 1)]
  const [startDate, setStartDate] = useState(today)
  const [endDate, setEndDate] = useState(today)
  const [staffOut, setStaffOut] = useState(1)
  const [reason, setReason] = useState<TimeOffReason>("vacation")
  const [note, setNote] = useState("")

  const occupancy = occupancyMap(jobs, staffCount, timeOff, today, addDays(today, 28))
  const stats = utilization([...occupancy.values()])

  function saveTimeOff() {
    if (endDate < startDate) {
      toast.error("End date cannot be before the start date.")
      return
    }
    if (staffOut < 1) {
      toast.error("At least one staff member has to be out.")
      return
    }
    addTimeOff({ startDate, endDate, staffOut, reason, note })
    toast.success("Time off saved.")
    setNote("")
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl italic">Staff and holidays</h1>
        <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
          Everyone can work shop or field, but not both on the same day. Reduce the roster for vacations and sick days, including bulk date ranges. National holidays are already blocked.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Roster</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Field label="Total staff">
              <Input
                type="number"
                min={1}
                value={staffCount}
                onChange={(event) => setStaffCount(Number(event.target.value) || 1)}
              />
            </Field>
            <p className="text-sm text-muted-foreground">
              Next four weeks are {stats.pct}% utilized ({stats.used} of {stats.available} staff-days).
            </p>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Vacation / sick days</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field label="Start">
              <Input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} />
            </Field>
            <Field label="End">
              <Input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} />
            </Field>
            <Field label="Staff out">
              <Input
                type="number"
                min={1}
                max={staffCount}
                value={staffOut}
                onChange={(event) => setStaffOut(Number(event.target.value) || 1)}
              />
            </Field>
            <Field label="Reason">
              <select className={controlClass} value={reason} onChange={(event) => setReason(event.target.value as TimeOffReason)}>
                {Object.entries(TIME_OFF_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Note" className="sm:col-span-2">
              <Input value={note} onChange={(event) => setNote(event.target.value)} placeholder="Jordan PTO" />
            </Field>
            <div className="sm:col-span-2">
              <Button onClick={saveTimeOff}>Add time off</Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upcoming time off</CardTitle>
        </CardHeader>
        <CardContent>
          {timeOff.length === 0 ? (
            <p className="text-sm text-muted-foreground">No vacation or sick days on the books.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Dates</TableHead>
                  <TableHead>Staff out</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead>Note</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {timeOff
                  .slice()
                  .sort((a, b) => a.startDate.localeCompare(b.startDate))
                  .map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell>
                        {formatMedium(entry.startDate)}
                        {entry.endDate !== entry.startDate ? ` – ${formatMedium(entry.endDate)}` : ""}
                      </TableCell>
                      <TableCell>{entry.staffOut}</TableCell>
                      <TableCell>{TIME_OFF_LABELS[entry.reason]}</TableCell>
                      <TableCell>{entry.note || "—"}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" onClick={() => deleteTimeOff(entry.id)}>
                          Remove
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>US public holidays</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4 text-sm text-muted-foreground">
            Observed federal holidays are blocked automatically. If Columbus Day or another day should stay open for production, we can make holidays editable next.
          </p>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {holidays.map((holiday) => (
              <div key={`${holiday.date}-${holiday.name}`} className="rounded-lg border bg-muted/40 px-3 py-2 text-sm">
                <p className="font-medium">{holiday.name}</p>
                <p className="text-muted-foreground">{formatMedium(holiday.date)}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
