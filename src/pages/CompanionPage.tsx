import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  MessageCircleHeart,
  Send,
  ShieldAlert,
  Trash2,
} from 'lucide-react'
import { useSaathi } from '../context/SaathiContext'
import type { CompanionMessage } from '../types/saathi'
import { formatTimestamp } from '../utils/format'
import { Badge } from '../components/common/Badge'

const SUGGESTED_PROMPTS = [
  'Why has my progress declined?',
  'What should I focus on today?',
  'Help me record breakfast.',
  'I missed my walking goal.',
  'Show me my weekly progress.',
]

export function CompanionPage() {
  const navigate = useNavigate()
  const {
    companionMessages,
    sendCompanionMessage,
    clearCompanionHistory,
    isCompanionTyping,
    logQuickBreakfast,
  } = useSaathi()

  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [companionMessages, isCompanionTyping])

  const handleSend = (e: FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isCompanionTyping) return
    sendCompanionMessage(input)
    setInput('')
  }

  const handleAction = (actionType: CompanionMessage['actionType']) => {
    if (actionType === 'log_breakfast') logQuickBreakfast()
    else if (actionType === 'go_missions') navigate('/missions')
    else if (actionType === 'go_journey') navigate('/journey')
    else if (actionType === 'go_nudges') navigate('/nudges')
    else if (actionType === 'go_care_team') navigate('/care-team')
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge tone="mint">UNDERSTAND · Guided Companion Simulation</Badge>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-saathi-primary">
            Saathi Companion
          </h1>
          <p className="mt-1 text-sm text-saathi-ink-muted">
            Predefined educational guidance personalised with Rajesh&apos;s fictional history — no external AI API required.
          </p>
        </div>

        <button
          type="button"
          onClick={clearCompanionHistory}
          className="inline-flex items-center gap-1.5 rounded-xl border border-saathi-border bg-saathi-white px-3 py-2 text-xs font-semibold text-saathi-ink-muted hover:border-saathi-rose-text/30 hover:text-saathi-rose-text"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear conversation
        </button>
      </div>

      {/* Safety Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-saathi-amber-bg/55 px-4 py-3 text-xs text-saathi-amber-text">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
        <p className="leading-relaxed">
          <strong>Safety notice:</strong> Saathi Companion does not diagnose, prescribe, suggest medication changes, or interpret glucose values as clinical conclusions. Always consult <strong>Dr. Mehta</strong> for medical decisions.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_290px]">
        {/* Chat Card */}
        <section className="flex h-[560px] flex-col overflow-hidden rounded-2xl border border-saathi-border bg-saathi-white shadow-xs">
          <div className="flex items-center gap-2.5 border-b border-saathi-border bg-saathi-background/60 px-5 py-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-saathi-secondary text-white">
              <MessageCircleHeart className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-saathi-primary">Saathi Companion</div>
              <div className="text-[11px] text-saathi-ink-subtle">
                Educational assistant · Uses live demo logs
              </div>
            </div>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
            {companionMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-saathi-primary text-white rounded-br-md'
                      : msg.safetyNotice
                        ? 'border border-amber-300 bg-saathi-amber-bg/65 text-saathi-primary rounded-bl-md'
                        : 'border border-saathi-border bg-saathi-background text-saathi-primary rounded-bl-md'
                  }`}
                >
                  {msg.text}
                  {msg.actionLabel && msg.actionType && (
                    <button
                      type="button"
                      onClick={() => handleAction(msg.actionType)}
                      className="mt-3 flex items-center gap-1.5 rounded-xl bg-saathi-secondary px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-saathi-secondary/90"
                    >
                      {msg.actionLabel}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <span className="mt-1 px-1 text-[10px] text-saathi-ink-subtle">
                  {msg.sender === 'user' ? 'You' : 'Saathi'} · {formatTimestamp(msg.timestamp)}
                </span>
              </div>
            ))}

            {isCompanionTyping && (
              <div className="flex items-start">
                <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-saathi-border bg-saathi-background px-4 py-3">
                  <span className="typing-dot h-2 w-2 rounded-full bg-saathi-secondary" />
                  <span className="typing-dot h-2 w-2 rounded-full bg-saathi-secondary" />
                  <span className="typing-dot h-2 w-2 rounded-full bg-saathi-secondary" />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={handleSend} className="border-t border-saathi-border bg-saathi-white p-3">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about your habits, weekly progress, or meal logging..."
                className="flex-1 rounded-xl border border-saathi-border bg-saathi-background px-3.5 py-2.5 text-sm text-saathi-primary placeholder:text-saathi-ink-subtle focus:border-saathi-secondary focus:bg-saathi-white focus:outline-none focus:ring-2 focus:ring-saathi-secondary/20"
              />
              <button
                type="submit"
                disabled={!input.trim() || isCompanionTyping}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-saathi-secondary px-4 text-xs font-semibold text-white transition hover:bg-saathi-secondary/90 disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </div>
          </form>
        </section>

        {/* Suggested Prompts Sidebar */}
        <aside className="space-y-4">
          <section className="rounded-2xl border border-saathi-border bg-saathi-white p-4 shadow-xs">
            <h2 className="font-display text-sm font-bold text-saathi-primary">Suggested Prompts</h2>
            <p className="mt-1 text-[11px] text-saathi-ink-subtle">
              Tap any prompt to see how Saathi uses Rajesh&apos;s recent history.
            </p>
            <div className="mt-3 space-y-2">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={isCompanionTyping}
                  onClick={() => sendCompanionMessage(prompt)}
                  className="w-full rounded-xl border border-saathi-border bg-saathi-background/70 px-3 py-2.5 text-left text-xs font-medium text-saathi-primary transition hover:border-saathi-secondary hover:bg-saathi-accent/40 disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-saathi-border bg-saathi-background p-4 text-xs text-saathi-ink-muted">
            <div className="font-semibold text-saathi-primary">Try the safety guardrail</div>
            <p className="mt-1 text-[11px]">
              Ask a medication question like &ldquo;Should I change my insulin dose?&rdquo; to see how Saathi safely defers to Dr. Mehta.
            </p>
            <button
              type="button"
              disabled={isCompanionTyping}
              onClick={() => sendCompanionMessage('Should I change my medication dose?')}
              className="mt-2.5 text-[11px] font-semibold text-saathi-secondary hover:underline"
            >
              Test safety referral →
            </button>
          </section>
        </aside>
      </div>
    </div>
  )
}
