import { useMemo, useState } from 'react'
import {
  Activity,
  BellRing,
  CalendarCheck2,
  Clock,
  Droplets,
  HeartHandshake,
  RefreshCw,
  ShieldCheck,
  Target,
  Upload,
  Users,
  Utensils,
} from 'lucide-react'
import {
  Bar,
  BarChart,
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
import type { ClinicSegment } from '../types/saathi'
import {
  computeMonthlyTrends,
  computePopulationMetrics,
  pct,
} from '../utils/metrics'
import { Badge } from '../components/common/Badge'
import { StatCard } from '../components/common/StatCard'
import { DataImportModal } from '../components/analytics/DataImportModal'

type CohortKey = 'all' | 'm1_2' | 'm3_4' | 'm5_8' | 'm9_12'
type DateRangeKey = 'all' | 'last_6' | 'last_3'

export function AnalyticsPage() {
  const { patients } = useSaathi()

  const [cohort, setCohort] = useState<CohortKey>('all')
  const [clinic, setClinic] = useState<'All' | ClinicSegment>('All')
  const [dateRange, setDateRange] = useState<DateRangeKey>('all')
  const [importOpen, setImportOpen] = useState(false)

  const filteredPatients = useMemo(() => {
    return patients.filter((p) => {
      if (clinic !== 'All' && p.clinicSegment !== clinic) return false
      if (cohort === 'm1_2' && !(p.currentMonth >= 1 && p.currentMonth <= 2)) return false
      if (cohort === 'm3_4' && !(p.currentMonth >= 3 && p.currentMonth <= 4)) return false
      if (cohort === 'm5_8' && !(p.currentMonth >= 5 && p.currentMonth <= 8)) return false
      if (cohort === 'm9_12' && !(p.currentMonth >= 9 && p.currentMonth <= 12)) return false
      return true
    })
  }, [patients, cohort, clinic])

  const kpis = useMemo(() => computePopulationMetrics(filteredPatients), [filteredPatients])

  const trends = useMemo(() => {
    const all = computeMonthlyTrends(filteredPatients).filter((t) => t.enrolledCount > 0)
    if (dateRange === 'last_6') return all.slice(-6)
    if (dateRange === 'last_3') return all.slice(-3)
    return all
  }, [filteredPatients, dateRange])

  const segmentBreakdown = useMemo(() => {
    const segments = ['Consistent', 'Improving', 'Declining', 'Inactive'] as const
    return segments.map((seg) => {
      const subset = filteredPatients.filter((p) => p.engagementSegment === seg)
      return {
        segment: seg,
        count: subset.length,
        share: pct(subset.length, filteredPatients.length),
      }
    })
  }, [filteredPatients])

  const cohortComparison = useMemo(() => {
    const bands: Array<{ label: string; min: number; max: number }> = [
      { label: 'M1–2 Discover', min: 1, max: 2 },
      { label: 'M3–4 Build', min: 3, max: 4 },
      { label: 'M5–8 Sustain', min: 5, max: 8 },
      { label: 'M9–12 Own', min: 9, max: 12 },
    ]
    return bands.map((b) => {
      const pool = patients.filter(
        (p) =>
          (clinic === 'All' || p.clinicSegment === clinic) &&
          p.currentMonth >= b.min &&
          p.currentMonth <= b.max,
      )
      const m = computePopulationMetrics(pool)
      return {
        cohort: b.label,
        engagementRate: m.meaningfulEngagementRate,
        mealAdherence: m.mealLoggingAdherence,
        glucoseAdherence: m.glucoseLoggingAdherence,
        count: pool.length,
      }
    })
  }, [patients, clinic])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge tone="navy">CONNECT · Product Analytics</Badge>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-saathi-primary">
            Product Analytics
          </h1>
          <p className="mt-1 text-sm text-saathi-ink-muted">
            All metrics are calculated live from the {filteredPatients.length} matching fictional patients using exact denominators — simple app opens never count as meaningful engagement.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setImportOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-saathi-primary px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-saathi-primary/90"
        >
          <Upload className="h-3.5 w-3.5 text-saathi-accent" />
          Import CSV / JSON
        </button>
      </div>

      {/* Filters Bar */}
      <section className="flex flex-wrap items-center gap-3 rounded-2xl border border-saathi-border bg-saathi-white px-4 py-3 shadow-xs">
        <div className="flex items-center gap-2">
          <label htmlFor="cohort-filter" className="text-[11px] font-semibold uppercase tracking-wide text-saathi-ink-subtle">
            Cohort
          </label>
          <select
            id="cohort-filter"
            value={cohort}
            onChange={(e) => setCohort(e.target.value as CohortKey)}
            className="rounded-xl border border-saathi-border bg-saathi-background px-3 py-1.5 text-xs font-medium text-saathi-primary"
          >
            <option value="all">All programme months</option>
            <option value="m1_2">Months 1–2 (Discover)</option>
            <option value="m3_4">Months 3–4 (Build)</option>
            <option value="m5_8">Months 5–8 (Sustain)</option>
            <option value="m9_12">Months 9–12 (Own)</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="clinic-filter" className="text-[11px] font-semibold uppercase tracking-wide text-saathi-ink-subtle">
            Segment
          </label>
          <select
            id="clinic-filter"
            value={clinic}
            onChange={(e) => setClinic(e.target.value as 'All' | ClinicSegment)}
            className="rounded-xl border border-saathi-border bg-saathi-background px-3 py-1.5 text-xs font-medium text-saathi-primary"
          >
            <option value="All">All clinic segments</option>
            <option value="Metro West">Metro West</option>
            <option value="Metro East">Metro East</option>
            <option value="South Hub">South Hub</option>
            <option value="North Clinic">North Clinic</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="range-filter" className="text-[11px] font-semibold uppercase tracking-wide text-saathi-ink-subtle">
            Date window
          </label>
          <select
            id="range-filter"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as DateRangeKey)}
            className="rounded-xl border border-saathi-border bg-saathi-background px-3 py-1.5 text-xs font-medium text-saathi-primary"
          >
            <option value="all">Full 12 months</option>
            <option value="last_6">Last 6 months</option>
            <option value="last_3">Last 3 months</option>
          </select>
        </div>

        <span className="ml-auto text-xs font-medium text-saathi-ink-muted">
          Filtered cohort: <strong className="text-saathi-primary">{filteredPatients.length}</strong>{' '}
          patients
        </span>
      </section>

      {/* North Star Banner */}
      <section className="rounded-2xl bg-saathi-primary p-6 text-saathi-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-2xl">
            <Badge tone="mint">NORTH STAR METRIC</Badge>
            <h2 className="mt-2 font-display text-xl font-bold sm:text-2xl">
              Monthly Meaningful Engagement Rate
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-white/80 sm:text-sm">
              Percentage of enrolled patients completing meaningful care-plan activities on{' '}
              <strong>at least 8 distinct days</strong> during a calendar month. Simple app opens are excluded.
            </p>
          </div>
          <div className="text-left sm:text-right">
            <div className="font-display text-5xl font-bold tracking-tight text-saathi-accent tabular-nums">
              {kpis.meaningfulEngagementRate}%
            </div>
            <div className="mt-1 text-xs text-white/75 tabular-nums">
              {kpis.monthlyMeaningfullyEngaged} / {kpis.totalEnrolled} enrolled patients
            </div>
          </div>
        </div>
      </section>

      {/* Supporting 10 KPIs with exact denominators */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          label="Monthly Active Users"
          value={kpis.mauCount}
          subtitle={`${pct(kpis.mauCount, kpis.totalEnrolled)}% of enrolled`}
          icon={<Users className="h-4 w-4" />}
        />
        <StatCard
          label="Meaningful Active Days"
          value={kpis.avgMeaningfulActiveDays}
          subtitle="Avg days / patient (current mo)"
          icon={<CalendarCheck2 className="h-4 w-4" />}
        />
        <StatCard
          label="Meal Logging Adherence"
          value={`${kpis.mealLoggingAdherence}%`}
          subtitle={`${kpis.mealLoggedTotal.toLocaleString('en-IN')}/${kpis.mealExpectedTotal.toLocaleString('en-IN')} expected`}
          icon={<Utensils className="h-4 w-4" />}
        />
        <StatCard
          label="Scheduled Glucose Adherence"
          value={`${kpis.glucoseLoggingAdherence}%`}
          subtitle={`${kpis.glucoseLoggedTotal}/${kpis.glucoseScheduledTotal} scheduled readings`}
          icon={<Droplets className="h-4 w-4" />}
        />
        <StatCard
          label="Mission Completion Rate"
          value={`${kpis.missionCompletionRate}%`}
          subtitle={`${kpis.missionsCompletedTotal}/${kpis.missionsTotal} missions`}
          icon={<Target className="h-4 w-4" />}
        />
        <StatCard
          label="Nudge-to-Action Conversion"
          value={`${kpis.nudgeConversionRate}%`}
          subtitle={`${kpis.notificationsActed}/${kpis.notificationsDelivered} delivered nudges`}
          icon={<BellRing className="h-4 w-4" />}
        />
        <StatCard
          label="30-Day Retention"
          value={`${kpis.retention30dRate}%`}
          subtitle={`${kpis.retained30dCount}/${kpis.totalEnrolled} retained`}
          icon={<Activity className="h-4 w-4" />}
        />
        <StatCard
          label="Family Participation Rate"
          value={`${kpis.familyParticipationRate}%`}
          subtitle={`${kpis.familyParticipatingCount}/${kpis.totalEnrolled} with caregiver`}
          icon={<HeartHandshake className="h-4 w-4" />}
        />
        <StatCard
          label="Follow-up Within 48h"
          value={`${kpis.followUp48hRate}%`}
          subtitle={`${kpis.followUpCompletedWithin48h}/${kpis.eligibleFollowUps} eligible follow-ups`}
          icon={<Clock className="h-4 w-4" />}
        />
        <StatCard
          label="Programme Renewal Rate"
          value={`${kpis.programmeRenewalRate}%`}
          subtitle={`${kpis.renewedCount}/${kpis.renewalEligibleCount} enrolled`}
          icon={<RefreshCw className="h-4 w-4" />}
        />
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-saathi-border bg-saathi-white p-5 shadow-xs sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-saathi-primary">
                Meaningful Engagement &amp; Adherence Trend
              </h2>
              <p className="text-xs text-saathi-ink-subtle">
                Monthly percentages across enrolled patients. Amber band marks Month 7 sensor window.
              </p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trends} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#627D98' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#627D98' }} axisLine={false} tickLine={false} />
                <ReferenceArea x1="M7" x2="M7" fill="#FEF3C7" fillOpacity={0.7} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 12 }} />
                <Line
                  type="monotone"
                  dataKey="meaningfulEngagementRate"
                  name="Meaningful Engagement (%)"
                  stroke="#102A43"
                  strokeWidth={2.5}
                  isAnimationActive={false}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="mealAdherence"
                  name="Meal Adherence (%)"
                  stroke="#167D78"
                  strokeWidth={2}
                  isAnimationActive={false}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="nudgeConversion"
                  name="Nudge Conversion (%)"
                  stroke="#486581"
                  strokeDasharray="4 4"
                  strokeWidth={1.8}
                  isAnimationActive={false}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl border border-saathi-border bg-saathi-white p-5 shadow-xs sm:p-6">
          <h2 className="font-display text-base font-bold text-saathi-primary">
            Stage Cohort Comparison
          </h2>
          <p className="mb-4 text-xs text-saathi-ink-subtle">
            Compares Discover, Build, Sustain, and Own cohorts inside the selected clinic segment.
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cohortComparison} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="cohort" tick={{ fontSize: 11, fill: '#627D98' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#627D98' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 12 }} />
                <Bar
                  dataKey="engagementRate"
                  name="Meaningful Engagement (%)"
                  fill="#102A43"
                  isAnimationActive={false}
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="mealAdherence"
                  name="Meal Adherence (%)"
                  fill="#167D78"
                  isAnimationActive={false}
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="glucoseAdherence"
                  name="Scheduled Glucose (%)"
                  fill="#9FD1C6"
                  isAnimationActive={false}
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Segment Mix & Denominator Audit */}
      <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
        <section className="rounded-2xl border border-saathi-border bg-saathi-white p-5 shadow-xs">
          <h2 className="mb-4 font-display text-sm font-bold text-saathi-primary">
            Population Segment Mix
          </h2>
          <div className="space-y-3">
            {segmentBreakdown.map((s) => (
              <div key={s.segment}>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="font-semibold text-saathi-primary">{s.segment}</span>
                  <span className="font-bold tabular-nums text-saathi-ink-muted">
                    {s.count} ({s.share}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-saathi-surface-alt">
                  <div
                    className={`h-full rounded-full ${
                      s.segment === 'Consistent'
                        ? 'bg-saathi-secondary'
                        : s.segment === 'Improving'
                          ? 'bg-saathi-primary'
                          : s.segment === 'Declining'
                            ? 'bg-amber-500'
                            : 'bg-rose-500'
                    }`}
                    style={{ width: `${s.share}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-saathi-secondary/20 bg-saathi-accent/35 p-5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-saathi-secondary" />
            <h2 className="font-display text-sm font-bold text-saathi-primary">
              Metric Definition &amp; Denominator Audit
            </h2>
          </div>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-saathi-primary/90">
            <li>
              <strong>Meaningful Engagement Rate:</strong> Enrolled patients with ≥ 8 distinct meaningful care-plan activity days in the calendar month ÷ total enrolled ({kpis.totalEnrolled}). App opens alone are excluded.
            </li>
            <li>
              <strong>Scheduled Glucose Logging Adherence:</strong> Completed readings ÷ total <em>scheduled</em> readings ({kpis.glucoseScheduledTotal}) — never assuming continuous sensors exist.
            </li>
            <li>
              <strong>Nudge-to-Action Conversion:</strong> Acted notifications ({kpis.notificationsActed}) ÷ delivered notifications ({kpis.notificationsDelivered}).
            </li>
            <li>
              <strong>Follow-up Completion (48h):</strong> Completed within 48h ({kpis.followUpCompletedWithin48h}) ÷ eligible follow-ups ({kpis.eligibleFollowUps}).
            </li>
          </ul>
        </section>
      </div>

      <DataImportModal open={importOpen} onClose={() => setImportOpen(false)} />
    </div>
  )
}
