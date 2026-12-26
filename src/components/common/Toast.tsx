import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { useSaathi } from '../../context/SaathiContext'

export function Toast() {
  const { toast, dismissToast } = useSaathi()
  if (!toast) return null

  const icon =
    toast.type === 'success' ? (
      <CheckCircle2 className="h-4 w-4 shrink-0 text-saathi-accent" />
    ) : toast.type === 'warning' ? (
      <AlertCircle className="h-4 w-4 shrink-0 text-amber-300" />
    ) : (
      <Info className="h-4 w-4 shrink-0 text-saathi-accent" />
    )

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2.5 rounded-xl bg-saathi-primary px-4 py-2.5 text-sm font-medium text-saathi-white shadow-lg ring-1 ring-white/10 animate-fade-in"
    >
      {icon}
      <span>{toast.title}</span>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Dismiss notification"
        className="ml-1 rounded-lg p-1 text-white/70 transition hover:bg-white/10 hover:text-white"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}
