import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Batch, stride, cool, warm } from '@hermretro/hermatic-engine/rendering/batch'
import { beginLights, emit, illuminate } from '../../src/lighting/lights.js'
import { wave } from '../../src/lighting/water.js'
import { motes, atmosphere } from '../../src/lighting/air.js'
import { particles } from '../../src/lighting/particles.js'
import { pool, boards } from '../../src/trails/regions/lantern-hollow.js'

test('Light sources follow translated art, switch shadow direction and reset at a doorway', () => {
  const b = new Batch()
  b.reset(500, 320)
  const lights = [],
    ctx = { canvas: b, getTransform: () => ({ e: -100, f: 10 }) }
  beginLights(ctx, lights)
  emit(ctx, 123, 70, 60, warm)
  emit(ctx, 180, 70, 60, cool)
  emit(ctx, 900, 70, 60, cool)
  assert.equal(lights.length, 2)
  const scene = { t: 2, ox: 100, hero: { x: 29, y: 99 } }
  assert.equal(illuminate(b, lights, scene).key.x, 23)
  scene.hero.x = 75
  assert.equal(illuminate(b, lights, scene).key.x, 80)
  beginLights(ctx, lights)
  assert.equal(illuminate(b, lights, scene).peak, 0)
  assert.equal(lights.length, 0)
})

test('Mist, shafts and leaves keep world positions when the view pans', () => {
  function forest(ox) {
    const b = new Batch()
    const scene = { ox, oy: 0, W: 880, H: 320, t: 3 }
    b.reset(scene.W, scene.H)
    atmosphere(b, scene)
    motes(b, scene, [])
    const inner = []
    for (let i = 0; i < b.count * stride; i += stride) {
      const x = b.data[i] + ox
      if (x > -1800 && x < -1350) inner.push([x, ...b.data.slice(i + 1, i + stride)])
    }
    return inner
  }
  const a = forest(-1980)
  assert.ok(a.length > 100)
  assert.deepEqual(forest(-1930), a)
  const shifts = Array.from({ length: 80 }, (_, i) => wave(8, i * 0.13))
  assert.ok(shifts.every((n) => Number.isInteger(n) && Math.abs(n) <= 3))
  assert.ok(new Set(shifts).size >= 4)
})

test('Splashes, wake and broken boards expire, clear on warp and respect reduced motion', () => {
  const b = new Batch(),
    events = particles()
  const hero = { x: 123, y: pool.top + 12, swimming: false, vx: 55 }
  const g = { hero, warp: 0, discoveries: new Set() }
  function draw(t, reduced = false) {
    b.reset(1050, 370)
    events(b, { hero, g, t, reduced, ox: 0, oy: 385 })
    return b.count
  }
  assert.equal(draw(0), 0)
  hero.swimming = true
  assert.ok(draw(0.05) > 15)
  assert.ok(draw(0.8) > 0)
  hero.vx = 0
  assert.equal(draw(2), 0)
  g.discoveries.add(boards.id)
  assert.ok(draw(2.05) >= 12)
  g.warp++
  assert.equal(draw(2.1), 0)
  hero.swimming = false
  assert.ok(draw(2.2) > 0)
  assert.equal(draw(2.3, true), 0)
  assert.equal(draw(2.4), 0)
})
