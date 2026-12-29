import assert from 'node:assert/strict'
import { test } from 'node:test'
import { lake } from '../../src/explore/routes.js'
import { step, wander, saveWalk, prompt } from '../../src/explore/walk.js'
import { jumpInputs, walkInputs } from '../../tools/walk-world.mjs'
import { drawdown } from '../../src/explore/living/lake.js'

const q = lake.wick
function start(x, ground, finds = []) {
  let entry = ground
    ? JSON.stringify({ id: lake.id, foot: ground.id, x, trail: ground.trail, finds })
    : null
  return wander({
    getItem: () => entry,
    setItem: (_, v) => {
      entry = v
    },
  })
}
function advance(g, n, input = {}) {
  for (let i = 0; i < n; i++) step(g, input)
}
function reload(g) {
  saveWalk(g)
  const again = wander(g.storage)
  assert.equal(again.hero.ground?.id, g.hero.ground.id)
  assert.deepEqual(again.finds, g.finds)
  return again
}
function down(g, w) {
  step(g, { drop: true })
  advance(g, 148)
  assert.equal(g.hero.ground?.id, w.id)
}
function jump(g, deck, end) {
  jumpInputs(g, { deck, from: g.hero.ground, end }, true)
  assert.equal(g.hero.ground?.id, deck.id)
}
test('The first walk from camp leads below the reflection without a key or fast travel', () => {
  const g = start()
  walkInputs(g, 853)
  assert.equal(step(g, { use: true }), 'bell')
  walkInputs(g, 1332)
  down(g, q.wharf)
  walkInputs(g, q.mirror)
  assert.equal(prompt(g)?.name, q.hollow.trail)
  step(g, { slot: 1 })
  assert.equal(drawdown(g), 0)
  down(g, q.hollow)
  step(g, { slot: 1 })
  assert.equal(g.finds.has('wick-ebb'), false)
  walkInputs(g, 1710)
  assert.equal(prompt(g)?.key, '1')
  advance(g, 58, { right: true })
  assert.ok(g.hero.x < q.gate)
  step(g, { slot: 1 })
  advance(g, 140, { right: true })
  assert.ok(drawdown(g) > 0 && drawdown(g) < 1)
  assert.ok(g.hero.x < q.gate)
  advance(g, 170, { right: true })
  assert.equal(drawdown(g), 1)
  walkInputs(g, 2155)
  assert.equal(g.hero.ground?.id, q.bed.id)
  jump(g, q.bench, 2155)
  step(g, { slot: 2 })
  assert.ok(!g.finds.has('wick-fire'))
  down(g, q.bed)
  walkInputs(g, 1752)
  walkInputs(reload(g), 1660)
  walkInputs(g, 1470)
  assert.equal(g.hero.ground?.id, q.hollow.id)
  assert.equal(start().finds.has('wick-ebb'), false)
})

for (const reduced of [false, true])
  test(
    'Light the kiln from the bench and return through the fairground hatch, reduced motion ' + reduced,
    () => {
      let g = start(1700, q.hollow, ['bell', 'prism'])
      g.reduced = reduced
      step(g, { slot: 1 })
      if (!reduced) advance(g, 300)
      assert.equal(drawdown(g), 1)
      walkInputs(g, 2150)
      step(g, { slot: 2 })
      assert.equal(g.finds.has('wick-fire'), false)
      jump(g, q.bench, 2150)
      step(g, { slot: 2 })
      assert.equal(g.finds.has('wick-fire'), false)
      assert.equal(prompt(g)?.key, '2')
      walkInputs(g, 2130)
      step(g, { slot: 2 })
      assert.ok(g.finds.has('wick-fire'))
      assert.equal(g.beam.end, q.lens.x)
      for (const [w, x] of [
        [q.racks[0], 2071],
        [q.racks[1], 2131],
        [q.racks[2], 2064],
        [lake.fair.landing, 2046],
      ]) {
        jump(g, w, x)
        g = reload(g)
        g.reduced = reduced
      }
      assert.equal(prompt(g)?.name, q.bed.trail)
      walkInputs(g, 2293)
      assert.equal(step(g, { slot: 1 }), 'sluices')
      walkInputs(g, 2046)
      down(g, q.racks[2])
      down(g, q.racks[0])
      down(g, q.bed)
      walkInputs(g, 1650)
      assert.equal(g.hero.ground.id, q.hollow.id)
    },
  )
test('The closed fairground hatch cannot bypass a flooded chamber', () => {
  const g = start(2046, lake.fair.landing, ['bell', 'prism'])
  down(g, lake.fair.landing)
  assert.ok(!g.finds.has('wick-ebb'))
})

test('The mill, fleet and glassworks bring the crew together only on a return to the wharf', () => {
  const feast = ['wick-fire', 'first-batch', 'silver-run']
  for (const missing of feast) {
    const g = start(
      1660,
      q.wharf,
      feast.filter((k) => k !== missing),
    )
    advance(g, 40)
    assert.equal(g.finds.has('quay-supper'), false)
  }
  const g = start(1654, lake.floor, feast)
  advance(g, 40)
  assert.equal(g.finds.has('quay-supper'), false)
  walkInputs(g, 1338)
  down(g, q.wharf)
  walkInputs(g, 1610)
  assert.ok(wander(g.storage).finds.has('quay-supper'))
})
