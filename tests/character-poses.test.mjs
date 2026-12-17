import assert from 'node:assert/strict'
import { test } from 'node:test'
import { drawShirt } from '../src/character/outfit.js'
import portrait from '../src/character/portrait.json' with { type: 'json' }
import { pose } from '../src/character/poses.js'

const gestures = ['kneel', 'reach', 'duck', 'shake', 'look']
const loops = ['climb', 'push', 'step']

// Record the opaque pixels using the same DOM-free factory path as the desktop host.
class Frame {
  constructor(width, height) {
    this.width = width
    this.height = height
    this.pixels = new Uint8Array(width * height)
  }
  getContext(type) {
    assert.equal(type, '2d')
    return this
  }
  fillRect(x, y, w, h) {
    assert.ok([x, y, w, h].every(Number.isInteger))
    assert.ok(x >= 0 && y >= 0 && x + w <= this.width && y + h <= this.height)
    const ink = this.fillStyle === '#000' ? 1 : this.fillStyle === '#fff' ? 2 : 3
    for (let row = y; row < y + h; row++) {
      const start = row * this.width + x
      this.pixels.fill(ink, start, start + w)
    }
  }
}

test('The narrow cuffs stay inside the hair silhouette and clear both shirt stripes', () => {
  const cuffs = {
    rest: [10, 54],
    back: [8, 52],
    bent: [8, 50],
    low: [8, 48],
    reach: [7, 46],
    lift: [8, 45],
    hold: [8, 43],
    high: [8, 41],
  }
  for (const [sleeve, [cx, cy]] of Object.entries(cuffs)) {
    const frame = new Frame(48, 76)
    drawShirt(frame, 0, 0, sleeve, sleeve)
    for (let y = 0; y < frame.height; y++) {
      const row = frame.pixels.subarray(y * frame.width, (y + 1) * frame.width)
      if (!row.some(Boolean)) continue
      assert.ok(row.findIndex(Boolean) >= 2 && row.findLastIndex(Boolean) < 40, sleeve)
      assert.ok(y >= 36 && y < 59, sleeve)
    }
    for (let y = 44; y < 52; y++) {
      for (let x = 14; x < 28; x++) {
        assert.equal(frame.pixels[y * frame.width + x], portrait[y][x] === 'K' ? 1 : 2, sleeve)
      }
    }
    // Each hand has one uninterrupted two-by-four white mark inside a black rim.
    for (const x of [cx, 42 - cx]) {
      for (let y = cy - 2; y < cy + 2; y++) {
        const at = y * frame.width + x
        assert.deepEqual([...frame.pixels.slice(at - 2, at + 2)], [1, 2, 2, 1], sleeve)
      }
    }
  }
})

test('Inactive poses and the ends of gestures preserve the incoming hero frame', () => {
  const base = Object.freeze({})
  for (const kind of [null, 'idle', 'run', 'toString']) assert.equal(pose(kind, 0.5, base), base)
  for (const kind of gestures) {
    assert.equal(pose(kind, 0, base), base)
    assert.equal(pose(kind, 1, base), base)
  }
})

test('Interactions reuse a finite set of pixel poses at the existing shoe baseline', (t) => {
  const original = globalThis.OffscreenCanvas
  globalThis.OffscreenCanvas = Frame
  t.after(() => {
    if (original) globalThis.OffscreenCanvas = original
    else delete globalThis.OffscreenCanvas
  })
  const base = {}
  for (const kind of [...gestures, ...loops]) {
    const frames = new Set()
    for (let i = 0; i <= 100; i++) {
      const frame = pose(kind, i / 100, base)
      if (frame !== base) frames.add(frame)
    }
    assert.ok(frames.size >= 3 && frames.size <= 10, kind)
    for (const frame of frames) {
      assert.equal(frame.width, 104)
      assert.equal(frame.height, 104)
      assert.equal(Math.floor(frame.pixels.findLastIndex(Boolean) / 104), 93, kind)
    }
    assert.equal(pose(kind, 0, base), pose(kind, 1, base))
    assert.equal(pose(kind, 0.5, base), pose(kind, 0.5, {}))
  }

  const sole = (progress) => pose('climb', progress, base).pixels.subarray(93 * 104, 94 * 104)
  assert.ok(sole(0).findLastIndex(Boolean) < 52)
  assert.ok(sole(0.5).findIndex(Boolean) >= 52)
  const crown = (kind) => Math.floor(pose(kind, 0.5, base).pixels.findIndex(Boolean) / 104)
  assert.ok(crown('kneel') > crown('reach'))
  assert.ok(crown('duck') > crown('step'))
  assert.ok(pose('shake', 0.5, base).pixels.includes(3))
})
