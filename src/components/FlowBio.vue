<script setup lang="ts">
import { layoutNextLine, prepareWithSegments, type LayoutCursor } from '@chenglou/pretext'
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { bio } from '../content'

const props = defineProps<{ motion: boolean }>()
const area = ref<HTMLElement>()
const disc = ref<HTMLElement>()
const pieces = ref<{ text: string; x: number; y: number }[]>([])
const height = ref(0)
let width = 0, radius = 0, leading = 0, frame = 0
let x = 0, y = 0, tx = 0, ty = 0
let text: ReturnType<typeof prepareWithSegments>

// Each line can have two available intervals on opposite sides of the record.
function layout() {
  const rows = []
  let cursor: LayoutCursor = { segmentIndex: 0, graphemeIndex: 0 }
  for (let top = 0; ; top += leading) {
    const distance = Math.max(0, Math.abs(top + leading / 2 - y) - leading / 2)
    const half = Math.sqrt(Math.max(0, (radius + 9) ** 2 - distance ** 2))
    const spans = half ? [[0, x - half], [x + half, width]] : [[0, width]]
    for (const [from, to] of spans) {
      if (half && to - from < 58) continue
      const line = layoutNextLine(text, to - from, cursor)
      if (!line) {
        pieces.value = rows
        height.value = Math.max(height.value, top + (rows.at(-1)?.y === top ? leading : 0))
        return
      }
      if (half && line.width > to - from + 1) continue
      rows.push({ text: line.text, x: from, y: top })
      cursor = line.end
    }
  }
}

function animate() {
  const rest = Math.hypot(tx - x, ty - y) < 1 || !props.motion
  x = rest ? tx : x + (tx - x) * .18
  y = rest ? ty : y + (ty - y) * .18
  disc.value!.style.transform = `translate(${x - radius}px,${y - radius}px)`
  layout()
  frame = rest ? 0 : requestAnimationFrame(animate)
}

function moveTo(left: number, top: number) {
  if (!width) return
  tx = Math.min(width - radius, Math.max(radius, left))
  ty = Math.min(height.value - radius, Math.max(radius, top))
  if (!frame) frame = requestAnimationFrame(animate)
}

function follow(event: PointerEvent) {
  if (!props.motion) return
  const box = area.value!.getBoundingClientRect()
  moveTo(event.clientX - box.left, event.clientY - box.top)
}

function reset() {
  moveTo(width * .74, radius + leading)
}

function measure() {
  const el = area.value!
  const style = getComputedStyle(el)
  if (!el.clientWidth || width === el.clientWidth) return
  width = el.clientWidth
  leading = parseFloat(style.lineHeight)
  radius = disc.value!.offsetWidth / 2
  text = prepareWithSegments(bio, style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily)
  height.value = 2 * radius + leading * 2
  reset()
  x = tx
  y = ty
}
const observer = new ResizeObserver(measure)
onMounted(async () => {
  await document.fonts.ready
  if (area.value) observer.observe(area.value)
})
watch(() => props.motion, reset)
onUnmounted(() => {
  cancelAnimationFrame(frame)
  observer.disconnect()
})
</script>

<template>
  <div ref="area" class="flow" :style="{ minHeight: height + 'px' }"
       @pointermove="follow" @pointerdown="follow" @pointerleave="$event.pointerType === 'mouse' && reset()">
    <p :class="{ accessible: pieces.length }">{{ bio }}</p>
    <div aria-hidden="true">
      <span v-for="(piece,i) in pieces" :key="i" :style="{left: piece.x+'px', top: piece.y+'px'}">{{ piece.text }}</span>
      <div ref="disc" class="disc" :style="{ visibility: pieces.length ? 'visible' : 'hidden' }"></div>
    </div>
  </div>
</template>

<style scoped>
.flow { position: relative; font-size: clamp(16px,1.32vw,22px); line-height: 2; cursor: crosshair }
.accessible { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%) }
.flow span { position: absolute; white-space: pre }
.disc { position: absolute; top: 0; left: 0; width: clamp(82px,9vw,150px); aspect-ratio: 1; pointer-events: none }
.disc::before {
  content: ''; position: absolute; inset: 0; border-radius: 50%; border: 1px solid #fff7;
  background: radial-gradient(circle, #161414 4%, var(--red) 5% 27%,transparent 28%),
    conic-gradient(#fff0, #fff4, #fff0 30% 50%,#fff4, #fff0 78%),
    repeating-radial-gradient(circle, #171717 0 2px, #393939 2px 3px);
  animation: spin 5s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg) } }
</style>
