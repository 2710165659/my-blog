import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { setTimeout as wait } from 'node:timers/promises'
import { validSnapshot } from '../src/snapshot.ts'
import { github, projects } from '../src/content.ts'
import { dayKey, daysEnding } from '../src/calendar.ts'

const user = github.split('/').at(-1)
const author = 'author:' + user + ' is:public'
const file = '.temp/github.json'

async function request(path, params) {
  const headers = { Accept: 'application/vnd.github+json' }
  if (process.env.GH_TOKEN) headers.Authorization = 'Bearer ' + process.env.GH_TOKEN
  const url = 'https://api.github.com/' + path + '?' + new URLSearchParams({ per_page: 100, ...params })
  // Space out paginated searches on Actions runners to avoid burst limits.
  if (process.env.GITHUB_ACTIONS && params.page > 1 && path === 'search/commits') await wait(3000)
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(url, { headers, signal: AbortSignal.timeout(18000) })
    if (response.ok) {
      const data = await response.json()
      if (!data.incomplete_results) return data
    }
    const message = response.ok ? 'incomplete results' : (await response.json().catch(() => null))?.message
    const error = path + ' page ' + (params.page || 1) + ' HTTP ' + response.status + ': ' + (message || response.statusText)
    if (attempt >= 2 || ![200, 403, 429, 502, 503, 504].includes(response.status)) throw Error(error)
    const retryAfter = Number(response.headers.get('retry-after'))
    const exhausted = response.headers.get('x-ratelimit-remaining') === '0'
    const reset = Number(response.headers.get('x-ratelimit-reset')) - Date.now() / 1000
    // Secondary rate limits can return 403 without Retry-After, even with quota left.
    const backoff = [403, 429].includes(response.status) ? 63 * (2 ** attempt) : 2
    const seconds = Math.max(retryAfter, exhausted && reset > 0 ? Math.ceil(reset) + 3 : 0) || backoff
    if (seconds > 180) throw Error(error)
    console.warn(error + ' (retrying in ' + seconds + 's)')
    await wait(seconds * 1000)
  }
}

export function projectDates(repos) {
  const dates = {}
  for (const { name, pushed_at, fork, private: hidden } of repos) {
    const match = projects.find(p => p.repo.toLowerCase() === name.toLowerCase())
    if (match && pushed_at && !fork && !hidden) dates[match.repo] = pushed_at
  }
  return dates
}

async function repositories() {
  const repos = []
  for (let page = 1; ; page++) {
    const batch = await request('users/' + user + '/repos', { sort: 'pushed', type: 'owner', page })
    repos.push(...batch)
    if (batch.length < 100) return projectDates(repos)
  }
}

function title(text) {
  return text.split(/\r?\n/)[0]
}

export function discussions(items) {
  const entries = []
  for (const item of items) {
    const repo = item.repository_url.split('/').slice(-2).join('/')
    entries.push({
      type: item.pull_request ? 'PR' : 'Issue', repo, title: title(item.title),
      url: item.html_url, at: item.created_at, ref: '#' + item.number,
    })
  }
  return ['Issue', 'PR'].flatMap(type => entries.filter(e => e.type === type).slice(0, 12))
}

// Split large date ranges before reaching GitHub's 1,000-result search limit.
export async function searchCommits(days, query = request) {
  const q = author + ' author-date:' + days[0] + 'T00:00:00+08:00..' + days.at(-1) + 'T23:59:59+08:00'
  const params = { q, sort: 'author-date', order: 'desc' }
  const { total_count, items } = await query('search/commits', params)
  if (total_count > 1000) {
    if (days.length === 1) throw Error('Too many commits on ' + days[0])
    const mid = Math.floor(days.length / 2)
    return [...await searchCommits(days.slice(mid), query), ...await searchCommits(days.slice(0, mid), query)]
  }
  for (let page = 2; page <= Math.ceil(total_count / 100); page++) {
    const next = await query('search/commits', { ...params, page })
    items.push(...next.items)
  }
  if (items.length !== total_count) throw Error('Commit search changed during pagination')
  return items
}

export function commitHistory(days, items) {
  const counts = Object.fromEntries(days.map(day => [day, 0]))
  const commits = []
  for (const { sha, commit, repository, html_url } of items) {
    const at = commit.author.date
    const day = dayKey(at)
    if (!Object.hasOwn(counts, day)) throw Error('Unexpected date in commit search: ' + day)
    counts[day]++
    if (commits.length < 12) commits.push({
      type: 'Commit', repo: repository.full_name, title: title(commit.message),
      url: html_url, at, ref: sha.slice(0, 7),
    })
  }
  return { counts, commits }
}

export async function refresh() {
  let cached
  try { cached = JSON.parse(await readFile(file, 'utf8')) } catch { /* First build */ }
  const today = dayKey(new Date())
  if (cached?.fetchedAt && dayKey(new Date(cached.fetchedAt)) === today &&
      Date.now() - cached.fetchedAt < 1800000 && !process.argv.includes('--force')) return
  const days = daysEnding(today)
  const data = cached ?? { dates: {}, discussions: [], counts: {}, commits: [] }
  const jobs = {
    projects: async () => ({ dates: await repositories() }),
    discussions: async () => {
      // Keep both categories populated even after a long run of only issues or PRs.
      const items = []
      for (const kind of ['issue', 'pr']) {
        const result = await request('search/issues', {
          q: author + ' is:' + kind, sort: 'created', order: 'desc', per_page: 12,
        })
        items.push(...result.items)
      }
      return { discussions: discussions(items) }
    },
    commits: async () => commitHistory(days, await searchCommits(days)),
  }
  let complete = true
  for (const [name, run] of Object.entries(jobs)) {
    try { Object.assign(data, await run()) }
    catch (error) {
      complete = false
      console.warn('GitHub ' + name + ': ' + error.message)
    }
  }
  if (complete) data.fetchedAt = Date.now()
  if (process.env.GITHUB_ACTIONS && (!complete || !validSnapshot(data))) {
    throw Error('Refusing to publish an incomplete GitHub snapshot')
  }
  await mkdir('.temp', { recursive: true })
  await writeFile(file, JSON.stringify(data))
  console.log('GitHub: %d projects, %d discussions, %d days', Object.keys(data.dates).length, data.discussions.length, Object.keys(data.counts).length)
}

if (import.meta.main) await refresh()
