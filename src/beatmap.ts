export type Note = [time: number, x: number, y: number]

// An original silent figure-eight pattern, in 512 × 384 playfield coordinates.
export const demo: Note[] = Array.from({ length: 72 }, (_, i) => {
  const t = (i * Math.PI) / 5.5
  return [600 + 200 * i, 256 + Math.sin(t) * 198, 192 + Math.sin(2 * t) * 144]
})

export function parseNotes(text: string, limit: number): Note[] {
  const objects: Note[] = []
  let inObjects = false
  for (const line of text.split(/\r?\n/)) {
    const value = line.trim()
    if (value.startsWith('[')) inObjects = value === '[HitObjects]'
    if (!inObjects || !/^\d+,\d+,\d+,\d+,\d+/.test(value)) continue
    const [x, y, time] = value.split(',', 3).map(Number)
    if (x > 512 || y > 384 || time > 86_400_000) continue
    if (objects.length >= limit) throw new Error('物件过多，请选择短一些的谱面。')
    objects.push([time, x, y])
  }
  if (!objects.length) throw new Error('找不到可显示的打击物件，请检查 .osu 文件。')
  objects.sort((a, b) => a[0] - b[0])
  const start = objects[0][0] - 600
  return objects.map(([t, x, y]) => [t - start, x, y])
}

export interface Trace {
  memory: WebAssembly.Memory
  capacity(): number
  notes(): number
  samples(): number
  trail(): number
  trace(time: number, count: number): number
}

export function paint(ctx: CanvasRenderingContext2D, notes: Note[], trail: Float32Array, next: number, now: number) {
  const red = '#ff3624', white = '#fffaf2'
  const circle = (x: number, y: number, radius: number) => {
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, Math.PI * 2)
  }
  ctx.clearRect(0, 0, 800, 450)
  ctx.save()
  ctx.translate(144, 33)
  ctx.lineWidth = 1.5
  // Bound work on very dense charts, including simultaneous chords.
  for (let i = Math.min(notes.length, next + 32) - 1; i >= Math.max(0, next - 24); i--) {
    const [time, x, y] = notes[i]
    const dt = time - now
    if (dt > 950 || dt < -440) continue
    if (dt > 0) {
      ctx.globalAlpha = Math.min(1, (950 - dt) / 350)
      circle(x, y, 26)
      ctx.fillStyle = i === next ? red : '#262524'
      ctx.fill()
      ctx.strokeStyle = white
      ctx.stroke()
      ctx.fillStyle = white
      ctx.font = 'bold 17px monospace'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(String(1 + i % 8), x, y)
      ctx.strokeStyle = red
      circle(x, y, 26 + dt * .055)
      ctx.stroke()
    } else {
      const age = -dt / 440
      ctx.globalAlpha = (1 - age) ** 2
      ctx.strokeStyle = white
      circle(x, y, 26 + 54 * age)
      ctx.stroke()
      for (let j = 0; j < 12; j++) {
        const angle = j * Math.PI / 6 + i
        const r = 30 + age * (55 + (j % 3) * 25)
        ctx.fillStyle = j % 2 ? white : red
        ctx.fillRect(x + Math.cos(angle) * r, y + Math.sin(angle) * r, 4, 4)
      }
    }
  }
  ctx.lineCap = 'round'
  ctx.strokeStyle = red
  ctx.shadowColor = red
  ctx.shadowBlur = 12
  for (let i = trail.length - 2; i > 0; i -= 2) {
    const k = 1 - i / trail.length
    ctx.globalAlpha = k
    ctx.lineWidth = 1 + k * 9
    ctx.beginPath()
    ctx.moveTo(trail[i], trail[i + 1])
    ctx.lineTo(trail[i - 2], trail[i - 1])
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  ctx.fillStyle = white
  circle(trail[0], trail[1], 7)
  ctx.fill()
  ctx.restore()
}
