import { useState, type FormEvent } from 'react'
import {
  Bell,
  CheckCircle2,
  ClipboardCheck,
  Droplets,
  Info,
  Users,
  Utensils,
  X,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useSaathi } from '../../context/SaathiContext'
import type { CoordinatorInteraction, FollowUpStatus, PatientRecord } from '../../types/saathi'
import {
  getFollowUpIndicators,
  getPatientCurrentMonthRecord,
  getPatientEngagementScore,
  pct,
} from '../../utils/metrics'
import { formatShortDate } from '../../utils/format'
import { Badge, type BadgeTone } from '../common/Badge'

interface PatientDetailDrawerProps {
  patient: PatientRecord | null
  onClose: () => void
}

function statusTone(status: FollowUpStatus): BadgeTone {
  if (status === 'Completed') return 'mint'
  if (status === 'In Progress') return 'amber'
  if (status === 'Pending') return 'rose'
  return 'neutral'
}

export function PatientDetailDrawer({ patient, onClose }: PatientDetailDrawerProps) {
  const { recordFollowUp } = useSaathi()
  const [note, setNote] = useState('')
  const [nextStatus, setNextStatus] = useState<FollowUpStatus>('In Progress')
  const [channel, setChannel] = useState<CoordinatorInteraction['channel']>('Phone')

  if (!patient) return null

  const score = getPatientEngagementScore(patient)
  const monthRec = getPatientCurrentMonthRecord(patient)
  const indicators = getFollowUpIndicators(patient)
  const historyChart = patient.monthlyHistory
    .filter((m) => !m.isUpcoming)
    .map((m) => ({
      month: `M${m.month}`,
      score: m.engagementScore,
      activeDays: m.activeDays,
    }))

  const handleSubmit = (e: FormEvent, overrideStatus?: FollowUpStatus) => {
    e.preventDefault()
    const statusToSave = overrideStatus ?? nextStatus
    const noteText =
      note.trim() ||
      (statusToSave === 'Completed'
        ? 'Completed supportive coordinator follow-up and agreed on a manageable weekly goal.'
        : 'Updated follow-up status for ongoing outreach.')
    recordFollowUp(patient.id, noteText, statusToSave, channel)
    setNote('')
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-saathi-primary/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={`${patient.name} details`}
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-2xl flex-col bg-saathi-white shadow-2xl animate-slide-in-right"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-saathi-border bg-saathi-background px-6 py-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold text-saathi-ink-subtle">
                {patient.id}
              </span>
              <Badge
                tone={
                  patient.engagementSegment === 'Consistent'
                    ? 'mint'
                    : patient.engagementSegment === 'Improving'
                      ? 'teal'
                      : patient.engagementSegment === 'Declining'
                        ? 'amber'
                        : 'rose'
                }
              >
                {patient.engagementSegment}
              </Badge>
              <Badge tone={statusTone(patient.followUpStatus)}>
                Follow-up: {patient.followUpStatus}
              </Badge>
            </div>
            <h2 className="mt-1 font-display text-xl font-bold text-saathi-primary">
              {patient.name}
            </h2>
            <p className="text-xs text-saathi-ink-muted">
              Age {patient.age} · Month {patient.currentMonth}/12 · {patient.clinicSegment} ·{' '}
              {patient.sensorStatus}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close patient drawer"
            className="rounded-xl p-2 text-saathi-ink-subtle hover:bg-saathi-surface-alt hover:text-saathi-primary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Quick Metrics */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-saathi-border bg-saathi-background p-3">
              <div className="text-[11px] text-saathi-ink-subtle">Engagement</div>
              <div className="mt-1 font-display text-xl font-bold text-saathi-primary tabular-nums">
                {score}/100
              </div>
              <div className="text-[10px] text-saathi-ink-muted">Behavioural score</div>
            </div>
            <div className="rounded-xl border border-saathi-border bg-saathi-background p-3">
              <div className="text-[11px] text-saathi-ink-subtle">Active Days</div>
              <div className="mt-1 font-display text-xl font-bold text-saathi-primary tabular-nums">
                {monthRec.activeDays}
              </div>
              <div className="text-[10px] text-saathi-ink-muted">
                Month {patient.currentMonth}
              </div>
            </div>
            <div className="rounded-xl border border-saathi-border bg-saathi-background p-3">
              <div className="flex items-center gap-1 text-[11px] text-saathi-ink-subtle">
                <Utensils className="h-3 w-3" /> Meals
              </div>
              <div className="mt-1 font-display text-xl font-bold text-saathi-primary tabular-nums">
                {pct(monthRec.mealsRecorded, monthRec.mealsExpected)}%
              </div>
              <div className="text-[10px] text-saathi-ink-muted">
                {monthRec.mealsRecorded}/{monthRec.mealsExpected} logged
              </div>
            </div>
            <div className="rounded-xl border border-saathi-border bg-saathi-background p-3">
              <div className="flex items-center gap-1 text-[11px] text-saathi-ink-subtle">
                <Droplets className="h-3 w-3" /> Glucose logs
              </div>
              <div className="mt-1 font-display text-xl font-bold text-saathi-primary tabular-nums">
                {pct(monthRec.scheduledGlucoseLogged, monthRec.scheduledGlucoseTotal)}%
              </div>
              <div className="text-[10px] text-saathi-ink-muted">
                {monthRec.scheduledGlucoseLogged}/{monthRec.scheduledGlucoseTotal} scheduled
              </div>
            </div>
          </div>

          {/* Transparent Follow-up Indicators */}
          <section className="rounded-2xl border border-saathi-border bg-saathi-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-saathi-primary">
                Engagement Follow-up Indicators
              </h3>
              <span className="inline-flex items-center gap-1 text-[11px] text-saathi-ink-subtle">
                <Info className="h-3 w-3 text-saathi-secondary" />
                Not clinical risk scores
              </span>
            </div>

            {indicators.length === 0 ? (
              <p className="mt-2 text-xs text-saathi-secondary">
                No follow-up indicators triggered — engagement looks steady.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {indicators.map((ind) => (
                  <div
                    key={ind.id}
                    className={`rounded-xl border px-3 py-2.5 text-xs ${
                      ind.severity === 'priority'
                        ? 'border-rose-200 bg-saathi-rose-bg/55 text-saathi-rose-text'
                        : ind.severity === 'watch'
                          ? 'border-amber-200 bg-saathi-amber-bg/55 text-saathi-amber-text'
                          : 'border-saathi-border bg-saathi-background text-saathi-primary'
                    }`}
                  >
                    <div className="font-semibold">{ind.label}</div>
                    <div className="mt-0.5 opacity-90">{ind.reason}</div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Engagement History Chart */}
          <section className="rounded-2xl border border-saathi-border bg-saathi-white p-4">
            <h3 className="mb-3 font-display text-sm font-bold text-saathi-primary">
              Engagement History (Months 1–{patient.currentMonth})
            </h3>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={historyChart} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="drawerScoreFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#167D78" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#167D78" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#627D98' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#627D98' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 12 }} />
                  <Area
                    type="monotone"
                    dataKey="score"
                    name="Score"
                    stroke="#167D78"
                    strokeWidth={2}
                    fill="url(#drawerScoreFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Notifications & Caregiver */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-saathi-border bg-saathi-background p-3.5 text-xs">
              <div className="flex items-center gap-1.5 font-semibold text-saathi-primary">
                <Bell className="h-3.5 w-3.5 text-saathi-secondary" />
                Notification Interactions
              </div>
              <div className="mt-2 font-display text-lg font-bold text-saathi-primary tabular-nums">
                {patient.notificationsActed}/{patient.notificationsDelivered} acted
              </div>
              <div className="text-[11px] text-saathi-ink-subtle">
                {pct(patient.notificationsActed, patient.notificationsDelivered)}% nudge-to-action
                conversion
              </div>
            </div>

            <div className="rounded-xl border border-saathi-border bg-saathi-background p-3.5 text-xs">
              <div className="flex items-center gap-1.5 font-semibold text-saathi-primary">
                <Users className="h-3.5 w-3.5 text-saathi-secondary" />
                Caregiver Participation
              </div>
              <div className="mt-2 font-semibold text-saathi-primary">
                {patient.caregiverName}
              </div>
              <div className="text-[11px] text-saathi-ink-subtle">
                {patient.caregiverParticipating
                  ? `Active · ${patient.caregiverInteractionsCount} interactions`
                  : 'Not actively participating'}
              </div>
            </div>
          </div>

          {/* Working Follow-up Workflow */}
          <section className="rounded-2xl border border-saathi-secondary/30 bg-saathi-accent/30 p-4">
            <div className="flex items-center gap-2">
              <ClipboardCheck className="h-4 w-4 text-saathi-secondary" />
              <h3 className="font-display text-sm font-bold text-saathi-primary">
                Record Follow-up Action
              </h3>
            </div>

            <form onSubmit={handleSubmit} className="mt-3 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="fu-status" className="mb-1 block text-[11px] font-semibold text-saathi-ink-muted">
                    Update status
                  </label>
                  <select
                    id="fu-status"
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value as FollowUpStatus)}
                    className="w-full rounded-xl border border-saathi-border bg-saathi-white px-2.5 py-2 text-xs font-medium text-saathi-primary"
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="fu-channel" className="mb-1 block text-[11px] font-semibold text-saathi-ink-muted">
                    Channel
                  </label>
                  <select
                    id="fu-channel"
                    value={channel}
                    onChange={(e) =>
                      setChannel(e.target.value as CoordinatorInteraction['channel'])
                    }
                    className="w-full rounded-xl border border-saathi-border bg-saathi-white px-2.5 py-2 text-xs font-medium text-saathi-primary"
                  >
                    <option value="Phone">Phone</option>
                    <option value="In-app">In-app</option>
                    <option value="Video Review">Video Review</option>
                    <option value="Clinic Visit">Clinic Visit</option>
                  </select>
                </div>
              </div>

              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                placeholder="Add coordinator note (e.g., spoke with patient about travel week, restarted breakfast mission)..."
                className="w-full resize-none rounded-xl border border-saathi-border bg-saathi-white p-3 text-xs text-saathi-primary placeholder:text-saathi-ink-subtle focus:border-saathi-secondary focus:outline-none focus:ring-2 focus:ring-saathi-secondary/20"
              />

              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="submit"
                  className="rounded-xl border border-saathi-primary bg-saathi-white px-3.5 py-2 text-xs font-semibold text-saathi-primary hover:bg-saathi-background"
                >
                  Save note &amp; status
                </button>
                <button
                  type="button"
                  onClick={(e) => handleSubmit(e, 'Completed')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-saathi-secondary px-3.5 py-2 text-xs font-semibold text-white hover:bg-saathi-secondary/90"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Mark Follow-up Completed
                </button>
              </div>
            </form>
          </section>

          {/* Interaction Log */}
          <section>
            <h3 className="mb-2.5 font-display text-sm font-bold text-saathi-primary">
              Coordinator &amp; Care-Team Interactions
            </h3>
            {patient.interactions.length === 0 ? (
              <p className="rounded-xl bg-saathi-background p-3 text-xs text-saathi-ink-subtle">
                No coordinator interactions logged yet.
              </p>
            ) : (
              <div className="space-y-2">
                {patient.interactions.map((int) => (
                  <div
                    key={int.id}
                    className="rounded-xl border border-saathi-border bg-saathi-background/60 p-3 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-saathi-primary">
                        {int.author} · {int.channel}
                      </span>
                      <div className="flex items-center gap-2">
                        <Badge tone={statusTone(int.statusAfter)}>{int.statusAfter}</Badge>
                        <span className="text-[11px] text-saathi-ink-subtle">
                          {formatShortDate(int.date)}
                        </span>
                      </div>
                    </div>
                    <p className="mt-1 text-saathi-ink-muted">{int.note}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
