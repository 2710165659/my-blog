<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { Pause, Play, RotateCcw, Upload } from '@lucide/vue'
import init from '../trace.wasm?init'
import { demo, parseNotes, paint, type Trace, type Note } from '../beatmap'

const props = defineProps<{ motion: boolean }>()
const stage = ref<HTMLCanvasElement>()
const fileInput = ref<HTMLInputElement>()
const playing = ref(props.motion)
const ready = ref(false)
const speed = ref(1)
const now = ref(0)
const duration = ref(0)
const title = ref('FIGURE 08')
const error = ref('')
let engine: Trace
let trail: Float32Array
let notes: Note[]
let ctx: CanvasRenderingContext2D
let frame = 0
let previous = 0

function draw() {
  const next = engine.trace(now.value, notes.length)
  paint(ctx, notes, trail, next, now.value)
}

function tick(time: number) {
  if (previous) now.value = (now.value + (time - previous) * speed.value) % duration.value
  previous = time
  draw()
  frame = requestAnimationFrame(tick)
}

function refresh() {
  cancelAnimationFrame(frame)
  previous = 0
  draw()
  if (playing.value) frame = requestAnimationFrame(tick)
}

function load(data: Note[], name: string) {
  notes = data
  const buffer = new Float32Array(engine.memory.buffer, engine.notes(), notes.length * 3)
  notes.forEach((note, i) => buffer.set(note, i * 3))
  title.value = name
  duration.value = notes[notes.length - 1][0] + 650
  now.value = 0
  error.value = ''
  refresh()
}

async function read(file?: File) {
  if (!file || !ready.value) return
  try {
    if (!/\.osu$/i.test(file.name) || file.size > 8 * 1024 * 1024) {
      throw new Error('请选择不超过 8 MB 的 .osu 文件。')
    }
    const data = parseNotes(await file.text(), engine.capacity())
    if (stage.value) load(data, file.name)
  } catch (e) {
    error.value = e instanceof Error ? e.message : '文件读取失败。'
  }
}

function chooseFile() {
  const input = fileInput.value!
  read(input.files?.[0])
  input.value = ''
}

function toggle() {
  playing.value = !playing.value
  refresh()
}

onMounted(async () => {
  try {
    const instance = await init()
    if (!stage.value) return
    engine = instance.exports as unknown as Trace
    trail = new Float32Array(engine.memory.buffer, engine.trail(), engine.samples() * 2)
    ctx = stage.value.getContext('2d')!
    ctx.scale(2, 2)
    load(demo, 'FIGURE 08')
    ready.value = true
  } catch {
    error.value = '无法启动节奏实验室，请检查浏览器是否支持 WebAssembly。'
  }
})
onUnmounted(() => cancelAnimationFrame(frame))
</script>

<template>
  <div class="lab-body" @dragover.prevent @drop.prevent="read($event.dataTransfer?.files[0])">
    <h2 id="panel-title"><i class="slashes"></i>节奏实验室</h2>
    <canvas ref="stage" width="1600" height="900" aria-label="谱面物件位置与轨迹动画"></canvas>
    <div class="controls">
      <button :aria-label="playing ? '暂停' : '播放'" :disabled="!ready" @click="toggle">
        <Pause v-if="playing" /><Play v-else />
      </button>
      <input aria-label="播放进度" type="range" min="0" :max="duration" :value="now" :disabled="!ready"
        @input="now = Number(($event.target as HTMLInputElement).value); refresh()" />
      <select v-model.number="speed" aria-label="播放速度">
        <option v-for="n in [.5, 1, 1.5, 2]" :key="n" :value="n">{{ n }}×</option>
      </select>
    </div>
    <div class="tools">
      <button :disabled="!ready" @click="fileInput?.click()"><Upload :size="17"/>打开 .osu</button>
      <input ref="fileInput" type="file" hidden accept=".osu" @change="chooseFile" />
      <button :disabled="!ready" @click="load(demo,'FIGURE 08')"><RotateCcw :size="17"/>示例</button>
      <span>{{ title }}</span>
    </div>
    <p role="status">{{ error || '也可拖入本地谱面。仅在浏览器内绘制物件起点与轨迹，无音频。' }}</p>
  </div>
</template>

<style scoped>
:global(dialog.lab) { width: min(94vw, 800px) }
.lab-body { padding: 18px clamp(16px,3vw,28px) 24px }
h2 { font-size: 21px; display: flex; gap: 14px; align-items: center; margin-bottom: 18px }
.slashes { font-size: 14px }
canvas { display: block; width: 100%; background: radial-gradient(#ffffff20 1px, transparent 1px) 0 0 / 20px 20px, #141313 }
.controls, .tools, button { display: flex; align-items: center; gap: 12px }
.controls { padding: 15px 0; border-bottom: 1px solid #0003 }
input[type=range] { flex: 1; min-width: 0; accent-color: var(--red); cursor: pointer }
select { font: inherit; font-weight: bold; color: inherit; border: 0; background: transparent }
.tools { margin: 16px 0 10px; font-size: 14px }
.tools button { white-space: nowrap; font-weight: bold; gap: 6px }
button:hover { color: var(--red) }
.tools span { white-space: nowrap; text-overflow: ellipsis; overflow: hidden; margin-left: auto }
p { font-size: 13px; color: #56514d; line-height: 1.6 }
</style>
