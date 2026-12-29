import { computed, shallowRef } from 'vue'
import snapshot from '../.temp/github.json'
import { projects } from './content'
import { dayKey } from './calendar'
import { validSnapshot, type Snapshot } from './snapshot'

const current = shallowRef(snapshot as Snapshot)
export const sortedProjects = computed(() => {
  const dates = current.value.dates
  return [...projects]
    .sort((a, b) => (dates[b.repo] ?? '').localeCompare(dates[a.repo] ?? ''))
    .map(p => ({ ...p, date: dates[p.repo] ? dayKey(dates[p.repo]) : '' }))
})
export type DatedProject = typeof sortedProjects.value[number]
export const counts = computed(() => current.value.counts)
export const entries = computed(() => [...current.value.commits, ...current.value.discussions]
  .sort((a, b) => Date.parse(b.at) - Date.parse(a.at)))

const cacheKey = 'blog:github:v1'
const interval = 15 * 60 * 1000
const sources = [
  'https://raw.githubusercontent.com/2710165659/my-blog/activity-data/github.json',
  'https://api.github.com/repos/2710165659/my-blog/contents/github.json?ref=activity-data',
]

function apply(data: Snapshot) {
  if ((data.fetchedAt ?? 0) > (current.value.fetchedAt ?? 0)) current.value = data
}

// Start after hydration so the initial render always matches the prebuilt HTML.
export function watchActivity() {
  let checking = false
  let lastCheck = 0
  async function check() {
    if (checking || document.hidden) return
    try {
      const cache = JSON.parse(localStorage.getItem(cacheKey) ?? 'null')
      if (validSnapshot(cache?.data)) {
        apply(cache.data)
        if (Number.isFinite(cache.checkedAt) && cache.checkedAt <= Date.now()) {
          lastCheck = Math.max(lastCheck, cache.checkedAt)
        }
      }
    } catch { /* Storage is optional. */ }
    if (!navigator.onLine || Date.now() - lastCheck < interval) return
    checking = true
    try {
      for (const source of sources) {
        try {
          const response = await fetch(source, {
            signal: AbortSignal.timeout(8000), credentials: 'omit', cache: 'no-cache',
            headers: { Accept: 'application/vnd.github.raw+json' },
          })
          if (!response.ok) continue
          const data: unknown = await response.json()
          if (!validSnapshot(data)) continue
          apply(data)
          lastCheck = Date.now()
          try {
            localStorage.setItem(cacheKey, JSON.stringify({ checkedAt: lastCheck, data: current.value }))
          } catch { /* Keep using the in-memory copy. */ }
          break
        } catch { /* Try the alternate source, then retain the last valid snapshot. */ }
      }
    } finally {
      checking = false
    }
  }
  void check()
  const timer = window.setInterval(check, interval)
  document.addEventListener('visibilitychange', check)
  window.addEventListener('online', check)
  return () => {
    clearInterval(timer)
    document.removeEventListener('visibilitychange', check)
    window.removeEventListener('online', check)
  }
}
