import { useMemo, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Search,
  Target,
  TrendingDown,
  Users,
  Utensils,
} from 'lucide-react'
import { useSaathi } from '../context/SaathiContext'
import type { ClinicSegment, EngagementSegment, FollowUpStatus } from '../types/saathi'
import {
  computePopulationMetrics,
  getPatientCurrentMonthRecord,
  getPatientEngagementScore,
} from '../utils/metrics'
import { formatShortDate } from '../utils/format'
import { Badge, type BadgeTone } from '../components/common/Badge'
import { StatCard } from '../components/common/StatCard'
import { EmptyState } from '../components/common/EmptyState'
import { PatientDetailDrawer } from '../components/care-team/PatientDetailDrawer'

function segmentTone(seg: EngagementSegment): BadgeTone {
  if (seg === 'Consistent') return 'mint'
  if (seg === 'Improving') return 'teal'
  if (seg === 'Declining') return 'amber'
  return 'rose'
}

function followUpTone(status: FollowUpStatus): BadgeTone {
  if (status === 'Completed') return 'mint'
  if (status === 'In Progress') return 'amber'
  if (status === 'Pending') return 'rose'
  return 'neutral'
}

export function CareTeamPage() {
  const { patients, activeCareTeamPatientId, setActiveCareTeamPatientId } = useSaathi()

  const [search, setSearch] = useState('')
  const [segmentFilter, setSegmentFilter] = useState<'All' | EngagementSegment>('All')
  const [followUpFilter, setFollowUpFilter] = useState<'All' | FollowUpStatus>('All')
  const [clinicFilter, setClinicFilter] = useState<'All' | ClinicSegment>('All')
  const [viewMode, setViewMode] = useState<'all' | 'pending'>('all')
  const [sortBy, setSortBy] = useState<'priority' | 'score_asc' | 'score_desc' | 'name'>('priority')

  const kpis = useMemo(() => computePopulationMetrics(patients), [patients])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = patients.filter((p) => {
      if (q && !p.name.toLowerCase().includes(q) && !p.id.toLowerCase().includes(q)) return false
      if (segmentFilter !== 'All' && p.engagementSegment !== segmentFilter) return false
      if (followUpFilter !== 'All' && p.followUpStatus !== followUpFilter) return false
      if (clinicFilter !== 'All' && p.clinicSegment !== clinicFilter) return false
      if (viewMode === 'pending' && p.followUpStatus !== 'Pending' && p.followUpStatus !== 'In Progress') {
        return false
      }
      return true
    })

    const rank = (s: FollowUpStatus) =>
      s === 'Pending' ? 0 : s === 'In Progress' ? 1 : s === 'Completed' ? 2 : 3

    return [...list].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name)
      if (sortBy === 'score_asc') return getPatientEngagementScore(a) - getPatientEngagementScore(b)
      if (sortBy === 'score_desc') return getPatientEngagementScore(b) - getPatientEngagementScore(a)
      // Priority sort keeps showcase patients easy to inspect alongside pending queue
      const ra = rank(a.followUpStatus)
      const rb = rank(b.followUpStatus)
      if (ra !== rb) return ra - rb
      return a.id.localeCompare(b.id)
    })
  }, [patients, search, segmentFilter, followUpFilter, clinicFilter, viewMode, sortBy])

  const activePatient = useMemo(
    () => patients.find((p) => p.id === activeCareTeamPatientId) ?? null,
    [patients, activeCareTeamPatientId],
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge tone="navy">CONNECT · Care Management Platform</Badge>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-saathi-primary">
            Care Team Dashboard
          </h1>
          <p className="mt-1 text-sm text-saathi-ink-muted">
            Monitor engagement across {kpis.totalEnrolled} fictional patients and prioritise supportive follow-ups — indicators are behavioural, not clinical risk scores.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-saathi-border bg-saathi-white p-1">
          <button
            type="button"
            onClick={() => setViewMode('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              viewMode === 'all' ? 'bg-saathi-primary text-white' : 'text-saathi-ink-muted hover:text-saathi-primary'
            }`}
          >
            All Patients ({patients.length})
          </button>
          <button
            type="button"
            onClick={() => setViewMode('pending')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              viewMode === 'pending' ? 'bg-saathi-secondary text-white' : 'text-saathi-ink-muted hover:text-saathi-primary'
            }`}
          >
            Pending Follow-ups ({kpis.requiringFollowUp})
          </button>
        </div>
      </div>

      {/* 8 KPI Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Enrolled Patients"
          value={kpis.totalEnrolled}
          subtitle="Active fictional cohort"
          icon={<Users className="h-4 w-4" />}
        />
        <StatCard
          label="Monthly Meaningfully Engaged"
          value={kpis.monthlyMeaningfullyEngaged}
          subtitle="≥ 8 distinct active days"
          icon={<Activity className="h-4 w-4" />}
        />
        <StatCard
          highlight
          label="Meaningful Engagement Rate"
          value={`${kpis.meaningfulEngagementRate}%`}
          subtitle={`${kpis.monthlyMeaningfullyEngaged}/${kpis.totalEnrolled} enrolled`}
          icon={<Target className="h-4 w-4" />}
        />
        <StatCard
          label="Declining / Inactive"
          value={kpis.decliningCount}
          subtitle="Need proactive support"
          trendTone="negative"
          icon={<TrendingDown className="h-4 w-4" />}
        />
        <StatCard
          label="Requiring Follow-up"
          value={kpis.requiringFollowUp}
          subtitle="Pending or In Progress"
          icon={<AlertTriangle className="h-4 w-4" />}
          onClick={() => setViewMode('pending')}
        />
        <StatCard
          label="Completed Follow-ups"
          value={kpis.completedFollowUps}
          subtitle={`${kpis.followUp48hRate}% within 48h (${kpis.followUpCompletedWithin48h}/${kpis.eligibleFollowUps})`}
          icon={<CheckCircle2 className="h-4 w-4" />}
        />
        <StatCard
          label="Avg Meal Logging Adherence"
          value={`${kpis.mealLoggingAdherence}%`}
          subtitle={`${kpis.mealLoggedTotal.toLocaleString('en-IN')}/${kpis.mealExpectedTotal.toLocaleString('en-IN')} meals`}
          icon={<Utensils className="h-4 w-4" />}
        />
        <StatCard
          label="Avg Mission Completion"
          value={`${kpis.missionCompletionRate}%`}
          subtitle={`${kpis.missionsCompletedTotal.toLocaleString('en-IN')}/${kpis.missionsTotal.toLocaleString('en-IN')} missions`}
          icon={<ClipboardList className="h-4 w-4" />}
        />
      </div>

      {/* Quick Spotlight Chips for Named Showcase Patients */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-saathi-border bg-saathi-white px-4 py-3 text-xs">
        <span className="font-semibold text-saathi-ink-muted">Quick open:</span>
        {['P001', 'P002', 'P003', 'P004'].map((id) => {
          const p = patients.find((x) => x.id === id)
          if (!p) return null
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveCareTeamPatientId(p.id)}
              className="inline-flex items-center gap-1.5 rounded-full border border-saathi-border bg-saathi-background px-3 py-1 font-medium text-saathi-primary transition hover:border-saathi-secondary hover:bg-saathi-accent/40"
            >
              <span>{p.name}</span>
              <Badge tone={segmentTone(p.engagementSegment)} className="px-1.5 py-0 text-[10px]">
                {p.engagementSegment}
              </Badge>
            </button>
          )
        })}
      </div>

      {/* Filters Toolbar */}
      <section className="rounded-2xl border border-saathi-border bg-saathi-white p-4 shadow-xs">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-[1.5fr_0.9fr_1fr_1.45fr]">
          <div className="relative lg:col-span-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-saathi-ink-subtle" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search patient ID or name (e.g. Amit, P002)..."
              className="w-full rounded-xl border border-saathi-border bg-saathi-background py-2 pr-3 pl-9 text-xs font-medium text-saathi-primary placeholder:text-saathi-ink-subtle focus:border-saathi-secondary focus:bg-saathi-white focus:outline-none focus:ring-2 focus:ring-saathi-secondary/20"
            />
          </div>

          <select
            value={segmentFilter}
            onChange={(e) => setSegmentFilter(e.target.value as 'All' | EngagementSegment)}
            className="rounded-xl border border-saathi-border bg-saathi-background px-3 py-2 text-xs font-medium text-saathi-primary"
          >
            <option value="All">All segments</option>
            <option value="Consistent">Consistent</option>
            <option value="Improving">Improving</option>
            <option value="Declining">Declining</option>
            <option value="Inactive">Inactive</option>
          </select>

          <select
            value={followUpFilter}
            onChange={(e) => setFollowUpFilter(e.target.value as 'All' | FollowUpStatus)}
            className="rounded-xl border border-saathi-border bg-saathi-background px-3 py-2 text-xs font-medium text-saathi-primary"
          >
            <option value="All">All follow-up statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="None">None</option>
          </select>

          <div className="flex gap-2">
            <select
              value={clinicFilter}
              onChange={(e) => setClinicFilter(e.target.value as 'All' | ClinicSegment)}
              className="w-1/2 rounded-xl border border-saathi-border bg-saathi-background px-2 py-2 text-xs font-medium text-saathi-primary"
            >
              <option value="All">All clinics</option>
              <option value="Metro West">Metro West</option>
              <option value="Metro East">Metro East</option>
              <option value="South Hub">South Hub</option>
              <option value="North Clinic">North Clinic</option>
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-1/2 rounded-xl border border-saathi-border bg-saathi-background px-2 py-2 text-xs font-medium text-saathi-primary"
            >
              <option value="priority">Sort: Priority</option>
              <option value="score_asc">Score: Low→High</option>
              <option value="score_desc">Score: High→Low</option>
              <option value="name">Name: A→Z</option>
            </select>
          </div>
        </div>
      </section>

      {/* Patient Table */}
      <section className="overflow-hidden rounded-2xl border border-saathi-border bg-saathi-white shadow-xs">
        <div className="flex items-center justify-between border-b border-saathi-border px-5 py-3 text-xs text-saathi-ink-muted">
          <span>
            Showing <strong className="text-saathi-primary">{filtered.length}</strong> patient
            {filtered.length === 1 ? '' : 's'}
          </span>
          <span>Click any row to open profile &amp; follow-up workflow</span>
        </div>

        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Search className="h-5 w-5" />}
              title="No matching patients"
              description="Adjust your search query or filters to view matching patient records."
              action={
                <button
                  type="button"
                  onClick={() => {
                    setSearch('')
                    setSegmentFilter('All')
                    setFollowUpFilter('All')
                    setClinicFilter('All')
                    setViewMode('all')
                  }}
                  className="rounded-xl bg-saathi-secondary px-4 py-2 text-xs font-semibold text-white"
                >
                  Clear filters
                </button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-saathi-border bg-saathi-background text-[11px] font-semibold uppercase tracking-wide text-saathi-ink-subtle">
                  <th className="px-4 py-3">Patient ID</th>
                  <th className="px-4 py-3">Patient Name</th>
                  <th className="px-4 py-3">Age</th>
                  <th className="px-4 py-3">Month</th>
                  <th className="px-4 py-3">Engagement Score</th>
                  <th className="px-4 py-3">Active Days</th>
                  <th className="px-4 py-3">Last Activity</th>
                  <th className="px-4 py-3">Meal Logging</th>
                  <th className="px-4 py-3">Follow-up Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-saathi-border">
                {filtered.map((p) => {
                  const score = getPatientEngagementScore(p)
                  const m = getPatientCurrentMonthRecord(p)
                  return (
                    <tr
                      key={p.id}
                      onClick={() => setActiveCareTeamPatientId(p.id)}
                      className="cursor-pointer transition hover:bg-saathi-accent/25"
                    >
                      <td className="px-4 py-3 font-mono font-semibold text-saathi-ink-muted">
                        {p.id}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-saathi-primary">{p.name}</div>
                        <div className="mt-0.5 flex items-center gap-1.5">
                          <Badge tone={segmentTone(p.engagementSegment)} className="px-1.5 py-0 text-[10px]">
                            {p.engagementSegment}
                          </Badge>
                          <span className="text-[10px] text-saathi-ink-subtle">
                            {p.clinicSegment}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 tabular-nums text-saathi-ink-muted">{p.age}</td>
                      <td className="px-4 py-3 tabular-nums text-saathi-primary">
                        M{p.currentMonth}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="w-8 font-bold text-saathi-primary tabular-nums">
                            {score}
                          </span>
                          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-saathi-surface-alt">
                            <div
                              className={`h-full rounded-full ${
                                score >= 70
                                  ? 'bg-saathi-secondary'
                                  : score >= 45
                                    ? 'bg-amber-500'
                                    : 'bg-rose-500'
                              }`}
                              style={{ width: `${score}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-semibold tabular-nums text-saathi-primary">
                        {m.activeDays} days
                      </td>
                      <td className="px-4 py-3 text-saathi-ink-muted">
                        <div>{formatShortDate(p.lastActivityDate)}</div>
                        <div className="text-[10px] text-saathi-ink-subtle">
                          {p.daysSinceMeaningfulActivity === 0
                            ? 'Today'
                            : `${p.daysSinceMeaningfulActivity}d ago`}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          tone={
                            p.mealLoggingStatus === 'On Track'
                              ? 'mint'
                              : p.mealLoggingStatus === 'Needs Attention'
                                ? 'amber'
                                : 'rose'
                          }
                        >
                          {p.mealLoggingStatus}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone={followUpTone(p.followUpStatus)}>{p.followUpStatus}</Badge>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <PatientDetailDrawer
        patient={activePatient}
        onClose={() => setActiveCareTeamPatientId(null)}
      />
    </div>
  )
}
