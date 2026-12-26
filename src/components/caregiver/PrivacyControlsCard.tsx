import { Lock, ShieldCheck } from 'lucide-react'
import { useSaathi } from '../../context/SaathiContext'
import { Badge } from '../common/Badge'

export function PrivacyControlsCard() {
  const { privacySettings, updatePrivacySettings } = useSaathi()

  const items = [
    {
      key: 'shareProgress' as const,
      label: 'Weekly engagement progress',
      desc: 'Active days and overall routine consistency',
    },
    {
      key: 'shareMissions' as const,
      label: 'Completed missions & badges',
      desc: 'Celebrates streaks and monthly milestones together',
    },
    {
      key: 'shareSteps' as const,
      label: 'Walking challenge steps',
      desc: 'Needed for the Rajesh vs Ananya family challenge',
    },
    {
      key: 'shareMeals' as const,
      label: 'Meal logging adherence',
      desc: 'Shows logging counts without clinical judgement',
    },
    {
      key: 'shareGlucose' as const,
      label: 'Sensitive glucose readings',
      desc: 'Off by default — requires explicit patient consent',
      sensitive: true,
    },
  ]

  return (
    <section className="rounded-2xl border border-saathi-border bg-saathi-white p-5 shadow-xs sm:p-6">
      <div className="mb-4 flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-saathi-secondary" />
          <div>
            <h2 className="font-display text-base font-bold text-saathi-primary">
              Consent &amp; Privacy Controls
            </h2>
            <p className="text-xs text-saathi-ink-subtle">
              Rajesh controls exactly what Ananya Kumar can see in Family Circle.
            </p>
          </div>
        </div>
        <Badge tone="mint">Consent-based</Badge>
      </div>

      <div className="space-y-2.5">
        {items.map((item) => (
          <label
            key={item.key}
            className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-3 transition ${
              item.sensitive && !privacySettings.shareGlucose
                ? 'border-saathi-border bg-saathi-background'
                : 'border-saathi-border bg-saathi-background/40 hover:border-saathi-secondary/30'
            }`}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-saathi-primary">
                {item.sensitive && !privacySettings.shareGlucose && (
                  <Lock className="h-3 w-3 text-saathi-ink-subtle" />
                )}
                <span>{item.label}</span>
                {item.sensitive && (
                  <Badge tone={privacySettings.shareGlucose ? 'amber' : 'neutral'}>
                    {privacySettings.shareGlucose ? 'Shared' : 'Hidden by default'}
                  </Badge>
                )}
              </div>
              <div className="mt-0.5 text-[11px] text-saathi-ink-subtle">{item.desc}</div>
            </div>
            <input
              type="checkbox"
              checked={privacySettings[item.key]}
              onChange={(e) => updatePrivacySettings({ [item.key]: e.target.checked })}
              className="h-4 w-4 shrink-0 accent-[#167D78]"
            />
          </label>
        ))}
      </div>
    </section>
  )
}
