import assert from 'node:assert/strict'
import test from 'node:test'
import { follow, followLand } from '../../../src/scene/camera.js'
import { flood } from '../../../src/lands/kit/paint/flood.js'
import { waters } from '../../../src/lands/kit/paint/water.js'
import { open } from '../../helpers/land.mjs'
import screen, { left, period, top } from '../benches/screen.js'

const def = { ...screen, endless: false }
const ground = top + 56 * 16
const enter = (x, more) => open(def, { x: left + x, y: ground, ...more })

test('Moved by a period she stands on the same ground, and everything about her came along', () => {
  const { w, h, land, run, thing } = enter(period + 300, { gear: ['umbrella'] })
  run('', 10)
  const crate = thing('crate')
  run('right', 200, () => Math.abs(h.x - crate.x) < 14)
  run('use', 2)
  assert.ok(w.carried === crate, 'she carries it')
  run('right', 30)
  const before = {
    x: h.x,
    y: h.y,
    vx: h.vx,
    load: crate.x - h.x,
    trail: h.trail.map((at) => at.x - h.x),
  }
  const lamp = w.awake.filter((it) => it.name.endsWith('/l')).map((it) => it.x)
  assert.equal(w.shift(period), true)
  assert.equal(h.x, before.x + period)
  assert.deepEqual([h.y, h.vx, crate.x - h.x], [before.y, before.vx, before.load])
  assert.deepEqual(
    h.trail.map((at) => at.x - h.x),
    before.trail,
  )
  assert.ok(h.ground, 'she still stands')
  assert.deepEqual(
    w.awake.filter((it) => it.name.endsWith('/l')).map((it) => it.x - period),
    lamp,
    'the lamps over there are awake in the same step',
  )
  assert.equal(land.shifted, period)
  run('right', 60)
  assert.ok(w.carried === crate && Math.abs(crate.x - h.x) < 30)
})

test('The cable comes along with its plug, and a wire that stays behind lets go of her', () => {
  const { w, h, run } = enter(period + 200, { gear: ['cable'] })
  run('', 5)
  run('use', 2)
  const plugged = () => w.awake.find((it) => it.name.endsWith('/s') && it.used)
  run('right', 60)
  assert.ok(w.gear.prompt(h) !== undefined)
  w.shift(period)
  run('right', 200)
  assert.ok(h.x > left + 2 * period + 300, 'nothing holds her back any more')
  assert.ok(!plugged())
})

test('A square that follows her goes on following', () => {
  const { w, h, run, thing } = enter(period + 700)
  const it = thing('follower')
  run('', 200, () => it.mode === 'follow')
  assert.equal(it.mode, 'follow')
  run('right', 120)
  const away = it.x - h.x
  w.shift(-period)
  assert.equal(it.x - h.x, away)
  run('right', 60)
  assert.ok(Math.abs(it.x - h.x) < 80, String(it.x - h.x))
})

test('It is refused where there is no room for her, and nothing has moved', () => {
  const { w, h, land, run } = enter(period + 300)
  run('', 5)
  const x = h.x
  assert.equal(w.shift(16 * 400), false)
  assert.equal(h.x, x)
  assert.ok(h.ground)
  assert.equal(land.shifted, 0)
  assert.equal(w.shifted, 0)
  assert.throws(() => w.shift(100))
})

test('She can walk the way without an end in both directions', () => {
  const { w, h, run } = open(screen, { x: left + 2 * period - 100, y: ground })
  let jumps = 0
  let last = h.x
  run('right', 1500, () => {
    if (Math.abs(h.x - last) > 100) jumps++
    last = h.x
    return false
  })
  assert.ok(jumps >= 1)
  assert.ok(h.x >= left + period && h.x <= left + 2 * period)
  assert.equal(w.shifted, -period * jumps)
})

test('The camera keeps the way it still had to go', () => {
  for (const [name, move] of Object.entries({ followLand, follow })) {
    const { g, w, h, run } = enter(period + 300)
    run('', 5)
    const size = { W: 640, H: 360 }
    const views = [0, 1].map(() => ({ x: h.x - 200, y: h.y, warp: g.warp }))
    const step = (view) => move(view, g, 1 / 60, size, false, 0)
    views.forEach(step)
    h.x += 40
    views.forEach(step)
    const [straight, moved] = views
    step(straight)
    w.shift(period)
    step(moved)
    assert.ok(Math.abs(moved.x - straight.x - period) < 0.001, name + ' ' + (moved.x - straight.x))
  }
})

test('The waves of a pool go on without a break', () => {
  const strokes = (shifted) => {
    const all = []
    const state = { globalAlpha: 1, fillStyle: '', canvas: { width: 640, height: 320 } }
    let along = 0
    const own = {
      getTransform: () => ({ e: -shifted, f: 0 }),
      translate: (x) => (along += x),
      restore: () => (along = 0),
      fillRect: (x, y, w, h) => all.push([state.fillStyle, x + along - shifted, y, w, h].join()),
    }
    const ctx = new Proxy(state, { get: (_, name) => own[name] ?? state[name] ?? (() => {}) })
    const plane = { filled: () => false, wet: () => false, bitsAt: () => 0 }
    const w = { plane, pools: [], shifted }
    const pool = { left: 40 + shifted, top: 100, right: 600 + shifted, bottom: 200, level: 100 }
    flood({ ctx }, w, waters({}), pool, 1.5)
    return all
  }
  const before = strokes(0)
  assert.ok(before.length > 20)
  assert.deepEqual(strokes(1280), before)
})
