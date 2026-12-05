"use client"

import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { WorkBadge } from "@/components/status-badges"
import { formatSequence, parseSequence } from "@/lib/sequence"
import type { WorkKind } from "@/lib/types"
import { useState } from "react"

export function SequenceEditor({
  sequence,
  onChange,
  disabled,
}: {
  sequence: WorkKind[]
  onChange: (next: WorkKind[]) => void
  disabled?: boolean
}) {
  const [draft, setDraft] = useState(formatSequence(sequence))
  const [error, setError] = useState<string | null>(null)

  function add(kind: WorkKind) {
    const next = [...sequence, kind]
    onChange(next)
    setDraft(formatSequence(next))
    setError(null)
  }

  function remove(index: number) {
    const next = sequence.filter((_, i) => i !== index)
    onChange(next)
    setDraft(formatSequence(next))
  }

  function applyDraft() {
    try {
      const next = parseSequence(draft)
      onChange(next)
      setDraft(formatSequence(next))
      setError(null)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Invalid sequence")
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {sequence.length === 0 ? (
          <p className="text-sm text-muted-foreground">No work days yet. Add shop, field, or both.</p>
        ) : (
          sequence.map((kind, index) => (
            <span key={`${kind}-${index}`} className="inline-flex items-center gap-1">
              <WorkBadge kind={kind} />
              {!disabled ? (
                <button
                  type="button"
                  className="rounded-full p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                  onClick={() => remove(index)}
                  aria-label={`Remove day ${index + 1}`}
                >
                  <X className="size-3.5" />
                </button>
              ) : null}
            </span>
          ))
        )}
      </div>
      {!disabled ? (
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => add("S")}>
            Add shop day
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => add("F")}>
            Add field day
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => add("SF")}>
            Add shop + field
          </Button>
        </div>
      ) : null}
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          value={draft}
          disabled={disabled}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={applyDraft}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault()
              applyDraft()
            }
          }}
          placeholder="F-SF-SF-F-F"
        />
        {!disabled ? (
          <Button type="button" variant="secondary" onClick={applyDraft}>
            Apply
          </Button>
        ) : null}
      </div>
      <p className="text-xs text-muted-foreground">
        Each token is one workday. Weekends and US public holidays are skipped automatically.
      </p>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  )
}
