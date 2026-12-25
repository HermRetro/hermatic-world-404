// On the old trails she is the same girl as in the lands: one body, and no drawings of their own.
import assert from 'node:assert/strict'
import { test, before, after } from 'node:test'
import { onOldTrails } from '../../src/scene/gestures.js'
import { newGame } from '../../src/game/index.js'
import { stances, hands } from '../../src/lands/kit/stance.js'
import { figure, picture } from '../../src/character/figure.js'
import { pull } from '../../src/character/climbing.js'
import { doorway } from '../../src/lands/kit/her/doorway.js'
import { crates, hollow } from '../../src/trails/regions/lantern-hollow.js'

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

// Nothing of the lands is there yet: only the old game.
function start() {
  const g = newGame()
  g.started = true
  const draw = stances()
  const base = new Frame(104, 104)
  const show = (event = null, { exit, still = false, dt = 1 / 60 } = {}) => {
    const trail = onOldTrails(g, g.hero, event, 1, exit)
    return draw(base, g, g.hero, event, {
      dt,
      time: 1,
      still,
      away: !!(g.room || g.away || exit),
      trail,
    })
  }
  return { g, h: g.hero, base, show }
}
const same = (a, b) => Buffer.compare(a.pixels, b.pixels) === 0

test('Standing she is her portrait, and in the first picture in which she runs she is on her way', () => {
  const { h, base, show } = start()
  assert.equal(show(), base)
  h.vx = 196
  h.x += 3
  assert.notEqual(show(), base)
})

test('Up a ladder and down again she comes by the same drawings', () => {
  const { h, show } = start()
  const at = (y) => {
    Object.assign(h, { y, ground: null, climbing: { y: 0 }, ladderStart: { x: h.x, y: 100, rungY: 0 } })
    return show(null, { still: false, dt: 1 })
  }
  for (const y of [90, 82, 74, 66]) at(y)
  assert.ok(same(at(58), at(58 - pull)))
})

test('A crate gives way under her hands, and her feet walk on', () => {
  const { g, h, show } = start()
  const [crate] = crates
  const box = g.machines[crate.id]
  g.trail = hollow
  const seen = new Set()
  for (let i = 0; i < 40; i++) {
    box.x += 1
    Object.assign(h, { x: box.x - crate.half - 7, y: box.y, dir: 1, vx: 60 })
    seen.add(show())
    if (i < 4) continue
    const { front } = hands(h)
    assert.ok(Math.abs(front.x - (box.x - crate.half)) <= 3, 'Her hand is on it: ' + front.x)
  }
  assert.ok(seen.size > 5)
})

test('She walks up to a door and through it in the same body, also into a cave', () => {
  const { show } = start()
  const step = (pace, progress) =>
    show(null, { exit: { departing: true, pace, progress }, dt: 1 }) &&
    show(null, {
      exit: { departing: true, pace, progress },
      dt: 1,
    })
  assert.ok(
    same(step('step', 0.5), picture(figure(doorway({ departing: true, pace: 'step', progress: 0.5 })))),
  )
  assert.ok(!same(step('duck', 0.5), step('step', 0.5)))
  assert.ok(!same(step('reach', 0.5), step('step', 0.5)))
})

test('Her hand is on what answers in the picture in which it answers', () => {
  const { g, h, show } = start()
  show()
  show('operate')
  const { front } = hands(h)
  assert.ok(Math.abs(front.x - h.x) > 6 && h.y - front.y > 8 && h.y - front.y < 26)
  assert.ok(g.started)
})
