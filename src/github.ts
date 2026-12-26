import snapshot from '../.temp/github.json'
import { projects } from './content'
import { dayKey } from './calendar'

const dates: Record<string, string> = snapshot.dates
export const sortedProjects = [...projects]
  .sort((a, b) => (dates[b.repo] ?? '').localeCompare(dates[a.repo] ?? ''))
  .map(p => ({ ...p, date: dates[p.repo] ? dayKey(dates[p.repo]) : '' }))
export type DatedProject = typeof sortedProjects[number]

export const counts: Record<string, number> = snapshot.counts
interface Entry {
  type: string
  title: string
  url: string
  repo: string
  ref: string
  at: string
}
export const entries: Entry[] = [...snapshot.commits, ...snapshot.discussions]
  .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
