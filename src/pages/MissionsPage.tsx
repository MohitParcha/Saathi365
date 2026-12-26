import { useState } from 'react'
import { Award, CheckCircle2, Flame, ShieldCheck, Star } from 'lucide-react'
import { useSaathi } from '../context/SaathiContext'
import { pct } from '../utils/metrics'
import { Badge } from '../components/common/Badge'
import { FamilyChallengeCard } from '../components/missions/FamilyChallengeCard'

const STREAK_DAYS = [
  { label: 'Sun', active: true },
  { label: 'Mon', active: true },
  { label: 'Tue', active: true },
  { label: 'Wed', active: true },
  { label: 'Thu', active: true },
  { label: 'Fri', active: true },
  { label: 'Sat', active: true },
]

export function MissionsPage() {
  const {
    primaryPatient,
    missions,
    achievements,
    points,
    completeMission,
    joinMission,
  } = useSaathi()

  const [scopeTab, setScopeTab] = useState<'all' | 'daily' | 'weekly' | 'monthly'>('all')

  const filteredMissions = missions.filter((m) => scopeTab === 'all' || m.scope === scopeTab)
  const completedCount = missions.filter((m) => m.completed).length

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge tone="mint">ACT · Positive Reinforcement</Badge>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-saathi-primary">
            Daily Missions
          </h1>
          <p className="mt-1 text-sm text-saathi-ink-muted">
            Practical habits built one day at a time. Missed days are never punished, and unsafe glucose targets are never rewarded.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2.5 rounded-2xl border border-saathi-border bg-saathi-white px-4 py-2.5 shadow-xs">
            <Star className="h-5 w-5 text-saathi-secondary" />
            <div>
              <div className="text-[11px] text-saathi-ink-subtle">Points Earned</div>
              <div className="font-display text-lg font-bold text-saathi-primary tabular-nums">
                {points.toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-2xl border border-saathi-border bg-saathi-white px-4 py-2.5 shadow-xs">
            <Flame className="h-5 w-5 text-saathi-secondary" />
            <div>
              <div className="text-[11px] text-saathi-ink-subtle">Active Streak</div>
              <div className="font-display text-lg font-bold text-saathi-primary tabular-nums">
                {primaryPatient.currentStreakDays} days
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Streak & Principles Row */}
      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <section className="rounded-2xl border border-saathi-border bg-saathi-white p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-sm font-bold text-saathi-primary">
                This Week&apos;s Consistency History
              </h2>
              <p className="text-xs text-saathi-ink-subtle">
                {completedCount}/{missions.length} active missions completed across daily, weekly, and monthly goals.
              </p>
            </div>
            <Badge tone="mint">Streak active</Badge>
          </div>
          <div className="mt-4 grid grid-cols-7 gap-2">
            {STREAK_DAYS.map((d) => (
              <div
                key={d.label}
                className="flex flex-col items-center rounded-xl border border-saathi-secondary/20 bg-saathi-accent/45 py-2.5"
              >
                <CheckCircle2 className="h-4 w-4 text-saathi-secondary" />
                <span className="mt-1 text-[11px] font-semibold text-saathi-primary">{d.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="flex items-start gap-3 rounded-2xl border border-saathi-secondary/20 bg-saathi-accent/35 p-5">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-saathi-secondary" />
          <div className="text-xs leading-relaxed text-saathi-primary">
            <div className="font-display text-sm font-bold">Healthy Gamification Guardrails</div>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-saathi-ink-muted">
              <li>Duplicate rewards are blocked automatically once a mission is completed.</li>
              <li>Points celebrate habit effort (meals, walking, check-ins) — never extreme targets.</li>
              <li>Pausing for a busy day keeps your past achievements completely safe.</li>
            </ul>
          </div>
        </section>
      </div>

      {/* Featured Family Challenge */}
      <FamilyChallengeCard />

      {/* Scope Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ['all', 'All Missions'],
            ['daily', 'Daily Missions'],
            ['weekly', 'Weekly Challenges'],
            ['monthly', 'Monthly Milestones'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setScopeTab(key)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              scopeTab === key
                ? 'bg-saathi-primary text-white'
                : 'border border-saathi-border bg-saathi-white text-saathi-ink-muted hover:text-saathi-primary'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Missions Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {filteredMissions.map((m) => {
          const progressPct = Math.min(100, pct(m.progressCurrent, m.progressTarget))
          return (
            <div
              key={m.id}
              className={`flex flex-col justify-between rounded-2xl border p-5 shadow-xs transition ${
                m.completed
                  ? 'border-saathi-secondary/30 bg-saathi-accent/30'
                  : 'border-saathi-border bg-saathi-white'
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge tone={m.scope === 'daily' ? 'teal' : m.scope === 'weekly' ? 'navy' : 'neutral'}>
                      {m.scope}
                    </Badge>
                    <Badge tone="mint">+{m.points} pts</Badge>
                  </div>
                  <span className="text-[11px] font-medium text-saathi-ink-subtle">
                    {m.rewardNote}
                  </span>
                </div>

                <h3 className="mt-3 font-display text-base font-bold text-saathi-primary">
                  {m.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-saathi-ink-muted">
                  {m.description}
                </p>

                <div className="mt-4">
                  <div className="mb-1 flex justify-between text-[11px] font-medium text-saathi-ink-subtle tabular-nums">
                    <span>
                      Progress: {Math.min(m.progressCurrent, m.progressTarget).toLocaleString('en-IN')}{' '}
                      / {m.progressTarget.toLocaleString('en-IN')} {m.unit}
                    </span>
                    <span>{progressPct}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-saathi-surface-alt">
                    <div
                      className="h-full rounded-full bg-saathi-secondary transition-all duration-500"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-end gap-2">
                {!m.joined && !m.completed && (
                  <button
                    type="button"
                    onClick={() => joinMission(m.id)}
                    className="rounded-xl border border-saathi-secondary/35 bg-saathi-white px-3.5 py-2 text-xs font-semibold text-saathi-secondary hover:bg-saathi-accent/40"
                  >
                    Join challenge
                  </button>
                )}
                <button
                  type="button"
                  disabled={m.completed}
                  onClick={() => completeMission(m.id)}
                  className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                    m.completed
                      ? 'inline-flex cursor-default items-center gap-1.5 bg-saathi-secondary/15 text-saathi-secondary'
                      : 'bg-saathi-secondary text-white hover:bg-saathi-secondary/90'
                  }`}
                >
                  {m.completed ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Completed (Reward claimed)
                    </>
                  ) : (
                    'Mark Complete'
                  )}
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Achievement Badges */}
      <section className="rounded-2xl border border-saathi-border bg-saathi-white p-5 shadow-xs sm:p-6">
        <h2 className="mb-4 font-display text-base font-bold text-saathi-primary">
          Achievement History
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map((a) => (
            <div
              key={a.id}
              className={`flex items-start gap-3 rounded-xl border p-3.5 ${
                a.earned
                  ? 'border-saathi-secondary/20 bg-saathi-accent/30'
                  : 'border-dashed border-saathi-border bg-saathi-background/60 opacity-75'
              }`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  a.earned
                    ? 'bg-saathi-secondary text-white'
                    : 'bg-saathi-surface-alt text-saathi-ink-subtle'
                }`}
              >
                <Award className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-saathi-primary">{a.title}</div>
                <p className="mt-0.5 text-[11px] text-saathi-ink-muted">{a.description}</p>
                <div className="mt-1 text-[10px] font-semibold text-saathi-secondary">
                  {a.earned ? `Earned in Month ${a.earnedMonth}` : 'In progress'}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
