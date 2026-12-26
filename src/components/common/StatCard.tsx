import type { ReactNode } from 'react'

interface StatCardProps {
  label: string
  value: string | number
  subtitle?: string
  icon?: ReactNode
  trend?: string
  trendTone?: 'positive' | 'negative' | 'neutral'
  highlight?: boolean
  onClick?: () => void
}

export function StatCard({
  label,
  value,
  subtitle,
  icon,
  trend,
  trendTone = 'neutral',
  highlight = false,
  onClick,
}: StatCardProps) {
  const trendColor =
    trendTone === 'positive'
      ? 'text-saathi-secondary'
      : trendTone === 'negative'
        ? 'text-saathi-rose-text'
        : 'text-saathi-ink-subtle'

  const base = `rounded-2xl border p-4 sm:p-5 text-left transition-all ${
    highlight
      ? 'border-saathi-secondary/25 bg-saathi-primary text-saathi-white shadow-sm'
      : 'border-saathi-border bg-saathi-white text-saathi-primary shadow-xs hover:border-saathi-secondary/30'
  } ${onClick ? 'cursor-pointer hover:shadow-sm' : ''}`

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={`${base} w-full`}>
        <div className="mb-3 flex items-start justify-between gap-2">
          <span
            className={`text-xs font-medium ${highlight ? 'text-saathi-accent/90' : 'text-saathi-ink-muted'}`}
          >
            {label}
          </span>
          {icon && (
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                highlight
                  ? 'bg-white/10 text-saathi-accent'
                  : 'bg-saathi-accent/70 text-saathi-secondary'
              }`}
            >
              {icon}
            </div>
          )}
        </div>
        <div className="font-display text-2xl font-bold tracking-tight tabular-nums">{value}</div>
        {(subtitle || trend) && (
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1 text-xs">
            {subtitle && (
              <span className={highlight ? 'text-white/75' : 'text-saathi-ink-subtle'}>
                {subtitle}
              </span>
            )}
            {trend && (
              <span className={`font-semibold ${highlight ? 'text-saathi-accent' : trendColor}`}>
                {trend}
              </span>
            )}
          </div>
        )}
      </button>
    )
  }

  return (
    <div className={base}>
      <div className="mb-3 flex items-start justify-between gap-2">
        <span
          className={`text-xs font-medium ${highlight ? 'text-saathi-accent/90' : 'text-saathi-ink-muted'}`}
        >
          {label}
        </span>
        {icon && (
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
              highlight
                ? 'bg-white/10 text-saathi-accent'
                : 'bg-saathi-accent/70 text-saathi-secondary'
            }`}
          >
            {icon}
          </div>
        )}
      </div>
      <div className="font-display text-2xl font-bold tracking-tight tabular-nums">{value}</div>
      {(subtitle || trend) && (
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1 text-xs">
          {subtitle && (
            <span className={highlight ? 'text-white/75' : 'text-saathi-ink-subtle'}>
              {subtitle}
            </span>
          )}
          {trend && (
            <span className={`font-semibold ${highlight ? 'text-saathi-accent' : trendColor}`}>
              {trend}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
