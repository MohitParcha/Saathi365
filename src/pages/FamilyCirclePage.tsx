import { useState, type FormEvent } from 'react'
import { Award, CheckCircle2, Droplets, Heart, Lock, Send, Users } from 'lucide-react'
import { useSaathi } from '../context/SaathiContext'
import { getPatientCurrentMonthRecord, pct } from '../utils/metrics'
import { formatTimeAgo } from '../utils/format'
import { Badge } from '../components/common/Badge'
import { FamilyChallengeCard } from '../components/missions/FamilyChallengeCard'
import { PrivacyControlsCard } from '../components/caregiver/PrivacyControlsCard'

const QUICK_NOTES = [
  'Great job staying steady this week! Walk together after dinner?',
  'Proud of your Month 8 consistency — keep going at your own pace.',
  'Shall we try moong dal chilla for breakfast tomorrow?',
]

export function FamilyCirclePage() {
  const {
    role,
    primaryPatient,
    missions,
    achievements,
    privacySettings,
    encouragementMessages,
    sendEncouragementMessage,
    markEncouragementRead,
  } = useSaathi()

  const [draft, setDraft] = useState('')
  const monthRec = getPatientCurrentMonthRecord(primaryPatient)
  const earned = achievements.filter((a) => a.earned)
  const completedDaily = missions.filter((m) => m.scope === 'daily' && m.completed).length
  const totalDaily = missions.filter((m) => m.scope === 'daily').length
  const latestGlucoseDay = [...primaryPatient.recentDays]
    .reverse()
    .find((d) => d.glucoseValueMgDl !== undefined)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!draft.trim()) return
    sendEncouragementMessage(draft, role === 'patient' ? 'Patient' : 'Caregiver')
    setDraft('')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge tone="mint">CONNECT · Caregiver Circle</Badge>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-saathi-primary">
            Family Circle
          </h1>
          <p className="mt-1 text-sm text-saathi-ink-muted">
            {role === 'caregiver'
              ? `Viewing as ${primaryPatient.caregiverName} (Caregiver for ${primaryPatient.name}).`
              : `Shared encouragement hub between ${primaryPatient.name} and ${primaryPatient.caregiverName}.`}
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-saathi-secondary/20 bg-saathi-accent/50 px-3 py-1.5 text-xs font-semibold text-saathi-secondary">
          <Users className="h-3.5 w-3.5" />
          Caregiver: {primaryPatient.caregiverName}
        </div>
      </div>

      {/* Shared Progress Cards (Consent-gated) */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-saathi-border bg-saathi-white p-4 shadow-xs">
          <div className="text-xs font-medium text-saathi-ink-muted">Weekly Progress</div>
          {privacySettings.shareProgress ? (
            <>
              <div className="mt-2 font-display text-2xl font-bold text-saathi-primary tabular-nums">
                {monthRec.activeDays} days
              </div>
              <div className="mt-1 text-xs text-saathi-secondary">
                Meaningful active days in Month {primaryPatient.currentMonth}
              </div>
            </>
          ) : (
            <div className="mt-3 flex items-center gap-1.5 text-xs text-saathi-ink-subtle">
              <Lock className="h-3.5 w-3.5" /> Hidden by privacy settings
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-saathi-border bg-saathi-white p-4 shadow-xs">
          <div className="text-xs font-medium text-saathi-ink-muted">Today&apos;s Missions</div>
          {privacySettings.shareMissions ? (
            <>
              <div className="mt-2 font-display text-2xl font-bold text-saathi-primary tabular-nums">
                {completedDaily}/{totalDaily}
              </div>
              <div className="mt-1 text-xs text-saathi-ink-subtle">Daily habits completed</div>
            </>
          ) : (
            <div className="mt-3 flex items-center gap-1.5 text-xs text-saathi-ink-subtle">
              <Lock className="h-3.5 w-3.5" /> Hidden by privacy settings
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-saathi-border bg-saathi-white p-4 shadow-xs">
          <div className="text-xs font-medium text-saathi-ink-muted">Meal Logging Adherence</div>
          {privacySettings.shareMeals ? (
            <>
              <div className="mt-2 font-display text-2xl font-bold text-saathi-primary tabular-nums">
                {pct(monthRec.mealsRecorded, monthRec.mealsExpected)}%
              </div>
              <div className="mt-1 text-xs text-saathi-ink-subtle">
                {monthRec.mealsRecorded}/{monthRec.mealsExpected} meals in Month{' '}
                {primaryPatient.currentMonth}
              </div>
            </>
          ) : (
            <div className="mt-3 flex items-center gap-1.5 text-xs text-saathi-ink-subtle">
              <Lock className="h-3.5 w-3.5" /> Hidden by privacy settings
            </div>
          )}
        </div>

        <div
          className={`rounded-2xl border p-4 shadow-xs ${
            privacySettings.shareGlucose
              ? 'border-amber-300 bg-saathi-amber-bg/40'
              : 'border-saathi-border bg-saathi-background'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-medium text-saathi-ink-muted">
            <span>Sensitive Glucose Data</span>
            {privacySettings.shareGlucose ? (
              <Droplets className="h-3.5 w-3.5 text-amber-700" />
            ) : (
              <Lock className="h-3.5 w-3.5 text-saathi-ink-subtle" />
            )}
          </div>
          {privacySettings.shareGlucose ? (
            <>
              <div className="mt-2 font-display text-2xl font-bold text-saathi-primary tabular-nums">
                {latestGlucoseDay?.glucoseValueMgDl ?? '—'} mg/dL
              </div>
              <div className="mt-1 text-[11px] text-amber-900">
                Shared with explicit patient consent ({latestGlucoseDay?.date})
              </div>
            </>
          ) : (
            <>
              <div className="mt-2 font-display text-sm font-bold text-saathi-primary">
                Protected
              </div>
              <div className="mt-1 text-[11px] text-saathi-ink-subtle">
                Not exposed by default. Enable consent in Privacy Controls to view.
              </div>
            </>
          )}
        </div>
      </div>

      {/* Encouragement Composer + Messages Feed */}
      <div className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <section className="rounded-2xl border border-saathi-border bg-saathi-white p-5 shadow-xs sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-saathi-secondary" />
              <div>
                <h2 className="font-display text-base font-bold text-saathi-primary">
                  Encouragement Messages
                </h2>
                <p className="text-xs text-saathi-ink-subtle">
                  Notes sent by Ananya appear immediately on Rajesh&apos;s patient dashboard.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={markEncouragementRead}
              className="text-xs font-semibold text-saathi-secondary hover:underline"
            >
              Mark all read
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={3}
              placeholder={
                role === 'patient'
                  ? 'Send a thank-you note to Ananya...'
                  : 'Write a warm encouragement message for Rajesh...'
              }
              className="w-full resize-none rounded-xl border border-saathi-border bg-saathi-background p-3 text-sm text-saathi-primary placeholder:text-saathi-ink-subtle focus:border-saathi-secondary focus:bg-saathi-white focus:outline-none focus:ring-2 focus:ring-saathi-secondary/20"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {QUICK_NOTES.map((note) => (
                  <button
                    key={note}
                    type="button"
                    onClick={() => setDraft(note)}
                    className="rounded-full border border-saathi-border bg-saathi-background px-2.5 py-1 text-[11px] font-medium text-saathi-ink-muted hover:border-saathi-secondary/40 hover:text-saathi-primary"
                  >
                    &ldquo;{note.slice(0, 28)}…&rdquo;
                  </button>
                ))}
              </div>
              <button
                type="submit"
                disabled={!draft.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-saathi-secondary px-4 py-2 text-xs font-semibold text-white transition hover:bg-saathi-secondary/90 disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" />
                Send as {role === 'patient' ? 'Rajesh' : 'Ananya'}
              </button>
            </div>
          </form>

          <div className="mt-5 space-y-3">
            {encouragementMessages.map((msg) => (
              <div
                key={msg.id}
                className={`rounded-xl border p-3.5 ${
                  msg.fromRole === 'Caregiver' && !msg.readByPatient
                    ? 'border-saathi-secondary/35 bg-saathi-accent/45'
                    : 'border-saathi-border bg-saathi-background/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-saathi-primary">
                    {msg.fromName}{' '}
                    <span className="font-normal text-saathi-ink-subtle">→ {msg.toName}</span>
                  </span>
                  <span className="text-[11px] text-saathi-ink-subtle">
                    {formatTimeAgo(msg.timestamp)}
                  </span>
                </div>
                <p className="mt-1 text-sm text-saathi-primary/90">{msg.text}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="space-y-6">
          <PrivacyControlsCard />

          <section className="rounded-2xl border border-saathi-border bg-saathi-white p-5 shadow-xs">
            <h2 className="mb-3 font-display text-sm font-bold text-saathi-primary">
              Shared Milestones &amp; Achievements
            </h2>
            <div className="space-y-2">
              {earned.map((ach) => (
                <div
                  key={ach.id}
                  className="flex items-center justify-between rounded-xl bg-saathi-background px-3 py-2.5 text-xs"
                >
                  <span className="flex items-center gap-2 font-semibold text-saathi-primary">
                    <Award className="h-4 w-4 text-saathi-secondary" />
                    {ach.title}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-saathi-secondary">
                    <CheckCircle2 className="h-3.5 w-3.5" /> M{ach.earnedMonth}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      <FamilyChallengeCard />
    </div>
  )
}
