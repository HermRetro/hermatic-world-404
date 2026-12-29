import assert from 'node:assert/strict'
import { test } from 'node:test'
import { districts } from '../../src/explore/routes.js'
import { keys } from '../../src/explore/living/gear.js'
import { wander, step } from '../../src/explore/walk.js'
import { wind } from '../../src/explore/adventure/tools.js'
import { walkInputs, jumpInputs } from '../../tools/walk-world.mjs'

const [brake, lens, current] = keys
const works = districts.get('clockwork')
const { pins, x } = works.escapement
const kit = ['bell', 'prism', 'kite']

function start(site, at, finds = kit) {
  let save = JSON.stringify({ id: site.id, x: at - site.left, foot: site.floor.id, finds })
  return wander({
    getItem: () => save,
    setItem: (_, v) => {
      save = v
    },
  })
}
function hold(g, input, ticks = 16) {
  for (let i = 0; i < ticks; i++) step(g, input)
}
function reload(g) {
  const copy = wander(g.storage)
  assert.equal(copy.hero.ground.id, g.hero.ground.id)
  assert.deepEqual(copy.finds, g.finds)
  copy.reduced = g.reduced
  return copy
}
function hop(g, w) {
  const from = g.hero.ground
  if (w.left > g.hero.x) walkInputs(g, from.right - 14)
  else if (w.right < g.hero.x) walkInputs(g, from.left + 14)
  const end = Math.min(w.right - 14, Math.max(w.left + 14, g.hero.x))
  jumpInputs(g, { from, deck: w, end }, true)
  assert.equal(g.hero.ground.id, w.id)
}

for (const sign of [-1, 1])
  test('Brake, align the lens and release the cuckoo from ' + (sign < 0 ? 'west' : 'east'), () => {
    let g = start(works, x + sign * 207)
    g.reduced = sign > 0
    step(g, { slot: 1 })
    assert.equal(g.finds.has(brake), false)
    walkInputs(g, x)
    step(g, { slot: 2 })
    assert.equal(g.finds.has(lens), false)
    hold(g, { jump: true, held: true }, 1)
    hold(g, { held: true }, 112)
    assert.equal(g.hero.ground?.id, works.floor.id)
    step(g, { slot: 1 })
    assert.ok(g.finds.has(brake))
    step(g, { slot: 2 })
    assert.equal(g.finds.has(lens), false)
    g = reload(g)
    hop(g, pins[0])
    step(g, { drop: true })
    hold(g, {}, 100)
    assert.equal(g.hero.ground?.id, works.floor.id)
    hop(g, pins[0])
    hop(g, pins[1])
    hop(g, pins[2])
    walkInputs(g, pins[2].left + 16)
    step(g, { slot: 2 })
    assert.equal(g.finds.has(lens), false)
    walkInputs(g, pins[2].right - 16)
    step(g, { slot: 2 })
    assert.ok(g.finds.has(lens))
    assert.equal(g.finds.has(current), false)
    g = reload(g)
    hop(g, pins[3])
    hop(g, pins[4])
    hop(g, pins[5])
    assert.ok(g.finds.has(current))
    g = reload(g)
    for (let i = 0; i < pins.length && g.hero.ground !== works.floor; i++) {
      step(g, { drop: true })
      hold(g, {}, 150)
    }
    assert.equal(g.hero.ground?.id, works.floor.id)
    walkInputs(g, x - sign * 207)
    assert.equal(g.hero.ground?.id, works.floor.id)
  })

test('Power reaches both fans, and the mine intake carries a kite up to the Blind Seam', () => {
  for (const s of [works, districts.get('mines')]) {
    const at = s.left + s.exhaust.x
    const closed = start(s, at, [...kit, brake, lens])
    assert.equal(wind(closed), undefined)
    const g = start(s, at, [...kit, ...keys])
    assert.equal(wind(g)?.x, s.exhaust.x)
    step(g, { slot: 3 })
    hold(g, { holdTool: true }, 559)
    assert.ok(g.hero.y <= s.exhaust.top + 5)
    if (s !== works) {
      const seam = s.journey.decks.find((w) => w.trail === 'Blind Seam')
      hold(g, { right: true, holdTool: true }, 69)
      hold(g, {}, 80)
      assert.equal(g.hero.ground?.id, seam.id)
      assert.ok(g.finds.has(seam.opens))
      reload(g)
    }
  }
})
