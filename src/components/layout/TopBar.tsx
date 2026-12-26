import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bell,
  CheckCheck,
  Menu,
  Play,
  RotateCcw,
  UserCircle2,
} from 'lucide-react'
import { useSaathi } from '../../context/SaathiContext'
import type { UserRole } from '../../types/saathi'
import { formatTimeAgo } from '../../utils/format'
import { Badge } from '../common/Badge'

const ROLE_OPTIONS: Array<{ value: UserRole; label: string; homeRoute: string }> = [
  { value: 'patient', label: 'Patient', homeRoute: '/' },
  { value: 'caregiver', label: 'Caregiver', homeRoute: '/family' },
  { value: 'coordinator', label: 'Care Coordinator', homeRoute: '/care-team' },
  { value: 'pm', label: 'Product Manager', homeRoute: '/analytics' },
]

interface TopBarProps {
  onOpenMobileMenu: () => void
}

export function TopBar({ onOpenMobileMenu }: TopBarProps) {
  const navigate = useNavigate()
  const {
    role,
    setRole,
    patients,
    selectedPatientId,
    setSelectedPatientId,
    nudges,
    unreadNudgeCount,
    markNudgeActed,
    markAllNudgesRead,
    startWalkthrough,
    resetDemoData,
    setActiveCareTeamPatientId,
  } = useSaathi()

  const [notifOpen, setNotifOpen] = useState(false)
  const popoverRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setNotifOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [])

  const visibleNudges = nudges.filter((n) => !n.dismissed).slice(0, 4)

  const handleRoleChange = (nextRole: UserRole) => {
    setRole(nextRole)
    const meta = ROLE_OPTIONS.find((r) => r.value === nextRole)
    if (meta) navigate(meta.homeRoute)
  }

  const handlePatientChange = (id: string) => {
    setSelectedPatientId(id)
    if (role === 'coordinator') {
      setActiveCareTeamPatientId(id)
      navigate('/care-team')
    }
  }

  const activeProfileName =
    role === 'caregiver'
      ? 'Ananya Kumar'
      : role === 'coordinator'
        ? 'Care Coordinator'
        : role === 'pm'
          ? 'Product Lead'
          : 'Rajesh Kumar'

  return (
    <header className="sticky top-0 z-30 border-b border-saathi-border bg-saathi-white/95 backdrop-blur">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="rounded-xl border border-saathi-border p-2 text-saathi-primary hover:bg-saathi-background lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

          {/* Role Switcher */}
          <div className="flex items-center gap-1.5">
            <label htmlFor="role-switcher" className="hidden text-[11px] font-semibold uppercase tracking-wide text-saathi-ink-subtle sm:inline">
              Role
            </label>
            <select
              id="role-switcher"
              value={role}
              onChange={(e) => handleRoleChange(e.target.value as UserRole)}
              className="rounded-xl border border-saathi-border bg-saathi-background px-2.5 py-1.5 text-xs font-semibold text-saathi-primary focus:border-saathi-secondary focus:outline-none focus:ring-2 focus:ring-saathi-secondary/20"
            >
              {ROLE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Patient Selector */}
          <div className="hidden items-center gap-1.5 md:flex">
            <label htmlFor="patient-selector" className="text-[11px] font-semibold uppercase tracking-wide text-saathi-ink-subtle">
              Patient
            </label>
            <select
              id="patient-selector"
              value={selectedPatientId}
              onChange={(e) => handlePatientChange(e.target.value)}
              className="max-w-[190px] rounded-xl border border-saathi-border bg-saathi-white px-2.5 py-1.5 text-xs font-medium text-saathi-primary focus:border-saathi-secondary focus:outline-none focus:ring-2 focus:ring-saathi-secondary/20"
            >
              {patients.slice(0, 12).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.id} · {p.name} ({p.engagementSegment})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              startWalkthrough()
              navigate('/')
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-saathi-secondary px-3 py-1.5 text-xs font-semibold text-saathi-white shadow-xs transition hover:bg-saathi-secondary/90"
          >
            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            <span className="hidden sm:inline">Start Product Walkthrough</span>
            <span className="sm:hidden">Walkthrough</span>
          </button>

          <button
            type="button"
            onClick={() => {
              resetDemoData()
              navigate('/')
            }}
            title="Reset demo data"
            className="inline-flex items-center gap-1 rounded-xl border border-saathi-border bg-saathi-white px-2.5 py-1.5 text-xs font-medium text-saathi-ink-muted transition hover:border-saathi-secondary/40 hover:text-saathi-primary"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden xl:inline">Reset Demo</span>
          </button>

          {/* Notification Centre */}
          <div className="relative" ref={popoverRef}>
            <button
              type="button"
              onClick={() => setNotifOpen((o) => !o)}
              aria-label="Open notification centre"
              className="relative flex h-8 w-8 items-center justify-center rounded-xl border border-saathi-border bg-saathi-white text-saathi-primary transition hover:border-saathi-secondary/40"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {unreadNudgeCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-saathi-secondary px-1 text-[9px] font-bold text-white tabular-nums">
                  {unreadNudgeCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-saathi-border bg-saathi-white shadow-xl animate-fade-in">
                <div className="flex items-center justify-between border-b border-saathi-border px-4 py-3">
                  <div>
                    <div className="text-xs font-bold text-saathi-primary">Notification Centre</div>
                    <div className="text-[11px] text-saathi-ink-subtle">Rule-based Smart Nudges</div>
                  </div>
                  {unreadNudgeCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNudgesRead}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-saathi-secondary hover:underline"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-72 divide-y divide-saathi-border overflow-y-auto">
                  {visibleNudges.length === 0 ? (
                    <div className="px-4 py-6 text-center text-xs text-saathi-ink-subtle">
                      All caught up — no active notifications.
                    </div>
                  ) : (
                    visibleNudges.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          markNudgeActed(n.id)
                          setNotifOpen(false)
                          navigate(n.actionRoute)
                        }}
                        className={`block w-full px-4 py-3 text-left transition hover:bg-saathi-background ${
                          !n.read ? 'bg-saathi-accent/25' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs font-semibold text-saathi-primary">{n.title}</span>
                          <span className="shrink-0 text-[10px] text-saathi-ink-subtle">
                            {formatTimeAgo(n.timestamp)}
                          </span>
                        </div>
                        <p className="mt-0.5 line-clamp-2 text-[11px] text-saathi-ink-muted">
                          {n.message}
                        </p>
                      </button>
                    ))
                  )}
                </div>
                <div className="border-t border-saathi-border bg-saathi-background px-4 py-2 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false)
                      navigate('/nudges')
                    }}
                    className="text-[11px] font-semibold text-saathi-secondary hover:underline"
                  >
                    Open Smart Nudges &amp; Simulator
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="hidden items-center gap-2 border-l border-saathi-border pl-2.5 sm:flex">
            <UserCircle2 className="h-6 w-6 text-saathi-secondary" aria-hidden="true" />
            <div className="leading-tight">
              <div className="text-xs font-semibold text-saathi-primary">{activeProfileName}</div>
              <Badge tone="mint" className="px-1.5 py-0 text-[9px]">
                Demo
              </Badge>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
