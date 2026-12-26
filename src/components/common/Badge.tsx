import type { ReactNode } from 'react'

export type BadgeTone = 'mint' | 'navy' | 'neutral' | 'amber' | 'rose' | 'teal'

const TONE_CLASSES: Record<BadgeTone, string> = {
  mint: 'bg-saathi-accent text-saathi-secondary border border-saathi-secondary/15',
  teal: 'bg-saathi-secondary text-saathi-white border border-saathi-secondary',
  navy: 'bg-saathi-primary text-saathi-white border border-saathi-primary',
  neutral: 'bg-saathi-surface-alt text-saathi-ink-muted border border-saathi-border',
  amber: 'bg-saathi-amber-bg text-saathi-amber-text border border-amber-200',
  rose: 'bg-saathi-rose-bg text-saathi-rose-text border border-rose-200',
}

interface BadgeProps {
  children: ReactNode
  tone?: BadgeTone
  className?: string
}

export function Badge({ children, tone = 'neutral', className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex max-w-full shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-tight ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  )
}
