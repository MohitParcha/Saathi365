import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Bell,
  Check,
  CheckCheck,
  Clock,
  Info,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { useSaathi } from '../context/SaathiContext'
import { SCENARIO_TEMPLATES } from '../data/seedData'
import type { NudgeCategory } from '../types/saathi'
import { formatTimestamp } from '../utils/format'
import { Badge } from '../components/common/Badge'
import { EmptyState } from '../components/common/EmptyState'

type FilterKey = 'all' | 'unread' | NudgeCategory

const CATEGORY_LABELS: Record<NudgeCategory, string> = {
  meal_pattern: 'Meal Pattern',
  inactivity: 'Activity',
  meal_logging: 'Meal Logging',
  care_plan: 'Care Plan',
}

export function NudgesPage() {
  const navigate = useNavigate()
  const {
    nudges,
    notificationPrefs,
    triggerScenarioNudge,
    markNudgeRead,
    markNudgeActed,
    dismissNudge,
    markAllNudgesRead,
    updateNotificationPrefs,
  } = useSaathi()

  const [filter, setFilter] = useState<FilterKey>('all')

  const activeNudges = nudges.filter((n) => {
    if (n.dismissed) return false
    if (filter === 'unread') return !n.read
    if (filter !== 'all') return n.category === filter
    return true
  })

  const unreadCount = nudges.filter((n) => !n.read && !n.dismissed).length
  const actedCount = nudges.filter((n) => n.acted).length

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge tone="mint">UNDERSTAND · Rule-Based Engine</Badge>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-saathi-primary">
            Smart Nudges
          </h1>
          <p className="mt-1 text-sm text-saathi-ink-muted">
            Contextual reminders powered by transparent predefined rules — no hidden machine-learning model is running.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone="neutral">{unreadCount} unread</Badge>
          <Badge tone="mint">{actedCount} acted upon</Badge>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllNudgesRead}
              className="inline-flex items-center gap-1.5 rounded-xl border border-saathi-border bg-saathi-white px-3 py-1.5 text-xs font-semibold text-saathi-primary hover:bg-saathi-background"
            >
              <CheckCheck className="h-3.5 w-3.5 text-saathi-secondary" />
              Mark all read
            </button>
          )}
        </div>
      </div>

      {/* Transparency Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-saathi-secondary/20 bg-saathi-accent/45 px-4 py-3 text-xs text-saathi-primary">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-saathi-secondary" />
        <p className="leading-relaxed">
          <strong>Transparent rules, not black-box AI:</strong> Every notification below shows the exact predefined rule and condition that triggered it. You stay in full control of categories and quiet hours.
        </p>
      </div>

      {/* Scenario Simulator */}
      <section className="rounded-2xl border border-saathi-border bg-saathi-white p-5 shadow-xs sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-saathi-secondary" />
          <div>
            <h2 className="font-display text-base font-bold text-saathi-primary">
              Scenario Simulator
            </h2>
            <p className="text-xs text-saathi-ink-subtle">
              Select a patient scenario to fire the matching predefined rule and inspect the generated notification.
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SCENARIO_TEMPLATES.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => triggerScenarioNudge(sc.id)}
              className="flex flex-col justify-between rounded-xl border border-saathi-border bg-saathi-background/70 p-4 text-left transition hover:border-saathi-secondary hover:bg-saathi-accent/35"
            >
              <div>
                <Badge tone="neutral">{CATEGORY_LABELS[sc.category]}</Badge>
                <div className="mt-2 text-sm font-semibold text-saathi-primary">{sc.label}</div>
                <p className="mt-1 text-[11px] leading-snug text-saathi-ink-subtle">
                  {sc.ruleName}
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-saathi-secondary">
                Trigger notification
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </button>
          ))}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.45fr_0.95fr]">
        {/* Notification Feed */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['all', 'All'],
                ['unread', 'Unread'],
                ['meal_pattern', 'Meal Pattern'],
                ['inactivity', 'Activity'],
                ['meal_logging', 'Meal Logging'],
                ['care_plan', 'Care Plan'],
              ] as Array<[FilterKey, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  filter === key
                    ? 'bg-saathi-primary text-saathi-white'
                    : 'border border-saathi-border bg-saathi-white text-saathi-ink-muted hover:text-saathi-primary'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {activeNudges.length === 0 ? (
            <EmptyState
              icon={<Bell className="h-5 w-5" />}
              title="No matching notifications"
              description="Try switching filter tabs or trigger a scenario above to preview a contextual nudge."
            />
          ) : (
            <div className="space-y-3">
              {activeNudges.map((n) => (
                <article
                  key={n.id}
                  className={`rounded-2xl border p-4 shadow-xs transition sm:p-5 ${
                    !n.read
                      ? 'border-saathi-secondary/40 bg-saathi-white ring-1 ring-saathi-secondary/10'
                      : 'border-saathi-border bg-saathi-white/85'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={n.acted ? 'mint' : !n.read ? 'teal' : 'neutral'}>
                        {CATEGORY_LABELS[n.category]}
                      </Badge>
                      {!n.read && <span className="text-[11px] font-semibold text-saathi-secondary">Unread</span>}
                      {n.acted && <span className="text-[11px] font-semibold text-saathi-secondary">Action taken</span>}
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] text-saathi-ink-subtle">
                      <Clock className="h-3 w-3" />
                      {formatTimestamp(n.timestamp)}
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-sm font-bold text-saathi-primary">
                    {n.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-saathi-primary/85">{n.message}</p>

                  <div className="mt-3 rounded-xl bg-saathi-background px-3 py-2 text-[11px] text-saathi-ink-muted">
                    <strong className="text-saathi-primary">{n.ruleName}:</strong> {n.ruleCondition}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        markNudgeActed(n.id)
                        navigate(n.actionRoute)
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-saathi-secondary px-3 py-1.5 text-xs font-semibold text-white hover:bg-saathi-secondary/90"
                    >
                      {n.actionLabel}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    {!n.read && (
                      <button
                        type="button"
                        onClick={() => markNudgeRead(n.id)}
                        className="inline-flex items-center gap-1 rounded-xl border border-saathi-border bg-saathi-white px-3 py-1.5 text-xs font-semibold text-saathi-primary hover:bg-saathi-background"
                      >
                        <Check className="h-3.5 w-3.5 text-saathi-secondary" />
                        Mark read
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => dismissNudge(n.id)}
                      className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium text-saathi-ink-subtle hover:bg-saathi-rose-bg/60 hover:text-saathi-rose-text"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Dismiss
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Preferences & Quiet Hours */}
        <section className="h-fit rounded-2xl border border-saathi-border bg-saathi-white p-5 shadow-xs sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-saathi-secondary" />
            <div>
              <h2 className="font-display text-base font-bold text-saathi-primary">
                Preferences &amp; Quiet Hours
              </h2>
              <p className="text-xs text-saathi-ink-subtle">
                Saved automatically for Rajesh Kumar.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {(
              [
                ['mealPattern', 'Meal pattern nudges', 'Suggestions when breakfasts repeat often'],
                ['inactivity', 'Activity nudges', 'Gentle walking reminders when steps dip'],
                ['mealLogging', 'Meal logging reminders', 'Check-in after days without logs'],
                ['carePlan', 'Care-plan reminders', 'Upcoming visits and review summaries'],
              ] as const
            ).map(([key, label, desc]) => (
              <label
                key={key}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-saathi-border bg-saathi-background/60 px-3.5 py-3"
              >
                <div>
                  <div className="text-xs font-semibold text-saathi-primary">{label}</div>
                  <div className="text-[11px] text-saathi-ink-subtle">{desc}</div>
                </div>
                <input
                  type="checkbox"
                  checked={notificationPrefs[key]}
                  onChange={(e) => updateNotificationPrefs({ [key]: e.target.checked })}
                  className="h-4 w-4 accent-[#167D78]"
                />
              </label>
            ))}
          </div>

          <div className="mt-5 rounded-xl border border-saathi-border p-4">
            <label className="flex cursor-pointer items-center justify-between gap-2">
              <div>
                <div className="text-xs font-semibold text-saathi-primary">Quiet hours</div>
                <div className="text-[11px] text-saathi-ink-subtle">
                  Pause non-urgent nudges overnight
                </div>
              </div>
              <input
                type="checkbox"
                checked={notificationPrefs.quietHoursEnabled}
                onChange={(e) =>
                  updateNotificationPrefs({ quietHoursEnabled: e.target.checked })
                }
                className="h-4 w-4 accent-[#167D78]"
              />
            </label>

            {notificationPrefs.quietHoursEnabled && (
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="quiet-start" className="mb-1 block text-[11px] font-medium text-saathi-ink-muted">
                    Start
                  </label>
                  <input
                    id="quiet-start"
                    type="time"
                    value={notificationPrefs.quietStart}
                    onChange={(e) => updateNotificationPrefs({ quietStart: e.target.value })}
                    className="w-full rounded-lg border border-saathi-border bg-saathi-background px-2.5 py-1.5 text-xs font-medium text-saathi-primary"
                  />
                </div>
                <div>
                  <label htmlFor="quiet-end" className="mb-1 block text-[11px] font-medium text-saathi-ink-muted">
                    End
                  </label>
                  <input
                    id="quiet-end"
                    type="time"
                    value={notificationPrefs.quietEnd}
                    onChange={(e) => updateNotificationPrefs({ quietEnd: e.target.value })}
                    className="w-full rounded-lg border border-saathi-border bg-saathi-background px-2.5 py-1.5 text-xs font-medium text-saathi-primary"
                  />
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
