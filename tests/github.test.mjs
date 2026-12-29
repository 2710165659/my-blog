import { test } from 'node:test'
import assert from 'node:assert/strict'
import { validSnapshot } from '../src/snapshot.ts'
import { dayKey, daysEnding } from '../src/calendar.ts'
import { refresh, projectDates, discussions, commitHistory, searchCommits } from '../scripts/github.mjs'

test('the rolling calendar includes today and handles leap years in UTC+8', () => {
  const days = daysEnding('2024-03-01')
  assert.equal(days.length, 365)
  assert.equal(days[0], '2023-03-03')
  assert.deepEqual(days.slice(-2), ['2024-02-29', '2024-03-01'])
  assert.equal(dayKey('2024-02-29T15:59:59Z'), '2024-02-29')
  assert.equal(dayKey('2024-02-29T16:00:00Z'), '2024-03-01')
})

test('only listed public original projects receive push times', () => {
  const pushed_at = '2026-11-02T20:01:00Z'
  assert.deepEqual(projectDates([
    { name: 'Circle-Bot', pushed_at, updated_at: '2026-12-01T00:00:00Z' },
    { name: 'osu-beatmap-preview', pushed_at, fork: true },
    { name: 'osu-mania-tail-maker', pushed_at, private: true },
    { name: 'unlisted', pushed_at },
  ]), { 'circle-bot': pushed_at })
})

test('activities preserve GitHub records from every repository, including repeated SHAs', () => {
  const days = ['2026-12-25', '2026-12-26']
  const items = ['owner/MaxKB', 'other/another'].map(full_name => ({
    repository: { full_name }, sha: '12345678', html_url: 'https://github.com/' + full_name + '/commit/12345678',
    commit: { message: 'fix typo\n\nbody', author: { date: '2026-12-25T20:00:00Z' } },
  }))
  const { counts, commits } = commitHistory(days, items)
  assert.deepEqual(counts, { '2026-12-25': 0, '2026-12-26': 2 })
  assert.deepEqual(commits.map(c => c.url), items.map(i => i.html_url))
  assert.equal(commits[0].title, 'fix typo')
  const issue = { repository_url: 'https://api.github.com/repos/owner/MaxKB', title: 'title', number: 2 }
  const feed = discussions([issue, { ...issue, number: 3, pull_request: {} }])
  assert.deepEqual(feed.map(i => [i.type, i.repo, i.ref]), [['Issue', 'owner/MaxKB', '#2'], ['PR', 'owner/MaxKB', '#3']])
})

test('commit search splits large ranges and paginates in newest-first order', async () => {
  const calls = []
  const records = await searchCommits(['2026-12-25', '2026-12-26'], async (_, { q, page }) => {
    calls.push(q)
    if (calls.length === 1) return { total_count: 1001 }
    if (page) return { items: ['last'] }
    if (q.includes('author-date:2026-12-26')) return { total_count: 101, items: Array(100).fill('new') }
    return { total_count: 1, items: ['old'] }
  })
  assert.equal(calls.length, 4)
  assert.match(calls[1], /2026-12-26T00:00:00\+08:00\.\.2026-12-26T23:59:59\+08:00/)
  assert.deepEqual(records.slice(-3), ['new', 'last', 'old'])
  await assert.rejects(searchCommits(['2026-12-25'], async () => ({ total_count: 1, items: [] })), /pagination/)
})


test('failed GitHub requests preserve local data and stop CI publication', async t => {
  const { mkdtemp, writeFile, readFile, rm } = await import('node:fs/promises')
  const { tmpdir } = await import('node:os')
  const { join } = await import('node:path')
  const cwd = process.cwd()
  const ci = process.env.GITHUB_ACTIONS
  const folder = await mkdtemp(join(tmpdir(), 'blog-test-'))
  t.after(async () => {
    process.chdir(cwd)
    if (ci == null) delete process.env.GITHUB_ACTIONS
    else process.env.GITHUB_ACTIONS = ci
    await rm(folder, { recursive: true, force: true })
  })
  process.chdir(folder)
  delete process.env.GITHUB_ACTIONS
  t.mock.method(globalThis, 'fetch', async () => { throw Error('offline') })
  t.mock.method(console, 'warn', () => {})
  t.mock.method(console, 'log', () => {})
  await refresh()
  const file = '.temp/github.json'
  const first = JSON.parse(await readFile(file, 'utf8'))
  assert.deepEqual(first.counts, {})
  const snapshot = { ...first, fetchedAt: 1, counts: { '2026-02-13': 3 } }
  await writeFile(file, JSON.stringify(snapshot))
  await refresh()
  assert.deepEqual(JSON.parse(await readFile(file, 'utf8')), snapshot)
  process.env.GITHUB_ACTIONS = 'true'
  await assert.rejects(refresh(), /incomplete GitHub snapshot/)
  assert.deepEqual(JSON.parse(await readFile(file, 'utf8')), snapshot)
})

test('only accept a complete calendar and valid activity links for public snapshots', () => {
  const at = '2026-12-28T03:00:00Z'
  const entry = { title: 'New', repo: 'owner/repo', ref: '#1', url: 'https://github.com/owner/repo/issues/1', at }
  const snapshot = {
    fetchedAt: Date.parse(at), dates: { repo: at },
    counts: Object.fromEntries(daysEnding('2026-12-28').map(day => [day, 0])),
    discussions: [{ ...entry, type: 'Issue' }, { ...entry, type: 'PR' }],
    commits: [{ ...entry, type: 'Commit' }],
  }
  assert.ok(validSnapshot(snapshot))
  for (const patch of [
    { counts: {} }, { counts: { ...snapshot.counts, '2026-12-28': -1 } },
    { commits: [{ ...entry, type: 'Commit', url: 'javascript:alert(1)' }] },
    { discussions: [{ ...entry, type: 'Issue', at: 'bad date' }] },
    { discussions: null }, { dates: {} }, { fetchedAt: undefined },
  ]) assert.equal(validSnapshot({ ...snapshot, ...patch }), false)
})
