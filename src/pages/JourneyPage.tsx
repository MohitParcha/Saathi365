import { useState } from 'react'
import {
  Activity,
  Award,
  CalendarDays,
  CheckCircle2,
  Droplets,
  Info,
  Sparkles,
  Target,
  Utensils,
} from 'lucide-react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useSaathi } from '../context/SaathiContext'
import { pct } from '../utils/metrics'
import { Badge } from '../components/common/Badge'
import { YearInReviewModal } from '../components/journey/YearInReviewModal'

const STAGES = [
  { name: 'Discover', months: 'Months 1–2', range: [1, 2], summary: 'Build awareness and baseline habits' },
  { name: 'Build', months: 'Months 3–4', range: [3, 4], summary: 'Establish meal & walking rhythms' },
  { name: 'Sustain', months: 'Months 5–8', range: [5, 8], summary: 'Maintain habits without a sensor' },
  { name: 'Own', months: 'Months 9–12', range: [9, 12], summary: 'Long-term independent care' },
] as const

export function JourneyPage() {
  const { primaryPatient, achievements } = useSaathi()
  const [selectedMonth, setSelectedMonth] = useState<number>(primaryPatient.currentMonth)
  const [reviewOpen, setReviewOpen] = useState(false)

  const monthData =
    primaryPatient.monthlyHistory.find((m) => m.month === selectedMonth) ??
    primaryPatient.monthlyHistory[7]

  const chartData = primaryPatient.monthlyHistory
    .filter((m) => !m.isUpcoming)
    .map((m) => ({
      name: `M${m.month}`,
      score: m.engagementScore,
      activeDays: m.activeDays,
    }))

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge tone="mint">ACT · Longitudinal Care Journey</Badge>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-saathi-primary">
            My 365-Day Journey
          </h1>
          <p className="mt-1 text-sm text-saathi-ink-muted">
            Track all 12 months across Discover, Build, Sustain, and Own. Month 8 is your current stage.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setReviewOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-saathi-primary px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-saathi-primary/90"
        >
          <Sparkles className="h-4 w-4 text-saathi-accent" />
          Open Year-in-Review
        </button>
      </div>

      {/* Sensor clarification banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-saathi-secondary/20 bg-saathi-accent/45 px-4 py-3 text-xs text-saathi-primary">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-saathi-secondary" />
        <p className="leading-relaxed">
          <strong>Intermittent sensor programme:</strong> Only brief 14-day sensor windows are used (including the <strong>Month 7 second 14-day sensor experience</strong>). Months 2–6 and Month 8+ rely on self-guided routines, scheduled readings, and contextual support — not continuous sensor data.
        </p>
      </div>

      {/* 4 Stage Summary Cards */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {STAGES.map((stage) => {
          const isCurrent =
            primaryPatient.currentMonth >= stage.range[0] &&
            primaryPatient.currentMonth <= stage.range[1]
          return (
            <div
              key={stage.name}
              className={`rounded-2xl border p-4 ${
                isCurrent
                  ? 'border-saathi-secondary bg-saathi-accent/40 shadow-xs'
                  : 'border-saathi-border bg-saathi-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-sm font-bold text-saathi-primary">
                  {stage.name}
                </span>
                <Badge tone={isCurrent ? 'teal' : 'neutral'}>
                  {isCurrent ? 'Current' : stage.months}
                </Badge>
              </div>
              <div className="mt-1 text-[11px] font-medium text-saathi-secondary">
                {stage.months}
              </div>
              <p className="mt-1 text-xs text-saathi-ink-muted">{stage.summary}</p>
            </div>
          )
        })}
      </div>

      {/* Interactive 12-Month Timeline */}
      <section className="rounded-2xl border border-saathi-border bg-saathi-white p-5 shadow-xs sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-saathi-primary">
            12-Month Timeline
          </h2>
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-saathi-ink-subtle">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-saathi-secondary" />
              Current (Month 8)
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              Month 7 (2nd 14-day sensor)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-12">
          {primaryPatient.monthlyHistory.map((m) => {
            const isSelected = m.month === selectedMonth
            const isCurrent = m.month === primaryPatient.currentMonth
            return (
              <button
                key={m.month}
                type="button"
                onClick={() => setSelectedMonth(m.month)}
                className={`relative flex flex-col items-center rounded-xl border px-2 py-3 text-center transition ${
                  isSelected
                    ? 'border-saathi-primary bg-saathi-primary text-white shadow-sm'
                    : m.isSensorWindow
                      ? 'border-amber-300 bg-saathi-amber-bg/70 text-saathi-primary hover:border-amber-400'
                      : isCurrent
                        ? 'border-saathi-secondary bg-saathi-accent text-saathi-primary'
                        : m.isUpcoming
                          ? 'border-dashed border-saathi-border bg-saathi-background text-saathi-ink-subtle hover:border-saathi-secondary/40'
                          : 'border-saathi-border bg-saathi-background/60 text-saathi-primary hover:border-saathi-secondary/40'
                }`}
              >
                <span className="text-[10px] font-semibold uppercase tracking-wide opacity-80">
                  M{m.month}
                </span>
                <span className="mt-1 font-display text-sm font-bold tabular-nums">
                  {m.isUpcoming ? '—' : m.activeDays}
                </span>
                <span className="text-[9px] opacity-75">
                  {m.isUpcoming ? 'Planned' : 'days'}
                </span>
                {m.isSensorWindow && (
                  <span
                    className={`mt-1 rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                      isSelected ? 'bg-amber-300 text-saathi-primary' : 'bg-amber-200 text-amber-900'
                    }`}
                  >
                    14d Sensor
                  </span>
                )}
                {isCurrent && !m.isSensorWindow && (
                  <span
                    className={`mt-1 rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                      isSelected ? 'bg-saathi-accent text-saathi-primary' : 'bg-saathi-secondary text-white'
                    }`}
                  >
                    Now
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </section>

      {/* Selected Month Details + Longitudinal Trend */}
      <div className="grid gap-6 xl:grid-cols-[1.15fr_1fr]">
        <section className="rounded-2xl border border-saathi-border bg-saathi-white p-5 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-lg font-bold text-saathi-primary">
                  Month {monthData.month} · {monthData.calendarLabel}
                </h2>
                <Badge tone={monthData.month === 8 ? 'teal' : 'neutral'}>{monthData.stage}</Badge>
                {monthData.isSensorWindow && (
                  <Badge tone="amber">2nd 14-day sensor experience</Badge>
                )}
                {monthData.isUpcoming && <Badge tone="neutral">Upcoming</Badge>}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-saathi-ink-muted">{monthData.note}</p>
            </div>
            {!monthData.isUpcoming && (
              <div className="rounded-xl bg-saathi-accent/55 px-3 py-1.5 text-right">
                <div className="text-[10px] font-medium text-saathi-ink-muted">Score</div>
                <div className="font-display text-lg font-bold text-saathi-primary tabular-nums">
                  {monthData.engagementScore}/100
                </div>
              </div>
            )}
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-saathi-border bg-saathi-background p-3.5">
              <CalendarDays className="h-4 w-4 text-saathi-secondary" />
              <div className="mt-2 font-display text-xl font-bold text-saathi-primary tabular-nums">
                {monthData.isUpcoming ? '—' : `${monthData.activeDays} days`}
              </div>
              <div className="text-[11px] text-saathi-ink-subtle">Active days</div>
            </div>
            <div className="rounded-xl border border-saathi-border bg-saathi-background p-3.5">
              <Utensils className="h-4 w-4 text-saathi-secondary" />
              <div className="mt-2 font-display text-xl font-bold text-saathi-primary tabular-nums">
                {monthData.isUpcoming
                  ? '—'
                  : `${monthData.mealsRecorded}/${monthData.mealsExpected}`}
              </div>
              <div className="text-[11px] text-saathi-ink-subtle">Meals recorded</div>
            </div>
            <div className="rounded-xl border border-saathi-border bg-saathi-background p-3.5">
              <Droplets className="h-4 w-4 text-saathi-secondary" />
              <div className="mt-2 font-display text-xl font-bold text-saathi-primary tabular-nums">
                {monthData.isUpcoming
                  ? `0/${monthData.scheduledGlucoseTotal}`
                  : `${monthData.scheduledGlucoseLogged}/${monthData.scheduledGlucoseTotal}`}
              </div>
              <div className="text-[11px] text-saathi-ink-subtle">Scheduled glucose readings</div>
            </div>
            <div className="rounded-xl border border-saathi-border bg-saathi-background p-3.5">
              <Activity className="h-4 w-4 text-saathi-secondary" />
              <div className="mt-2 font-display text-xl font-bold text-saathi-primary tabular-nums">
                {monthData.isUpcoming ? '—' : `${monthData.activityProgressPct}%`}
              </div>
              <div className="text-[11px] text-saathi-ink-subtle">
                {monthData.isUpcoming
                  ? 'Activity progress'
                  : `${monthData.avgDailySteps.toLocaleString('en-IN')} avg steps`}
              </div>
            </div>
            <div className="rounded-xl border border-saathi-border bg-saathi-background p-3.5">
              <Target className="h-4 w-4 text-saathi-secondary" />
              <div className="mt-2 font-display text-xl font-bold text-saathi-primary tabular-nums">
                {monthData.isUpcoming
                  ? '—'
                  : `${monthData.missionsCompleted}/${monthData.missionsTotal}`}
              </div>
              <div className="text-[11px] text-saathi-ink-subtle">
                Missions ({pct(monthData.missionsCompleted, monthData.missionsTotal)}%)
              </div>
            </div>
            <div className="rounded-xl border border-saathi-border bg-saathi-background p-3.5">
              <Award className="h-4 w-4 text-saathi-secondary" />
              <div className="mt-2 font-display text-xl font-bold text-saathi-primary tabular-nums">
                {monthData.achievements.length}
              </div>
              <div className="text-[11px] text-saathi-ink-subtle">Month achievements</div>
            </div>
          </div>

          {monthData.achievements.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {monthData.achievements.map((ach) => (
                <Badge key={ach} tone="mint">
                  <CheckCircle2 className="h-3 w-3" />
                  {ach}
                </Badge>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-saathi-border bg-saathi-white p-5 shadow-xs sm:p-6">
          <h2 className="font-display text-base font-bold text-saathi-primary">
            Engagement Score Over Time
          </h2>
          <p className="mb-4 text-xs text-saathi-ink-subtle">
            Shaded band highlights Month 7&apos;s 14-day sensor check-in window.
          </p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#627D98' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#627D98' }} axisLine={false} tickLine={false} />
                <ReferenceArea x1="M7" x2="M7" fill="#FEF3C7" fillOpacity={0.7} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 12 }} />
                <Line
                  type="monotone"
                  dataKey="score"
                  name="Engagement Score"
                  stroke="#167D78"
                  strokeWidth={2.5}
                  isAnimationActive={false}
                  dot={{ r: 4, fill: '#102A43' }}
                  activeDot={{ r: 6, fill: '#167D78' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Milestones Gallery */}
      <section className="rounded-2xl border border-saathi-border bg-saathi-white p-5 shadow-xs sm:p-6">
        <h2 className="mb-4 font-display text-base font-bold text-saathi-primary">
          Programme Achievements
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map((a) => (
            <div
              key={a.id}
              className={`flex items-start gap-3 rounded-xl border p-4 ${
                a.earned
                  ? 'border-saathi-secondary/25 bg-saathi-accent/30'
                  : 'border-dashed border-saathi-border bg-saathi-background/70'
              }`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  a.earned ? 'bg-saathi-secondary text-white' : 'bg-saathi-surface-alt text-saathi-ink-subtle'
                }`}
              >
                <Award className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-saathi-primary">{a.title}</div>
                <p className="mt-0.5 text-[11px] text-saathi-ink-muted">{a.description}</p>
                <div className="mt-1 text-[10px] font-semibold text-saathi-secondary">
                  {a.earned ? `Unlocked · Month ${a.earnedMonth}` : 'Upcoming milestone'}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <YearInReviewModal
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        patient={primaryPatient}
        achievements={achievements}
      />
    </div>
  )
}
