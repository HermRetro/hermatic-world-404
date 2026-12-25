// What the ground and the water do to her, seen in her pictures: nothing stiff, nothing that stays behind.
import assert from 'node:assert/strict'
import { test, before, after } from 'node:test'
import { onOldTrails } from '../../src/scene/gestures.js'
import { stances } from '../../src/lands/kit/stance.js'
import { open } from '../helpers/land.mjs'
import { look } from '../helpers/look.js'

class Frame {
  constructor(width, height) {
    this.pixels = new Uint8Array(width * height)
    this.width = width
  }
  getContext() {
    return this
  }
  fillRect(x, y, w, h) {
    const ink = this.fillStyle === '#000' ? 1 : 2
    for (let row = y; row < y + h; row++)
      this.pixels.fill(ink, row * this.width + x, row * this.width + x + w)
  }
}
const original = globalThis.OffscreenCanvas
before(() => (globalThis.OffscreenCanvas = Frame))
after(() => (globalThis.OffscreenCanvas = original))

const wall = '#' + '.'.repeat(38) + '#'
const left = 200000
const bench = {
  id: 'wet',
  at: [left, 6404],
  look,
  // Smooth as ice to the left of the pool.
  grip: (x) => (x < left + 18 * 16 ? 0.12 : undefined),
  rooms: [
    {
      at: [0, 0],
      map: [
        '#'.repeat(40),
        ...Array(13).fill(wall),
        ...Array(4).fill('#'.repeat(20) + '~'.repeat(12) + '#'.repeat(8)),
        ...Array(2).fill('#'.repeat(40)),
      ].join('\n'),
    },
  ],
}
function watch(col, row) {
  const game = open(bench, { x: left + col * 16 + 8, y: 6404 + row * 16 })
  const draw = stances()
  const base = new Frame(104, 104)
  const film = (keys, ticks) =>
    Array.from({ length: ticks / 2 }, () => {
      const from = game.events.length
      game.run(keys, 2)
      const event = game.events[from]
      const trail = onOldTrails(game.g, game.h, event, 1)
      return draw(base, game.g, game.h, event, { dt: 1 / 60, time: 1, still: false, away: false, trail })
    })
  return { ...game, base, film }
}

test('On ice she slides on with her arms out, and stands as ever when she has stopped', () => {
  const { h, film, base } = watch(3, 14)
  film('right', 60)
  const [after] = film('', 20).slice(-1)
  assert.ok(Math.abs(h.vx) > 20 && after !== base, 'She still slides: ' + h.vx)
  assert.equal(film('', 400).at(-1), base)
})

test('She falls into the water, swims, climbs out and shakes it off', () => {
  const { h, film, base } = watch(18, 14)
  film('right', 20)
  film('right+jump', 60)
  film('right', 40)
  assert.ok(h.swimming)
  // Swimming she never holds one drawing for long.
  const swum = film('left', 60)
  for (let i = 12; i < swum.length; i++) assert.ok(new Set(swum.slice(i - 12, i)).size > 1)
  film('left+jump', 60)
  film('left', 60)
  assert.ok(h.ground && !h.swimming)
  const still = film('', 160)
  const first = still.indexOf(base)
  assert.ok(first > 20 && new Set(still.slice(0, first)).size > 5)
  assert.equal(still.at(-1), base)
})
