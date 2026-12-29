<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { GitCommitHorizontal } from '@lucide/vue'
import { counts } from '../github'

const days = computed(() => Object.entries(counts.value))
const offset = computed(() => days.value.length ? new Date(days.value[0][0]).getUTCDay() : 0)
const weeks = computed(() => Math.ceil((days.value.length + offset.value) / 7))
const total = computed(() => days.value.reduce((n, [, count]) => n + count, 0))
const months = computed(() => days.value.flatMap(([date], i) => {
  const week = Math.floor((i + offset.value) / 7) + 1
  return date.endsWith('-01') && week < weeks.value ? [{ week, month: Number(date.slice(5, 7)) }] : []
}))
const active = ref(days.value.length - 1)
watch(days, (next, old) => {
  const date = old[active.value]?.[0]
  const i = next.findIndex(([day]) => day === date)
  active.value = i < 0 || active.value === old.length - 1 ? next.length - 1 : i
})

function level(count: number) {
  return count >= 10 ? 4 : count >= 5 ? 3 : count >= 2 ? 2 : count
}
function describe(i: number) {
  const [day, count] = days.value[i]
  return day.replaceAll('-', '.') + ' · ' + count + ' 次提交'
}
// Hover changes only the readout and tab stop. Re-render the grid when new counts arrive.
function select(event: Event) {
  const target = event.target
  if (!(target instanceof HTMLButtonElement)) return
  const i = Number(target.dataset.index)
  if (i === active.value) return
  const grid = event.currentTarget as HTMLElement
  grid.children[active.value].setAttribute('tabindex', '-1')
  target.tabIndex = 0
  active.value = i
}
function move(event: KeyboardEvent) {
  const delta = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[event.key]
  if (!delta || !(event.target instanceof HTMLButtonElement)) return
  event.preventDefault()
  const i = Number(event.target.dataset.index)
  const next = Math.max(0, Math.min(days.value.length - 1, i + delta))
  const grid = event.currentTarget as HTMLElement
  const cell = grid.children[next] as HTMLButtonElement
  cell.focus()
}
</script>

<template>
  <section v-if="days.length" class="calendar" aria-label="GitHub 近一年提交热力图">
    <div class="summary">
      <h2><GitCommitHorizontal :size="24" />近一年 <b>{{ total }}</b> 次提交</h2>
      <span class="range">{{ days[0][0] }} 至 {{ days.at(-1)![0] }}</span>
    </div>
    <div class="chart">
      <div class="weekdays" aria-hidden="true"><span>一</span><span>三</span><span>五</span></div>
      <div class="window">
        <div class="months" :style="{ '--weeks': weeks }">
          <span v-for="m in months" :key="m.week" :style="{ gridColumn: m.week }">{{ m.month }}月</span>
        </div>
        <div v-memo="[days]" class="squares" :style="{ '--weeks': weeks }"
          @pointerover="select" @focusin="select" @click="select" @keydown="move">
          <button v-for="([date, count], i) in days" :key="date" :data-index="i"
            :style="i === 0 ? { gridRowStart: offset + 1 } : undefined"
            :data-level="level(count)" :title="describe(i)" :aria-label="describe(i)" :tabindex="i === active ? 0 : -1"></button>
        </div>
      </div>
    </div>
    <div class="summary">
      <output>{{ describe(active) }}</output>
      <span class="legend" aria-label="颜色越深，提交次数越多">少<i v-for="n in 5" :key="n" :data-level="n-1"></i>多</span>
    </div>
  </section>
  <p v-else>暂时无法获取 GitHub 提交记录。</p>
</template>

<style scoped>
.calendar { color: var(--muted); font-size: 13px; font-weight: 650; margin-bottom: 45px }
.summary, h2, .legend { display: flex; align-items: center; gap: 8px }
.summary { justify-content: space-between; flex-wrap: wrap }
output { contain: strict; width: 13em; height: 1.6em; white-space: nowrap }
h2 { font: 750 18px/1.5 'Nunito Variable', sans-serif; color: var(--ink) }
h2 svg, h2 b { color: var(--blue) }
h2 b { font-size: 23px }
.chart { display: flex; margin: 11px 0 7px; gap: 10px; font-size: 12px }
.weekdays { display: grid; grid-template-rows: repeat(7,1fr); align-items: center; padding: 31px 0 5px; line-height: 1 }
.weekdays span:nth-child(1) { grid-row: 2 }
.weekdays span:nth-child(2) { grid-row: 4 }
.weekdays span:nth-child(3) { grid-row: 6 }
.window { direction: rtl; flex: 1; overflow-x: auto; scrollbar-width: thin; scrollbar-color: #aacde8 transparent; padding: 0 3px 5px }
.squares, .months { direction: ltr; min-width: 658px; display: grid; grid-template-columns: repeat(var(--weeks), minmax(0,1fr)); gap: clamp(3px,.3vw,5px) }
.months { height: 31px; white-space: nowrap }
.squares { grid-auto-flow: column; grid-template-rows: repeat(7,1fr) }
[data-level] { border-radius: 3px; background: #e1ecf4 }
[data-level="1"] { background: #b5daf3 }
[data-level="2"] { background: #80bce6 }
[data-level="3"] { background: #4a95cd }
[data-level="4"] { background: #2968a3 }
.squares button { aspect-ratio: 1; width: 100%; transition: transform .15s }
.squares button:is(:hover,:focus-visible) { outline: 1px solid #286399; outline-offset: 1px; transform: scale(1.07) }
.legend { gap: 4px }
.legend i { width: 13px; height: 13px }
@media (max-width: 720px) {
  .calendar { margin-bottom: 32px; font-size: 12px }
  .range { display: none }
  .squares, .months { min-width: 880px }
  .chart { gap: 5px }
}
</style>
