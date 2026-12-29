import { skyline } from '../../src/explore/towns/distance.js'
import { brush } from '../../src/art/brush.js'
import { palette } from '../../src/explore/scenery/palettes.js'
import { slow } from '../helpers/slow.mjs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { heroSize } from '@hermretro/hermatic-engine/physics/collision'
import { districts } from '../../src/explore/routes.js'
import { step, wander, prompt } from '../../src/explore/walk.js'
import { memories } from '../../src/explore/wilds/cuts.js'
import { workerPosition } from '../../src/explore/towns/streets.js'
import { giveRoom, offer } from '../../src/explore/life/actions.js'
import { platformAt } from '../../src/explore/journeys/motion.js'

function stand(ground, x, finds = []) {
  const { site, trail, id: foot } = ground
  const save = JSON.stringify({ id: site.id, x: x - site.left, foot, trail, finds })
  return wander({ getItem: () => save })
}

test('A higher walk leaves headroom and its posts end at the first permanent support', () => {
  for (const { town, journey, floor } of districts.values()) {
    for (const { decks, layers } of [town, journey]) {
      assert.equal(layers.length, decks.length)
      for (const w of decks) {
        assert.ok(layers.includes(w))
        assert.ok(w.fascia >= 5, w.trail)
        const neighbours = decks.filter((q) => q !== w && q.right >= w.left && q.left <= w.right)
        for (let x = w.left; x <= w.right; x++) {
          const y = Math.round(w.surface(x))
          let base = Math.round(floor.surface(x))
          for (const q of neighbours) {
            if (x < q.left || x > q.right) continue
            const other = Math.round(q.surface(x))
            if (other <= y) continue
            assert.ok(layers.indexOf(w) < layers.indexOf(q), w.trail)
            assert.ok(other - y - w.fascia >= heroSize.height + 3, w.trail)
            if (!q.secret) base = Math.min(base, other)
          }
          assert.equal(w.bearing(x), base, w.trail)
        }
      }
    }
  }
})

test('A passenger eases into and out of every winch from both sides of its hatch', () => {
  for (const s of districts.values())
    for (const p of s.mouths) {
      for (const side of [-1, 1]) {
        const g = stand(p.ground, p.x + side * 16, memories)
        for (const up of [false, true]) {
          assert.equal(prompt(g)?.key, up ? 'W' : 'S', p.cut.name)
          let previous = g.hero.y
          let speed = 0
          for (let i = 0; i < 700; i++) {
            step(g, i ? {} : up ? { upTap: true } : { drop: true })
            const delta = (g.hero.y - previous) * (up ? -1 : 1)
            assert.ok(delta >= 0 && delta <= (up ? 218 : 271) / 120 + 1e-6, p.cut.name)
            assert.ok(Math.abs(speed - delta) < 0.09, p.cut.name)
            speed = delta
            previous = g.hero.y
            if (!g.shaft) break
          }
          assert.ok(!g.shaft && speed < 0.09, p.cut.name)
          assert.equal(g.hero.x, p.x)
          assert.equal(g.hero.y, g.hero.ground.surface(p.x))
        }
      }
    }
})

test('An intentional jump beats Down inside a gallery. Dropping cancels a buffered jump', () => {
  for (const s of districts.values())
    for (const cut of s.passages) {
      const w = cut.steps.find((q) => q.site === s && q.index > 0 && (!cut.pool || q.top < cut.pool.top))
      if (!w) continue
      const x = Math.round((w.left + w.right) / 2)
      for (const jump of [true, false]) {
        const g = stand(w, x, memories)
        assert.ok(g.hero.ground === w, w.id)
        g.hero.buffer = 0.07
        step(g, { drop: true, jump })
        assert.equal(g.hero.vy < 0, jump, w.id)
        assert.equal(!!g.hero.dropping, !jump, w.id)
        assert.equal(g.hero.buffer, 0)
        assert.equal(g.hero.coyote, 0)
      }
    }
})

test('Turning on a crowded plank preserves the conversation and the side the resident chose', () => {
  for (const s of districts.values())
    for (const r of s.locals) {
      const g = stand(r.ground, r.start)
      g.reduced = true
      const pos = workerPosition(g, r)
      if (g.hero.ground !== r.ground || offer(g)?.key !== r.key) continue
      step(g, {})
      const offset = giveRoom(g, pos.x, pos.x, 1)
      assert.ok(Math.abs(offset) >= 24, r.key)
      assert.ok(pos.x + offset >= r.ground.left && pos.x + offset <= r.ground.right)
      g.hero.dir *= -1
      step(g, { use: true })
      assert.equal(g.speech?.speaker, r.key)
      assert.equal(giveRoom(g, pos.x, pos.x, -1), offset)
      assert.equal(workerPosition(g, r).x, pos.x)
    }
})

test('Dismounting midway through a carrier run gives a hold and a gentle return', () => {
  for (const s of districts.values())
    for (const track of s.journey.rides) {
      const g = { hero: {}, time: 0.88, returning: { [track.name]: { time: 0.5, at: 0 } } }
      const held = platformAt(g, track)
      assert.equal(held.time, 0.5)
      g.time += 1 / 120
      const start = platformAt(g, track)
      assert.ok(start.time < held.time)
      assert.ok(Math.hypot(start.x - held.x, start.top - held.top) < 0.12, track.name)
      g.time += track.seconds
      assert.equal(platformAt(g, track).time, 0)
    }
})

test('Each town changes its distant landmark on repair, even with a frozen clock', (t) => {
  const page = slow()
  t.after(() => page.end())
  const b = brush(page.screen.getContext('2d'))
  for (const s of districts.values()) {
    const strokes = []
    skyline(
      (_at, _radius, _height, draw) => {
        draw(
          b,
          (fn) => strokes.push(fn),
          () => 0,
        )
      },
      palette(s, false),
      s,
    )
    function sample(clock, repair) {
      page.screen.calls.length = 0
      for (const fn of strokes) fn(b, clock, false, Infinity, repair)
      const state = page.screen.calls.join(';')
      assert.doesNotMatch(state, /NaN|Infinity/, s.id)
      return state
    }
    const awake = sample(0, 1)
    assert.ok(awake !== sample(0, 0), s.id + ' did not answer')
    assert.ok(awake !== sample(3.17, 1), s.id + ' stopped moving')
    assert.ok(awake === sample(0, 1), s.id + ' moved on a repeated paint')
  }
})
