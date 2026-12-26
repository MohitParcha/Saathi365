export function formatShortDate(isoDate: string): string {
  const d = new Date(isoDate.length === 10 ? `${isoDate}T00:00:00` : isoDate)
  if (Number.isNaN(d.getTime())) return isoDate
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatTimeAgo(isoTimestamp: string): string {
  const now = new Date('2026-12-26T10:30:00+05:30').getTime()
  const ts = new Date(isoTimestamp).getTime()
  if (Number.isNaN(ts)) return isoTimestamp
  const diffMin = Math.round((now - ts) / 60000)
  if (diffMin <= 2) return 'Just now'
  if (diffMin < 60) return `${diffMin} min ago`
  const diffHrs = Math.round(diffMin / 60)
  if (diffHrs < 24) return `${diffHrs} hr${diffHrs === 1 ? '' : 's'} ago`
  const diffDays = Math.round(diffHrs / 24)
  return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`
}

export function formatTimestamp(isoTimestamp: string): string {
  const d = new Date(isoTimestamp)
  if (Number.isNaN(d.getTime())) return isoTimestamp
  return d.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function nowIso(): string {
  return new Date().toISOString()
}
