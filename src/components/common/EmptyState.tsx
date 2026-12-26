import type { ReactNode } from 'react'

interface EmptyStateProps {
  icon: ReactNode
  title: string
  description: string
  action?: ReactNode
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-saathi-border bg-saathi-white/80 px-6 py-12 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-saathi-accent/70 text-saathi-secondary">
        {icon}
      </div>
      <h3 className="font-display text-sm font-bold text-saathi-primary">{title}</h3>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-saathi-ink-subtle">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
