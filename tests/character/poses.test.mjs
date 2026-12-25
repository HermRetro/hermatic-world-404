import assert from 'node:assert/strict'
import { test } from 'node:test'
import { gestures as createGestures } from '../../src/scene/gestures.js'
import { drawShirt } from '../../src/character/outfit.js'
import portrait from '../../src/character/portrait.json' with { type: 'json' }
import { pose } from '../../src/character/poses.js'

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
    rail: [8, 46],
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

function installCanvas(t) {
  const original = globalThis.OffscreenCanvas
  globalThis.OffscreenCanvas = Frame
  t.after(() => {
    if (original) globalThis.OffscreenCanvas = original
    else delete globalThis.OffscreenCanvas
  })
}

test('Interactions reuse a finite set of pixel poses at the existing shoe baseline', (t) => {
  installCanvas(t)
  const base = {}
  for (const kind of [...gestures, ...loops]) {
    const frames = new Set()
    for (let i = 0; i <= 100; i++) {
      const frame = pose(kind, i / 100, base)
      if (frame !== base) frames.add(frame)
    }
    if (kind === 'climb') assert.equal(frames.size, 16)
    else assert.ok(frames.size >= 3 && frames.size <= 10, kind)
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

test('Walking through a door or up steps keeps the arms hidden', (t) => {
  installCanvas(t)
  for (let i = 0; i < 4; i++) {
    const frame = pose('step', i / 8, {})
    const top = frame.pixels.findIndex(Boolean)
    const shirt = Math.floor(top / frame.width) + 46
    for (let y = 0; y < 6; y++) {
      const at = (shirt + y) * frame.width
      const row = frame.pixels.slice(at, at + frame.width)
      assert.equal(row.findIndex(Boolean), 27 + portrait[46 + y].indexOf('W'))
      assert.equal(row.findLastIndex(Boolean), 27 + portrait[46 + y].lastIndexOf('W'))
    }
  }
})

test('Climbing reverses at the same rungs without shaking the head or skipping boot heights', (t) => {
  installCanvas(t)
  const render = createGestures()
  const game = { started: true }
  const sample = (y, down, time = 1) => {
    const ladderStart = { x: 0, y: down ? -144 : 144, rungY: -144 }
    const climbing = { y: -ladderStart.y }
    return render({}, game, { y, climbing, ladderStart }, null, time)
  }
  const frames = Array.from({ length: 16 }, (_, i) => sample(-i * 4.5, false))
  const head = frames[0].pixels.slice(0, 54 * 104)
  const sole = (frame, side) =>
    Math.floor(frame.pixels.findLastIndex((v, i) => v && i % 104 < 52 === side) / 104)
  for (const [i, frame] of frames.entries()) {
    assert.equal(frame, sample(-i * 4.5, true))
    assert.equal(frame, sample(72 - i * 4.5, false))
    assert.deepEqual(frame.pixels.slice(0, head.length), head)
    for (const left of [true, false]) {
      const next = frames[(i + 1) % frames.length]
      assert.ok(Math.abs(sole(next, left) - sole(frame, left)) <= 2)
    }
  }
  assert.equal(sample(30, false, 0), sample(-30, true, 0))
})
