import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Compass, RotateCcw, X } from 'lucide-react'
import { useSaathi } from '../../context/SaathiContext'
import { WALKTHROUGH_STEPS } from '../../data/seedData'

export function WalkthroughOverlay() {
  const navigate = useNavigate()
  const {
    walkthroughActive,
    walkthroughStepIndex,
    nextWalkthroughStep,
    prevWalkthroughStep,
    exitWalkthrough,
    resetDemoData,
  } = useSaathi()

  const step = WALKTHROUGH_STEPS[walkthroughStepIndex]

  useEffect(() => {
    if (!walkthroughActive || !step) return
    navigate(step.route)
  }, [walkthroughActive, step, navigate])

  if (!walkthroughActive || !step) return null

  const progressPct = Math.round(((walkthroughStepIndex + 1) / WALKTHROUGH_STEPS.length) * 100)

  return (
    <div
      role="region"
      aria-label="Product walkthrough guide"
      className="fixed right-4 bottom-4 left-4 z-40 rounded-2xl border border-saathi-secondary/30 bg-saathi-primary p-4 text-saathi-white shadow-2xl animate-fade-in sm:left-auto sm:w-[390px]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-saathi-secondary text-white">
            <Compass className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-saathi-accent">
              {step.subtitle}
            </div>
            <h3 className="font-display text-sm font-bold leading-snug">{step.title}</h3>
          </div>
        </div>
        <button
          type="button"
          onClick={exitWalkthrough}
          aria-label="Exit walkthrough"
          className="rounded-lg p-1 text-white/70 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
        <div
          className="h-full rounded-full bg-saathi-accent transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <p className="mt-3 text-xs leading-relaxed text-white/85">{step.description}</p>
      {step.actionHint && (
        <div className="mt-2 rounded-lg bg-white/10 px-2.5 py-1.5 text-[11px] font-medium text-saathi-accent">
          Try: {step.actionHint}
        </div>
      )}

      <div className="mt-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-[11px] font-medium text-white/80 transition hover:bg-white/20 hover:text-white"
          >
            <RotateCcw className="h-3 w-3" />
            Reset Demo
          </button>
          <button
            type="button"
            onClick={exitWalkthrough}
            className="rounded-lg px-2 py-1.5 text-[11px] font-medium text-white/70 hover:text-white"
          >
            Exit
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={walkthroughStepIndex === 0}
            onClick={prevWalkthroughStep}
            className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20 disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Back
          </button>
          <button
            type="button"
            onClick={nextWalkthroughStep}
            className="inline-flex items-center gap-1 rounded-lg bg-saathi-secondary px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-saathi-secondary/90"
          >
            {walkthroughStepIndex === WALKTHROUGH_STEPS.length - 1 ? 'Finish' : 'Next'}
            {walkthroughStepIndex < WALKTHROUGH_STEPS.length - 1 && (
              <ChevronRight className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
