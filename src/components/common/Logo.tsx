import { HeartPulse } from 'lucide-react'

interface LogoProps {
  compact?: boolean
}

export function Logo({ compact = false }: LogoProps) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-saathi-primary text-saathi-white shadow-xs">
        <HeartPulse className="h-5 w-5 text-saathi-accent" aria-hidden="true" />
      </div>
      {!compact && (
        <div className="min-w-0 leading-tight">
          <div className="font-display text-[15px] font-bold tracking-tight text-saathi-primary">
            SAATHI <span className="text-saathi-secondary">365</span>
          </div>
          <div className="truncate text-[11px] font-medium text-saathi-ink-subtle">
            Making diabetes care a daily habit
          </div>
        </div>
      )}
    </div>
  )
}
