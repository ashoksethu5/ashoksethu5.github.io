"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import {
  CalendarDays,
  CircleDollarSign,
  ClipboardList,
  LayoutDashboard,
  Menu,
  NotebookPen,
  Users,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import { useStore } from "@/lib/store"

const NAV = [
  { href: "/", label: "Board", icon: LayoutDashboard },
  { href: "/jobs", label: "Jobs", icon: ClipboardList },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/staff", label: "Staff", icon: Users },
  { href: "/revenue", label: "Revenue", icon: CircleDollarSign },
  { href: "/notes", label: "Notes", icon: NotebookPen },
]

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  return (
    <nav className="flex flex-col gap-1 lg:flex-row lg:items-center lg:gap-0">
      {NAV.map((item) => {
        const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
        const Icon = item.icon
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-white/15 text-white"
                : "text-white/75 hover:bg-white/10 hover:text-white",
            )}
          >
            <Icon className="size-4" />
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { ready } = useStore()
  const [open, setOpen] = useState(false)

  return (
    <div className="flex min-h-full flex-col">
      <header className="bg-burgundy text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link href="/" className="flex min-w-0 items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full border border-white/30 bg-white/10 text-[11px] font-semibold tracking-[0.18em]">
              DR
            </div>
            <div className="min-w-0">
              <p className="font-heading text-lg leading-none tracking-wide">Door Renew</p>
              <p className="mt-1 text-[11px] uppercase tracking-[0.22em] text-white/70">
                Detroit · Job Scheduler
              </p>
            </div>
          </Link>
          <div className="hidden lg:block">
            <NavLinks />
          </div>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-white hover:bg-white/10 lg:hidden"
                />
              }
            >
              <Menu />
              <span className="sr-only">Open menu</span>
            </SheetTrigger>
            <SheetContent side="right" className="bg-burgundy text-white border-white/10">
              <SheetHeader>
                <SheetTitle className="text-white">Job Scheduler</SheetTitle>
              </SheetHeader>
              <div className="px-2">
                <NavLinks onNavigate={() => setOpen(false)} />
              </div>
            </SheetContent>
          </Sheet>
        </div>
        <div className="h-1 bg-linear-to-r from-amber via-aqua to-amber" />
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {ready ? (
          children
        ) : (
          <div className="rounded-xl border bg-card p-8 text-sm text-muted-foreground">
            Loading scheduler…
          </div>
        )}
      </main>
    </div>
  )
}
