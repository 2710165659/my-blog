<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ChevronLeft, ChevronRight, CircleDot, GitCommitHorizontal, GitPullRequest } from '@lucide/vue'
import { entries } from '../github'
import { dayKey } from '../calendar'

const icons = { Commit: GitCommitHorizontal, Issue: CircleDot, PR: GitPullRequest }
const tabs = ['概览', ...Object.keys(icons)]
const selected = ref('概览')
const page = ref(0)
const filtered = computed(() => selected.value === '概览'
  ? entries.value.filter((e, i) => entries.value.findIndex(item => item.type === e.type) === i)
  : entries.value.filter(e => e.type === selected.value))
const pages = computed(() => Math.ceil(filtered.value.length / 3))
watch(pages, n => { page.value = Math.max(0, Math.min(page.value, n - 1)) })
function repoName(repo: string) {
  const name = repo.replace(/^2710165659\//, '')
  return name === 'xuan_yuan-osu-skin' ? 'LazerMix' : name
}
</script>

<template>
  <div class="activity">
    <div class="activity-heading"><h1 data-wind>近期活动</h1><span class="script">GitHub</span></div>
    <div class="activity-tabs" role="group" aria-label="活动类型">
      <button v-for="tab in tabs" :key="tab" :aria-pressed="selected === tab"
        @click="selected = tab; page = 0">{{ tab }}</button>
    </div>
    <div class="feed" aria-live="polite">
      <a v-for="item in filtered.slice(page * 3, page * 3 + 3)" :key="item.url" :href="item.url"
         target="_blank" rel="noopener" :title="item.title">
        <i :class="item.type"><component :is="icons[item.type as keyof typeof icons]" :size="19"/></i>
        <div>
          <div class="byline">
            <strong>{{ item.type }}</strong>
            <span>{{ repoName(item.repo) }} {{ item.ref }}</span>
            <time :datetime="item.at">{{ dayKey(item.at).replaceAll('-', '.') }}</time>
          </div>
          <div class="subject">{{ item.title }}</div>
        </div>
      </a>
      <p v-if="!filtered.length">暂时没有可显示的公开记录。</p>
    </div>
    <div v-if="pages > 1" class="paging">
      <button aria-label="上一页活动" :disabled="!page" @click="page--"><ChevronLeft :size="18"/></button>
      {{ page + 1 }} / {{ pages }}
      <button aria-label="下一页活动" :disabled="page + 1 === pages" @click="page++"><ChevronRight :size="18"/></button>
    </div>
  </div>
</template>

<style scoped>
.activity { width: min(44vw, 590px); position: relative }
.activity-heading, .activity-tabs, .byline, .paging { display: flex; align-items: center }
.activity-heading { gap: 24px }
.activity-heading .script { transform: rotate(-7deg) translateY(4px); font-size: clamp(30px, 3vw, 46px) }
.activity-tabs { gap: clamp(23px, 2.5vw, 40px); margin: 22px 0 8px; font-weight: 800; color: var(--muted) }
.activity-tabs button { position: relative; padding: 6px 2px }
.activity-tabs button:hover, .activity-tabs [aria-pressed=true] { color: #246893 }
.activity-tabs [aria-pressed=true]::after { content: ''; position: absolute; inset: auto 0 2px; height: 7px; border-radius: 82% 22% 79% 25%; background: #89ccf593; z-index: -1; transform: rotate(-3deg) }
.feed { --row: clamp(76px, 6.15vw, 93px); min-height: calc(3 * var(--row)) }
.feed a { display: grid; grid-template-columns: auto minmax(0,1fr); align-items: center; gap: 15px; position: relative; height: var(--row) }
.feed a:not(:last-child)::after { content: ''; position: absolute; left: 17px; top: calc(50% + 20px); height: calc(100% - 40px); border-left: 2px dotted #8ab8d478 }
.feed i { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 50% 43% 53% 47%; background: #cee8fa; color: #2c71a6 }
.feed .Issue { color: #237973; background: #d5efee }
.feed .PR { color: #6f68a7; background: #e3e5ff }
.byline { gap: 9px; color: var(--muted); font-size: 13px; font-weight: 650 }
.byline strong { color: var(--blue); font-weight: 850; font-size: 14px }
.byline span, .subject { text-overflow: ellipsis; overflow: hidden; white-space: nowrap }
.byline time { flex: none; margin-left: auto }
.subject { font-weight: 700; margin-top: 3px; font-size: clamp(15px, 1.22vw, 19px); text-shadow: 0 1px 5px #fff }
.feed a:hover .subject { color: var(--blue); text-decoration: underline; text-decoration-color: #96c4e9; text-underline-offset: 4px }
.paging { position: absolute; right: 0; bottom: -32px; gap: 8px; font-size: 13px; font-weight: 750; color: var(--blue) }
.paging button { width: 32px; height: 32px; border-radius: 50%; background: #fff9 }
.paging button:disabled { opacity: .4; cursor: default }
@media (max-width: 950px) { .activity { width: 50vw } }
@media (max-width: 720px) {
  .activity { width: 100% }
  .activity-tabs { margin: 12px 0 4px; gap: clamp(16px,6vw,32px); font-size: 15px }
  .feed { --row: 72px }
  .feed a { gap: 10px }
  .byline { font-size: 12px; gap: 6px }
}
</style>
