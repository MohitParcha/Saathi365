import { CheckCircle2, HeartPulse } from 'lucide-react'

const STACK_ITEMS = [
  'React',
  'Vite',
  'TypeScript',
  'Tailwind CSS',
  'React Router',
  'Recharts',
  'Lucide React',
]

export function HomePage() {
  return (
    <main className="min-h-screen bg-saathi-background px-6 py-16 text-saathi-primary">
      <div className="mx-auto max-w-2xl rounded-2xl bg-saathi-white p-8 shadow-sm ring-1 ring-saathi-primary/5">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-saathi-accent text-saathi-secondary">
            <HeartPulse className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-saathi-primary">
              SAATHI 365
            </h1>
            <p className="text-sm text-saathi-primary/70">
              Project environment initialized
            </p>
          </div>
        </div>

        <p className="mb-6 text-sm leading-relaxed text-saathi-primary/80">
          The development environment, routing, styling, and brand design tokens are ready.
          Application feature development has not started yet.
        </p>

        <div className="flex flex-wrap gap-2">
          {STACK_ITEMS.map((item) => (
            <span
              key={item}
              className="inline-flex items-center gap-1.5 rounded-full bg-saathi-accent px-3 py-1 text-xs font-medium text-saathi-secondary"
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {item}
            </span>
          ))}
        </div>
      </div>
    </main>
  )
}
