import { test } from 'node:test'
import assert from 'node:assert/strict'
import { districts } from '../../src/explore/routes.js'
import { ray } from '../../src/explore/traversal.js'
import { rate, saveWalk, step, wander } from '../../src/explore/walk.js'
import { jumpInputs, walkInputs } from '../../tools/walk-world.mjs'
import { staged } from '../helpers/halls.mjs'

test('Each lookout rewards arriving on its perch, from every approach, never the road below', () => {
  const sites = [...districts.values()].filter((s) => s.reach?.discovery)
  assert.equal(sites.length, 11)
  for (const site of sites) {
    const { id, left, reach } = site
    const x = reach.left + reach.focus
    const low = staged({ id, x })
    step(low, { left: true })
    assert.ok(!low.finds.has(id), id)
    const flights = site.steps.filter((f) => f.deck.trail === reach.trail)
    assert.ok(flights.length, id)
    for (const { steps, side, deck } of flights) {
      const first = steps.at(-1)
      const g = staged({ id, x: (first.left + first.right) / 2 - left })
      assert.ok(g.hero.ground === site.floor, id)
      jumpInputs(
        g,
        { deck, steps: [...steps].reverse(), end: side < 0 ? deck.left + 17 : deck.right - 17 },
        true,
      )
      walkInputs(g, left + x)
      assert.ok(g.hero.ground === deck, id)
      assert.ok(g.finds.has(id), id)
      assert.ok(wander(g.storage).finds.has(id), id)
    }
  }
})

const cloud = districts.get('cloud')
const west = cloud.left + cloud.reach.left
const bank = (dir) => west + (dir > 0 ? 387 : 1372)

function leap(g, target) {
  for (let n = 0; n < rate * 2; n++) {
    const dx = target() - g.hero.x
    step(g, { jump: n === 0, held: true, left: dx < -5, right: dx > 5 })
    if (g.hero.ground) return
  }
  assert.fail('Expected a landing')
}

test('Ray Migration can be crossed from either bank at different phases and with motion reduced', () => {
  for (const dir of [1, -1])
    for (const t of [0, 1, 2, 3, 4, 5, 6, 7]) {
      const g = staged({ id: cloud.id, x: bank(dir) - cloud.left })
      g.rotation = t
      g.reduced = t === 0
      for (let n = 0; n < cloud.school.length; n++) {
        const i = dir > 0 ? n : cloud.school.length - 1 - n
        if (n) walkInputs(g, g.hero.ground.x + dir * 34)
        leap(g, () => ray(cloud, g.rotation, i).x)
        assert.equal(g.hero.ground.id, 'ray', dir + ' at ' + t + ' to ' + i)
        assert.equal(g.hero.ground.index, i)
      }
      walkInputs(g, g.hero.ground.x + dir * 34)
      leap(g, () => bank(-dir))
      assert.ok(g.hero.ground === cloud.floor)
      assert.ok(Math.abs(g.hero.x - bank(-dir)) < 36, dir + ' at ' + t)
    }
})

test('Rays carry the traveller through a save, then release them onto the valley road', () => {
  const g = staged({
    id: cloud.id,
    foot: 'ray',
    x: cloud.school[2].x - cloud.left,
    rotation: 0,
    index: 2,
  })
  const x = g.hero.x
  for (let n = 0; n < rate; n++) step(g, {})
  assert.ok(Math.abs(x - g.hero.x) > 4)
  saveWalk(g)
  const resumed = wander(g.storage)
  assert.equal(resumed.hero.x, g.hero.x)
  assert.equal(resumed.hero.y, g.hero.y)
  assert.equal(resumed.hero.ground.id, 'ray')
  assert.equal(resumed.hero.ground.index, 2)
  step(resumed, { down: true, drop: true })
  for (let n = 0; n < rate * 2 && !resumed.hero.ground; n++) step(resumed, {})
  assert.ok(resumed.hero.ground === cloud.floor)
})
