<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'

const props = defineProps<{ enabled: boolean }>()
const flower = ref<HTMLElement>()
let pretext: typeof import('@chenglou/pretext') | undefined
let loading = false
let target: HTMLElement | null = null
let measured: HTMLElement | null = null
let active: HTMLElement | null = null
let range = 0
let layer: HTMLDivElement | undefined
interface Letter {
  el: HTMLElement
  x: number
  y: number
  offsetX: number
  offsetY: number
  angle: number
}
let letters: Letter[] = []
let frame = 0
let x = 0, y = 0

function restore() {
  if (!active) return
  flower.value?.classList.remove('visible')
  active.classList.remove('in-wind')
  active = null
  layer?.remove()
  layer = undefined
  letters = []
}

// Only measure the text under the pointer. Its original box stays in the flow,
// so the rest of the page and all interactive targets stay in place.
function split(el: HTMLElement) {
  const style = getComputedStyle(el)
  const content = el.textContent ?? ''
  const font = [style.fontWeight, style.fontSize, style.fontFamily].join(' ')
  const spacing = parseFloat(style.letterSpacing) || 0
  const box = el.getBoundingClientRect()
  const leading = parseFloat(style.lineHeight)
  if (!content || !box.width || !leading) return
  if (!pretext) return
  const { prepareWithSegments, layoutWithLines } = pretext
  const prepared = prepareWithSegments(content, font, { letterSpacing: spacing })
  const lines = layoutWithLines(prepared, box.width + .5, leading)
  if (Math.abs(lines.height - box.height) > 3) return
  range = Math.max(46, Math.min(106, parseFloat(style.fontSize) * 2.4))
  active = el
  layer = document.createElement('div')
  layer.className = 'wind-layer'
  layer.setAttribute('aria-hidden', 'true')
  Object.assign(layer.style, {
    top: box.top + 'px', left: box.left + 'px', width: box.width + 'px',
    font, lineHeight: style.lineHeight, letterSpacing: style.letterSpacing,
    color: style.color, textAlign: style.textAlign,
  })
  for (const line of lines.lines) {
    const row = document.createElement('div')
    for (const glyph of line.text) {
      const span = document.createElement('span')
      span.textContent = glyph
      row.append(span)
      letters.push({ el: span, x: 0, y: 0, offsetX: 0, offsetY: 0, angle: 0 })
    }
    layer.append(row)
  }
  document.body.append(layer)
  // Preserve the original wrapping for mixed scripts and unusual font metrics.
  for (const letter of letters) {
    const rect = letter.el.getBoundingClientRect()
    letter.x = rect.left + rect.width / 2
    letter.y = rect.top + rect.height / 2
  }
  el.classList.add('in-wind')
  flower.value?.classList.add('visible')
}

// Ease only moving glyphs, and stop requesting frames as soon as they settle.
function ease(current: number, goal: number) {
  return Math.abs(goal - current) < .1 ? goal : current + (goal - current) * .55
}

function update() {
  frame = 0
  if (target !== measured) {
    restore()
    measured = target
    if (target) split(target)
  }
  if (!active) return
  flower.value!.style.transform = 'translate3d(' + (x - 11) + 'px,' + (y - 11) + 'px,0)'
  let moving = false
  const limit = range * range
  const amplitude = Math.min(23, range * .38)
  for (const letter of letters) {
    const dx = letter.x - x
    const dy = letter.y - y
    const squared = dx * dx + dy * dy
    if (squared >= limit && !letter.offsetY && !letter.offsetX && !letter.angle) continue
    const distance = Math.sqrt(squared)
    const force = Math.max(0, 1 - distance / range) ** 2
    const shift = force * amplitude
    const tx = dx / (distance + 2) * shift * .68
    const ty = dy > 3 ? shift : -shift
    const angle = force * dx * .6
    if (tx === letter.offsetX && ty === letter.offsetY && angle === letter.angle) continue
    letter.offsetX = ease(letter.offsetX, tx)
    letter.offsetY = ease(letter.offsetY, ty)
    letter.angle = ease(letter.angle, angle)
    if (letter.offsetX !== tx || letter.offsetY !== ty || letter.angle !== angle) moving = true
    letter.el.style.transform = `translate(${letter.offsetX}px, ${letter.offsetY}px) rotate(${letter.angle}deg)`
  }
  if (moving) frame = requestAnimationFrame(update)
}

function move(e: PointerEvent) {
  if (!props.enabled || e.pointerType === 'touch' || e.buttons) return
  const el = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-wind], main p, main h3') : null
  target = el && !el.childElementCount ? el : null
  if (!target && !measured) return
  x = e.clientX
  y = e.clientY
  if (!pretext) {
    // Touch-only visits and pages with motion disabled never need the layout engine.
    if (!loading) {
      loading = true
      import('@chenglou/pretext').then(module => {
        pretext = module
        if (target) frame = requestAnimationFrame(update)
      }).catch(() => { loading = false })
    }
    return
  }
  if (!frame && (target !== measured || active)) frame = requestAnimationFrame(update)
}
function clear() {
  cancelAnimationFrame(frame)
  frame = 0
  target = measured = null
  restore()
}
const events = ['scroll', 'resize', 'blur', 'pointerdown'] as const
onMounted(() => {
  window.addEventListener('pointermove', move, { passive: true })
  for (const event of events) window.addEventListener(event, clear)
  document.documentElement.addEventListener('pointerleave', clear)
})
watch(() => props.enabled, clear)
onUnmounted(() => {
  clear()
  window.removeEventListener('pointermove', move)
  for (const event of events) window.removeEventListener(event, clear)
  document.documentElement.removeEventListener('pointerleave', clear)
})
</script>

<template>
  <div ref="flower" aria-hidden="true" class="wind-blossom"><span>✿</span></div>
</template>
