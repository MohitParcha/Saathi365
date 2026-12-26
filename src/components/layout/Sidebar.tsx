import { NavLink } from 'react-router-dom'
import {
  BarChart3,
  Bell,
  CalendarDays,
  Home,
  MessageCircleHeart,
  Stethoscope,
  Target,
  Users,
  X,
} from 'lucide-react'
import { useSaathi } from '../../context/SaathiContext'
import type { UserRole } from '../../types/saathi'
import { Logo } from '../common/Logo'

interface NavItem {
  to: string
  label: string
  pillar: 'UNDERSTAND' | 'ACT' | 'CONNECT'
  icon: typeof Home
  primaryFor: UserRole[]
  badge?: number
}

interface SidebarProps {
  mobileOpen: boolean
  onCloseMobile: () => void
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const { role, unreadNudgeCount, unreadEncouragementCount, primaryPatient } = useSaathi()

  const navItems: NavItem[] = [
    { to: '/', label: 'Overview', pillar: 'UNDERSTAND', icon: Home, primaryFor: ['patient'] },
    {
      to: '/nudges',
      label: 'Smart Nudges',
      pillar: 'UNDERSTAND',
      icon: Bell,
      primaryFor: ['patient'],
      badge: unreadNudgeCount || undefined,
    },
    {
      to: '/journey',
      label: 'My 365-Day Journey',
      pillar: 'ACT',
      icon: CalendarDays,
      primaryFor: ['patient'],
    },
    {
      to: '/missions',
      label: 'Daily Missions',
      pillar: 'ACT',
      icon: Target,
      primaryFor: ['patient'],
    },
    {
      to: '/family',
      label: 'Family Circle',
      pillar: 'CONNECT',
      icon: Users,
      primaryFor: ['caregiver'],
      badge: unreadEncouragementCount || undefined,
    },
    {
      to: '/companion',
      label: 'Saathi Companion',
      pillar: 'UNDERSTAND',
      icon: MessageCircleHeart,
      primaryFor: ['patient'],
    },
    {
      to: '/care-team',
      label: 'Care Team',
      pillar: 'CONNECT',
      icon: Stethoscope,
      primaryFor: ['coordinator'],
    },
    {
      to: '/analytics',
      label: 'Analytics',
      pillar: 'CONNECT',
      icon: BarChart3,
      primaryFor: ['pm'],
    },
  ]

  const content = (
    <div className="flex h-full flex-col border-r border-saathi-border bg-saathi-white">
      <div className="flex items-center justify-between border-b border-saathi-border px-4 py-4">
        <Logo />
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-saathi-ink-subtle hover:bg-saathi-surface-alt lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="px-4 pt-3 pb-2">
        <div className="flex items-center justify-between rounded-xl bg-saathi-background px-3 py-2 text-[11px] font-medium text-saathi-ink-muted">
          <span>Programme Stage</span>
          <span className="font-semibold text-saathi-secondary">
            Month {primaryPatient.currentMonth} / 12
          </span>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2" aria-label="Main navigation">
        {navItems.map((item) => {
          const Icon = item.icon
          const isRoleHome = item.primaryFor.includes(role)
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `group flex items-center justify-between rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all ${
                  isActive
                    ? 'bg-saathi-accent text-saathi-primary font-semibold shadow-[inset_3px_0_0_#167D78]'
                    : 'text-saathi-ink-muted hover:bg-saathi-background hover:text-saathi-primary'
                }`
              }
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <Icon className="h-4 w-4 shrink-0 text-saathi-secondary" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </span>
              <span className="flex shrink-0 items-center gap-1.5">
                {item.badge !== undefined && (
                  <span className="rounded-full bg-saathi-secondary px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
                    {item.badge}
                  </span>
                )}
                {isRoleHome && !item.badge && (
                  <span className="h-1.5 w-1.5 rounded-full bg-saathi-secondary/60" title="Primary view for current role" />
                )}
              </span>
            </NavLink>
          )
        })}
      </nav>

      <div className="border-t border-saathi-border p-3">
        <div className="rounded-xl bg-saathi-primary p-3 text-saathi-white">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-saathi-accent">DEMO MODE</span>
            <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-medium">
              Synthetic Data
            </span>
          </div>
          <p className="mt-1.5 text-[11px] leading-snug text-white/75">
            All 100 patient records are fictional. Changes persist in localStorage.
          </p>
        </div>
      </div>
    </div>
  )

  return (
    <>
      <aside className="hidden w-64 shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen">
        {content}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-saathi-primary/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-64 shadow-xl animate-slide-in-right">
            {content}
          </aside>
        </div>
      )}
    </>
  )
}
