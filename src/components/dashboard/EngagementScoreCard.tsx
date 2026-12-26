import { Info } from 'lucide-react'
import type { EngagementScoreBreakdown } from '../../types/saathi'
import { Badge } from '../common/Badge'

interface EngagementScoreCardProps {
  breakdown: EngagementScoreBreakdown
}

export function EngagementScoreCard({ breakdown }: EngagementScoreCardProps) {
  const components = [
    { label: 'Care-plan activities', ...breakdown.carePlan },
    { label: 'Activity progress', ...breakdown.activity },
    { label: 'Meal logging', ...breakdown.mealLogging },
    { label: 'Scheduled health tracking', ...breakdown.scheduledTracking },
    { label: 'Mission completion', ...breakdown.missionCompletion },
  ]

  const circumference = 2 * Math.PI * 52
  const dashOffset = circumference - (breakdown.total / 100) * circumference

  return (
    <section className="rounded-2xl border border-saathi-border bg-saathi-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-base font-bold text-saathi-primary">
              Daily Engagement Score
            </h2>
            <Badge tone="mint">Behavioural</Badge>
          </div>
          <p className="mt-1 flex items-center gap-1 text-xs text-saathi-ink-subtle">
            <Info className="h-3.5 w-3.5 shrink-0 text-saathi-secondary" />
            Illustrative behavioural engagement score — not a medical score.
          </p>
        </div>
        <span className="text-[11px] font-medium text-saathi-ink-subtle">Sum of 5 components</span>
      </div>

      <div className="mt-5 grid items-center gap-6 md:grid-cols-[160px_1fr]">
        <div className="flex flex-col items-center">
          <div className="relative h-32 w-32">
            <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90" aria-hidden="true">
              <circle
                cx="64"
                cy="64"
                r="52"
                fill="none"
                stroke="#EDF2F4"
                strokeWidth="12"
              />
              <circle
                cx="64"
                cy="64"
                r="52"
                fill="none"
                stroke="#167D78"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-all duration-500 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-3xl font-bold text-saathi-primary tabular-nums">
                {breakdown.total}
              </span>
              <span className="text-[11px] font-medium text-saathi-ink-subtle">of 100</span>
            </div>
          </div>
          <span className="mt-2 text-xs font-semibold text-saathi-secondary">
            {breakdown.total >= 80
              ? 'Strong rhythm'
              : breakdown.total >= 60
                ? 'Steady progress'
                : 'Building momentum'}
          </span>
        </div>

        <div className="space-y-3">
          {components.map((comp) => {
            const pctVal = Math.round((comp.score / comp.max) * 100)
            return (
              <div key={comp.label}>
                <div className="mb-1 flex items-baseline justify-between gap-2 text-xs">
                  <div>
                    <span className="font-semibold text-saathi-primary">{comp.label}</span>
                    <span className="ml-2 text-[11px] text-saathi-ink-subtle">{comp.detail}</span>
                  </div>
                  <span className="shrink-0 font-bold text-saathi-primary tabular-nums">
                    {comp.score}/{comp.max}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-saathi-surface-alt">
                  <div
                    className="h-full rounded-full bg-saathi-secondary transition-all duration-500"
                    style={{ width: `${pctVal}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
