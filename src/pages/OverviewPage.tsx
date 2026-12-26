import { Link } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  Award,
  CheckCircle2,
  Droplets,
  Footprints,
  Heart,
  Moon,
  Sparkles,
  Utensils,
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
import { useSaathi } from '../context/SaathiContext'
import {
  computePatientEngagementBreakdown,
  getPatientCurrentMonthRecord,
  pct,
} from '../utils/metrics'
import { formatTimeAgo } from '../utils/format'
import { Badge } from '../components/common/Badge'
import { StatCard } from '../components/common/StatCard'
import { EngagementScoreCard } from '../components/dashboard/EngagementScoreCard'

export function OverviewPage() {
  const {
    primaryPatient,
    missions,
    achievements,
    points,
    encouragementMessages,
    unreadEncouragementCount,
    markEncouragementRead,
    completeMission,
    logQuickBreakfast,
  } = useSaathi()

  const breakdown = computePatientEngagementBreakdown(primaryPatient)
  const monthRec = getPatientCurrentMonthRecord(primaryPatient)
  const today = primaryPatient.recentDays[primaryPatient.recentDays.length - 1]
  const dailyMissions = missions.filter((m) => m.scope === 'daily')
  const completedDailyCount = dailyMissions.filter((m) => m.completed).length
  const latestNote = encouragementMessages.find((m) => m.fromRole === 'Caregiver')
  const earnedAchievements = achievements.filter((a) => a.earned).slice(0, 3)

  const avgWeeklySteps = Math.round(
    primaryPatient.recentDays.reduce((s, d) => s + d.steps, 0) /
      Math.max(1, primaryPatient.recentDays.length),
  )

  const activityTrendData = primaryPatient.recentDays.map((d) => ({
    day: d.dayLabel,
    steps: d.steps,
    goal: d.stepGoal,
  }))

  const breakfastMissionDone = dailyMissions.find((m) => m.id === 'dm-breakfast')?.completed ?? false

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge tone="mint">Month {primaryPatient.currentMonth} · {monthRec.stage} phase</Badge>
            <Badge tone="neutral" className="whitespace-normal">
              No sensor worn
            </Badge>
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-saathi-primary sm:text-3xl">
            Good morning, Rajesh!
          </h1>
          <p className="mt-1 text-sm text-saathi-ink-muted">
            Month 8 of your health journey. Care team: {primaryPatient.doctorName} &amp;{' '}
            {primaryPatient.nutritionistName}.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-saathi-border bg-saathi-white px-4 py-2.5 shadow-xs">
          <div>
            <div className="text-[11px] font-medium text-saathi-ink-subtle">Total Points</div>
            <div className="font-display text-xl font-bold text-saathi-primary tabular-nums">
              {points.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="h-8 w-px bg-saathi-border" />
          <div>
            <div className="text-[11px] font-medium text-saathi-ink-subtle">Today&apos;s Missions</div>
            <div className="font-display text-xl font-bold text-saathi-secondary tabular-nums">
              {completedDailyCount}/{dailyMissions.length}
            </div>
          </div>
        </div>
      </div>

      {/* Live Encouragement Banner from Ananya */}
      {latestNote && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 transition ${
            unreadEncouragementCount > 0
              ? 'border-saathi-secondary/35 bg-saathi-accent/65'
              : 'border-saathi-border bg-saathi-white'
          }`}
        >
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-saathi-secondary text-white">
              <Heart className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-saathi-primary">
                  Message from {latestNote.fromName}
                </span>
                {unreadEncouragementCount > 0 && <Badge tone="teal">New</Badge>}
                <span className="text-[11px] text-saathi-ink-subtle">
                  {formatTimeAgo(latestNote.timestamp)}
                </span>
              </div>
              <p className="mt-0.5 text-sm text-saathi-primary/90">&ldquo;{latestNote.text}&rdquo;</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {unreadEncouragementCount > 0 && (
              <button
                type="button"
                onClick={markEncouragementRead}
                className="rounded-lg border border-saathi-secondary/30 bg-saathi-white px-2.5 py-1.5 text-xs font-semibold text-saathi-secondary hover:bg-saathi-accent/40"
              >
                Mark read
              </button>
            )}
            <Link
              to="/family"
              className="inline-flex items-center gap-1 rounded-lg bg-saathi-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-saathi-primary/90"
            >
              Open Family Circle
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* Health Overview Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Steps Today"
          value={today.steps.toLocaleString('en-IN')}
          subtitle={`Goal: ${today.stepGoal.toLocaleString('en-IN')}`}
          trend={`${pct(today.steps, today.stepGoal)}%`}
          trendTone={today.steps >= today.stepGoal ? 'positive' : 'neutral'}
          icon={<Footprints className="h-4 w-4" />}
        />
        <StatCard
          label="Sleep Duration"
          value={`${today.sleepHours} hrs`}
          subtitle="Restful overnight"
          trend="Target 7–8 hrs"
          trendTone={today.sleepHours >= 7 ? 'positive' : 'neutral'}
          icon={<Moon className="h-4 w-4" />}
        />
        <StatCard
          label="Meal Logging"
          value={`${today.mealsLogged}/${today.mealsTarget}`}
          subtitle={breakfastMissionDone ? 'Breakfast recorded' : 'Breakfast pending'}
          trend={`${pct(monthRec.mealsRecorded, monthRec.mealsExpected)}% Month ${primaryPatient.currentMonth}`}
          trendTone="positive"
          icon={<Utensils className="h-4 w-4" />}
        />
        <StatCard
          label="Scheduled Glucose"
          value={`${monthRec.scheduledGlucoseLogged}/${monthRec.scheduledGlucoseTotal}`}
          subtitle="Logged / scheduled (M8)"
          trend="No sensor worn"
          trendTone="neutral"
          icon={<Droplets className="h-4 w-4" />}
        />
        <StatCard
          label="Activity Progress"
          value={`${monthRec.activityProgressPct}%`}
          subtitle={`${avgWeeklySteps.toLocaleString('en-IN')} avg steps/day`}
          trend={`${monthRec.activeDays} active days`}
          trendTone="positive"
          icon={<Activity className="h-4 w-4" />}
        />
      </div>

      {/* Main Split: Engagement Score + Today's Daily Missions */}
      <div className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <EngagementScoreCard breakdown={breakdown} />

        <section className="flex flex-col rounded-2xl border border-saathi-border bg-saathi-white p-5 shadow-xs sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-saathi-primary">
                Today&apos;s Daily Missions
              </h2>
              <p className="text-xs text-saathi-ink-subtle">
                Complete simple steps to build your daily rhythm.
              </p>
            </div>
            <Link
              to="/missions"
              className="inline-flex items-center gap-1 text-xs font-semibold text-saathi-secondary hover:underline"
            >
              All missions
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="flex-1 space-y-3">
            {dailyMissions.map((m) => (
              <div
                key={m.id}
                className={`rounded-xl border p-3.5 transition ${
                  m.completed
                    ? 'border-saathi-secondary/25 bg-saathi-accent/35'
                    : 'border-saathi-border bg-saathi-background/60'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-sm font-semibold ${
                          m.completed ? 'text-saathi-secondary' : 'text-saathi-primary'
                        }`}
                      >
                        {m.title}
                      </span>
                      <Badge tone={m.completed ? 'mint' : 'neutral'}>+{m.points} pts</Badge>
                    </div>
                    <p className="mt-1 text-xs text-saathi-ink-muted">{m.description}</p>
                    {m.id === 'dm-activity' && (
                      <div className="mt-2">
                        <div className="mb-1 flex justify-between text-[11px] text-saathi-ink-subtle tabular-nums">
                          <span>
                            {Math.min(m.progressCurrent, m.progressTarget).toLocaleString('en-IN')}{' '}
                            steps
                          </span>
                          <span>{m.progressTarget.toLocaleString('en-IN')} goal</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-saathi-border">
                          <div
                            className="h-full rounded-full bg-saathi-secondary transition-all duration-300"
                            style={{ width: `${Math.min(100, pct(m.progressCurrent, m.progressTarget))}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={m.completed}
                    onClick={() => completeMission(m.id)}
                    className={`shrink-0 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                      m.completed
                        ? 'inline-flex cursor-default items-center gap-1 bg-saathi-secondary/15 text-saathi-secondary'
                        : 'bg-saathi-secondary text-saathi-white hover:bg-saathi-secondary/90'
                    }`}
                  >
                    {m.completed ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Completed
                      </>
                    ) : (
                      'Complete'
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {!breakfastMissionDone && (
            <button
              type="button"
              onClick={() => logQuickBreakfast()}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-saathi-secondary/30 bg-saathi-accent/40 px-4 py-2.5 text-xs font-semibold text-saathi-secondary transition hover:bg-saathi-accent/70"
            >
              <Utensils className="h-3.5 w-3.5" />
              Quick-log nutritionist-aligned breakfast (Oats upma)
            </button>
          )}
        </section>
      </div>

      {/* Bottom Grid: Weekly Activity Trend + Achievements & Recommendations */}
      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <section className="rounded-2xl border border-saathi-border bg-saathi-white p-5 shadow-xs sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-saathi-primary">
                Weekly Activity Trend
              </h2>
              <p className="text-xs text-saathi-ink-subtle">
                Daily steps over the past 7 days compared against your 7,500 step goal.
              </p>
            </div>
            <Badge tone="neutral">Avg {avgWeeklySteps.toLocaleString('en-IN')}/day</Badge>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityTrendData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="saathiStepsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#167D78" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#167D78" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#627D98' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#627D98' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #E2E8F0',
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="steps"
                  name="Steps"
                  stroke="#167D78"
                  strokeWidth={2.5}
                  isAnimationActive={false}
                  fill="url(#saathiStepsFill)"
                />
                <Area
                  type="monotone"
                  dataKey="goal"
                  name="Daily Goal"
                  stroke="#102A43"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                  isAnimationActive={false}
                  fill="none"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <div className="space-y-6">
          <section className="rounded-2xl border border-saathi-border bg-saathi-white p-5 shadow-xs">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-saathi-primary">
                Recent Achievements
              </h2>
              <Link to="/journey" className="text-xs font-semibold text-saathi-secondary hover:underline">
                View journey
              </Link>
            </div>
            <div className="space-y-2.5">
              {earnedAchievements.map((ach) => (
                <div
                  key={ach.id}
                  className="flex items-start gap-3 rounded-xl bg-saathi-background px-3 py-2.5"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-saathi-accent text-saathi-secondary">
                    <Award className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-saathi-primary">{ach.title}</div>
                    <div className="text-[11px] text-saathi-ink-subtle">
                      Month {ach.earnedMonth} · {ach.description}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-saathi-border bg-saathi-white p-5 shadow-xs">
            <div className="mb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-saathi-secondary" />
              <h2 className="font-display text-sm font-bold text-saathi-primary">
                Personalised Recommendations
              </h2>
            </div>
            <ul className="space-y-2.5 text-xs text-saathi-ink-muted">
              <li className="rounded-xl bg-saathi-accent/35 p-3">
                <strong className="text-saathi-primary">Swap 2 breakfasts this week:</strong> Priya
                Sharma suggested moong dal chilla or oats upma on days you usually have plain parathas.
              </li>
              <li className="rounded-xl bg-saathi-background p-3">
                <strong className="text-saathi-primary">Evening stroll window:</strong> A calm 15-minute
                walk after tea helps close your gap in the Rajesh vs Ananya challenge.
              </li>
            </ul>
            <Link
              to="/companion"
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-saathi-secondary hover:underline"
            >
              Ask Saathi Companion
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </section>
        </div>
      </div>
    </div>
  )
}
