import { Footprints, Users } from 'lucide-react'
import { useSaathi } from '../../context/SaathiContext'
import { pct } from '../../utils/metrics'
import { Badge } from '../common/Badge'

interface FamilyChallengeCardProps {
  compact?: boolean
}

export function FamilyChallengeCard({ compact = false }: FamilyChallengeCardProps) {
  const { familyChallenge, addChallengeSteps, toggleFamilyChallengeJoin } = useSaathi()

  const rPct = Math.min(100, pct(familyChallenge.patientSteps, familyChallenge.targetSteps))
  const aPct = Math.min(100, pct(familyChallenge.caregiverSteps, familyChallenge.targetSteps))
  const leader =
    familyChallenge.patientSteps >= familyChallenge.caregiverSteps
      ? familyChallenge.patientName
      : familyChallenge.caregiverName

  return (
    <section className="rounded-2xl border border-saathi-secondary/25 bg-saathi-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-saathi-accent text-saathi-secondary">
            <Users className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="mint">Family Challenge</Badge>
              <span className="text-[11px] font-medium text-saathi-ink-subtle">
                {familyChallenge.timeframe}
              </span>
            </div>
            <h3 className="mt-1 font-display text-base font-bold text-saathi-primary">
              {familyChallenge.title}
            </h3>
            {!compact && (
              <p className="mt-0.5 text-xs text-saathi-ink-muted">{familyChallenge.subtitle}</p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={toggleFamilyChallengeJoin}
          className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
            familyChallenge.joined
              ? 'border border-saathi-secondary/30 bg-saathi-accent/60 text-saathi-secondary'
              : 'bg-saathi-secondary text-white hover:bg-saathi-secondary/90'
          }`}
        >
          {familyChallenge.joined ? 'Joined' : 'Join Challenge'}
        </button>
      </div>

      <div className="mt-5 space-y-4">
        <div>
          <div className="mb-1.5 flex items-baseline justify-between text-xs">
            <span className="font-semibold text-saathi-primary">
              {familyChallenge.patientName} (You)
            </span>
            <span className="font-bold text-saathi-secondary tabular-nums">
              {familyChallenge.patientSteps.toLocaleString('en-IN')} /{' '}
              {familyChallenge.targetSteps.toLocaleString('en-IN')} steps ({rPct}%)
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-saathi-surface-alt">
            <div
              className="h-full rounded-full bg-saathi-secondary transition-all duration-500"
              style={{ width: `${rPct}%` }}
            />
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-baseline justify-between text-xs">
            <span className="font-semibold text-saathi-primary">
              {familyChallenge.caregiverName}
            </span>
            <span className="font-bold text-saathi-primary tabular-nums">
              {familyChallenge.caregiverSteps.toLocaleString('en-IN')} /{' '}
              {familyChallenge.targetSteps.toLocaleString('en-IN')} steps ({aPct}%)
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-saathi-surface-alt">
            <div
              className="h-full rounded-full bg-saathi-primary/75 transition-all duration-500"
              style={{ width: `${aPct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-saathi-border pt-4">
        <span className="text-xs text-saathi-ink-muted">
          Currently leading: <strong className="text-saathi-primary">{leader}</strong> · Friendly
          encouragement only, no penalties.
        </span>
        <button
          type="button"
          onClick={() => addChallengeSteps(1000)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-saathi-primary px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-saathi-primary/90"
        >
          <Footprints className="h-3.5 w-3.5" />
          Log +1,000 steps
        </button>
      </div>
    </section>
  )
}
