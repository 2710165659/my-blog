import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parseNotes, demo } from '../src/beatmap.ts'

test('sorts hit objects, trims the intro and respects capacity', () => {
  const text = '[TimingPoints]\n2,3,4,5,6\n[HitObjects]\r\n512,384,3210,1,0\r\n0,0,3000,2,0\n[Other]\n12,12,22,1,1'
  assert.deepEqual(parseNotes(text, 2), [[600, 0, 0], [810, 512, 384]])
  assert.throws(() => parseNotes(text, 1))
  assert.throws(() => parseNotes('[HitObjects]\n700,0,0,1,0', 10))
})

test('WASM handles seeks, boundaries and simultaneous objects', async () => {
  const bytes = readFileSync(new URL('../src/trace.wasm', import.meta.url))
  const { instance } = await WebAssembly.instantiate(bytes)
  const engine = instance.exports
  const buffer = new Float32Array(engine.memory.buffer, engine.notes(), engine.capacity() * 3)
  const trail = new Float32Array(engine.memory.buffer, engine.trail(), engine.samples() * 2)
  buffer.set(demo.flat())
  assert.equal(engine.trace(0, demo.length), 0)
  assert.equal(engine.trace(99999, demo.length), demo.length)
  assert.equal(engine.trace(1111, demo.length), 3)
  const expected = trail.slice()
  engine.trace(13000, demo.length)
  engine.trace(1111, demo.length)
  assert.deepEqual(trail, expected)
  buffer.set([600, 12, 90, 600, 220, 110, 900, 430, 80])
  assert.equal(engine.trace(600, 3), 2)
  assert.deepEqual(Array.from(trail.slice(0, 2)), [220, 110])
  assert.ok(trail.every(Number.isFinite))
})
