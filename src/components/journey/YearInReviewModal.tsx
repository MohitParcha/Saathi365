import { Award, CalendarCheck, Footprints, Sparkles, Utensils } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { AchievementBadge, PatientRecord } from '../../types/saathi'
import { Modal } from '../common/Modal'
import { Badge } from '../common/Badge'

interface YearInReviewModalProps {
  open: boolean
  onClose: () => void
  patient: PatientRecord
  achievements: AchievementBadge[]
}

export function YearInReviewModal({
  open,
  onClose,
  patient,
  achievements,
}: YearInReviewModalProps) {
  const completedMonths = patient.monthlyHistory.filter((m) => !m.isUpcoming)
  const totalActiveDays = completedMonths.reduce((s, m) => s + m.activeDays, 0)
  const totalMeals = completedMonths.reduce((s, m) => s + m.mealsRecorded, 0)
  const totalMissions = completedMonths.reduce((s, m) => s + m.missionsCompleted, 0)
  const avgScore = Math.round(
    completedMonths.reduce((s, m) => s + m.engagementScore, 0) / Math.max(1, completedMonths.length),
  )
  const earnedCount = achievements.filter((a) => a.earned).length

  const chartData = patient.monthlyHistory.map((m) => ({
    label: `M${m.month}`,
    activeDays: m.activeDays,
    isSensor: m.isSensorWindow,
    isCurrent: m.month === patient.currentMonth,
    isUpcoming: m.isUpcoming,
  }))

  return (
    <Modal
      open={open}
      onClose={onClose}
      maxWidth="4xl"
      title={`${patient.name}'s Year-in-Review`}
      subtitle={`SAATHI 365 progress summary across Months 1–${patient.currentMonth} (Months 9–12 planned)`}
    >
      <div className="space-y-6">
        <div className="rounded-2xl bg-saathi-primary p-6 text-saathi-white">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="mint">
              <Sparkles className="h-3 w-3" />
              Annual Snapshot
            </Badge>
            <span className="text-xs text-white/75">
              Programme: {patient.programme}
            </span>
          </div>
          <h3 className="mt-3 font-display text-2xl font-bold">
            {totalActiveDays} meaningful active days built across {completedMonths.length} months
          </h3>
          <p className="mt-1.5 max-w-2xl text-sm text-white/80">
            Most of Rajesh&apos;s journey happened without a continuous sensor — proving that steady nudges, simple daily missions, and family support help turn diabetes care into a lasting habit.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-saathi-border bg-saathi-background p-4">
            <CalendarCheck className="h-4 w-4 text-saathi-secondary" />
            <div className="mt-2 font-display text-2xl font-bold text-saathi-primary tabular-nums">
              {totalActiveDays}
            </div>
            <div className="text-xs text-saathi-ink-subtle">Meaningful active days</div>
          </div>
          <div className="rounded-xl border border-saathi-border bg-saathi-background p-4">
            <Utensils className="h-4 w-4 text-saathi-secondary" />
            <div className="mt-2 font-display text-2xl font-bold text-saathi-primary tabular-nums">
              {totalMeals}
            </div>
            <div className="text-xs text-saathi-ink-subtle">Meals recorded</div>
          </div>
          <div className="rounded-xl border border-saathi-border bg-saathi-background p-4">
            <Footprints className="h-4 w-4 text-saathi-secondary" />
            <div className="mt-2 font-display text-2xl font-bold text-saathi-primary tabular-nums">
              {totalMissions}
            </div>
            <div className="text-xs text-saathi-ink-subtle">Missions completed</div>
          </div>
          <div className="rounded-xl border border-saathi-border bg-saathi-background p-4">
            <Award className="h-4 w-4 text-saathi-secondary" />
            <div className="mt-2 font-display text-2xl font-bold text-saathi-primary tabular-nums">
              {avgScore}/100
            </div>
            <div className="text-xs text-saathi-ink-subtle">Avg behavioural score</div>
          </div>
        </div>

        <div className="rounded-2xl border border-saathi-border bg-saathi-white p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-display text-sm font-bold text-saathi-primary">
              Meaningful Active Days by Month
            </h4>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-saathi-ink-subtle">
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-saathi-secondary" />
                Completed month
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-saathi-primary" />
                Month 7 sensor window / Month 8 current
              </span>
            </div>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#627D98' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#627D98' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 12 }} />
                <Bar dataKey="activeDays" name="Active Days" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry) => (
                    <Cell
                      key={entry.label}
                      fill={
                        entry.isUpcoming
                          ? '#E2E8F0'
                          : entry.isSensor || entry.isCurrent
                            ? '#102A43'
                            : '#167D78'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-saathi-accent/45 px-4 py-3 text-xs text-saathi-primary">
          <span>
            <strong>{earnedCount} of {achievements.length} badges earned</strong> so far, including
            the Six-month milestone and Family challenge completion.
          </span>
          <span className="text-[11px] text-saathi-ink-muted">
            Month 7 reflects the 14-day check-in sensor only — not continuous sensor data.
          </span>
        </div>
      </div>
    </Modal>
  )
}
