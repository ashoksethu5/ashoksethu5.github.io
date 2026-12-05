import { cn } from "@/lib/utils"

export const controlClass =
  "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"

export function Field({
  label,
  children,
  hint,
  error,
  className,
}: {
  label: string
  children: React.ReactNode
  hint?: string
  error?: string | null
  className?: string
}) {
  return (
    <label className={cn("flex flex-col gap-1.5", className)}>
      <span className="text-sm font-medium">{label}</span>
      {children}
      {hint ? <span className="text-xs text-muted-foreground">{hint}</span> : null}
      {error ? <span className="text-sm text-destructive">{error}</span> : null}
    </label>
  )
}
