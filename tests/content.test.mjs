import { test } from 'node:test'
import assert from 'node:assert/strict'
import { projects, projectPath, sites, preview } from '../src/content.ts'
import { posts, postPath } from '../src/journal.ts'

test('project links are unique, complete and date-independent', () => {
  const paths = projects.map(projectPath)
  assert.equal(new Set(paths).size, projects.length)
  for (const p of projects) {
    assert.match(p.repo, /^[\w.-]+$/)
    assert.doesNotMatch(p.repo, /maxkb/i)
    assert.ok(!('date' in p))
    assert.doesNotMatch(projectPath(p), /xuan_yuan/i)
    assert.ok(p.stack.length && p.features.length && p.summary && p.story)
  }
})

test('journal entries link to existing project pages', () => {
  assert.equal(posts.length, 1)
  assert.equal(postPath(posts[0]), 'journal/messages-in-flight/')
  assert.equal(posts[0].project, 'circle-bot')
  for (const post of posts) {
    assert.ok(projects.some(p => p.repo === post.project))
    assert.ok(post.sections.every(section => section.length >= 2))
  }
})

test('the preview is a direct link to the hosted tool', () => {
  assert.equal(preview, 'https://osu-beatmap-preview.xywork.top/')
  assert.equal(projects.find(p => p.repo === 'osu-beatmap-preview').url, preview)
  assert.ok(sites.some(site => site.url === preview))
  assert.ok(sites.some(site => site.url === 'https://osutool.xywork.top/'))
})
