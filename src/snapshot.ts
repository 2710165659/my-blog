export interface Entry {
  type: 'Commit' | 'Issue' | 'PR'
  title: string
  url: string
  repo: string
  ref: string
  at: string
}

export interface Snapshot {
  fetchedAt?: number
  dates: Record<string, string>
  counts: Record<string, number>
  discussions: Entry[]
  commits: Entry[]
}

function validTime(value: unknown) {
  return typeof value === 'string' && Number.isFinite(Date.parse(value))
}

function validEntry(item: Entry, commit: boolean) {
  return item && (commit ? item.type === 'Commit' : item.type === 'Issue' || item.type === 'PR') &&
    typeof item.title === 'string' && typeof item.repo === 'string' && typeof item.ref === 'string' &&
    typeof item.url === 'string' && item.url.startsWith('https://github.com/') && validTime(item.at)
}

// Reject partial or malformed responses before replacing either the rendered site or the cache.
export function validSnapshot(data: unknown): data is Snapshot & { fetchedAt: number } {
  if (!data || typeof data !== 'object') return false
  const s = data as Snapshot
  if (!Number.isSafeInteger(s.fetchedAt) || !s.dates || !s.counts ||
      !Array.isArray(s.discussions) || !Array.isArray(s.commits)) return false
  const days = Object.entries(s.counts)
  return Object.keys(s.dates).length > 0 && Object.values(s.dates).every(validTime) &&
    days.length === 365 && days.every(([day, n], i) =>
      /^\d{4}-\d{2}-\d{2}$/.test(day) && Date.parse(day) === Date.parse(days[0][0]) + i * 86400000 &&
      Number.isSafeInteger(n) && n >= 0) &&
    s.discussions.every(item => validEntry(item, false)) && s.commits.every(item => validEntry(item, true))
}
