import { test } from 'node:test'
import assert from 'node:assert/strict'
import { districts } from '../../src/explore/routes.js'
import { wander, step, saveWalk, prompt } from '../../src/explore/walk.js'
import { footholds } from '../../src/explore/wilds/under.js'
import { walkInputs, jumpInputs } from '../../tools/walk-world.mjs'

const site = districts.get('burrows')
const cut = site.passages.find((w) => w.id === 'nursery')
const at = (x) => cut.start + x
const deck = (id) => cut.steps.find((w) => w.id === id)
function start(finds, mouth = 0) {
  const p = cut.mouths[mouth]
  let save = JSON.stringify({
    id: p.site.id,
    x: p.x - p.site.left,
    foot: p.ground.id,
    trail: p.ground.trail,
    finds,
  })
  return wander({
    getItem: () => save,
    setItem: (_, data) => {
      save = data
    },
  })
}
function settle(g) {
  for (let i = 0; i < 510; i++) step(g, {})
}
function resume(g) {
  saveWalk(g)
  const next = wander(g.storage)
  assert.equal(next.hero.ground?.id, g.hero.ground.id)
  assert.deepEqual(next.finds, g.finds)
  next.reduced = g.reduced
  return next
}
function jump(g, id, x) {
  jumpInputs(g, { from: g.hero.ground, deck: deck(id), end: at(x) }, true)
}
function rise(g) {
  walkInputs(g, at(2090))
  jump(g, 'deep-nursery-5', 2090)
  walkInputs(g, at(2139))
  jump(g, 'deep-nursery-6', 2205)
  walkInputs(g, at(2368))
  jump(g, 'deep-nursery-7', 2425)
  walkInputs(g, at(2510))
}

for (const reduced of [false, true])
  test(
    'A bell at each end of the mole run uncovers the lamp loft; the bridge and market survive return, reduced ' +
      reduced,
    () => {
      let g = start(['bell', 'prism'])
      g.reduced = reduced
      assert.equal(prompt(g)?.key, 'S')
      step(g, { drop: true })
      settle(g)
      assert.equal(g.under, 'nursery')
      walkInputs(g, at(1856))
      step(g, { slot: 2 })
      assert.ok(!g.finds.has('mole-run'))
      step(g, { slot: 1 })
      assert.ok(g.finds.has('mole-run'))
      g = resume(g)
      rise(g)
      assert.ok(!footholds(g, cut).some((w) => w.living))
      step(g, { slot: 1 })
      assert.ok(g.finds.has('hearth-row'))
      assert.ok(!footholds(g, cut).includes(deck('nursery-bridge')))
      jump(g, 'nursery-scoop', 2566)
      g = resume(g)
      step(g, { slot: 2 })
      assert.ok(!g.finds.has('lamp-bridge'))
      jump(g, 'nursery-loft', 2497)
      walkInputs(g, at(2508))
      step(g, { slot: 2 })
      assert.ok(!g.finds.has('lamp-bridge'))
      // A blind jump lands back at the potter's shelf with the route
      // to the workbench still open. No recall, teleport or reload.
      walkInputs(g, at(2427))
      jump(g, 'deep-nursery-6', 2230)
      assert.ok(!g.finds.has('market-lamps'))
      walkInputs(g, at(2368))
      jump(g, 'deep-nursery-7', 2425)
      walkInputs(g, at(2510))
      jump(g, 'nursery-scoop', 2566)
      jump(g, 'nursery-loft', 2497)
      walkInputs(g, at(2444))
      step(g, { slot: 2 })
      assert.ok(g.finds.has('lamp-bridge'))
      assert.ok(!g.finds.has('market-lamps'))
      walkInputs(g, at(2351))
      assert.equal(g.hero.ground.id, 'nursery-bridge')
      g = resume(g)
      walkInputs(g, at(2116))
      assert.ok(g.finds.has('market-lamps'))
      g = resume(g)
      step(g, { drop: true })
      settle(g)
      for (let n = 0; n < 5 && g.hero.ground.index > 0; n++) {
        step(g, { drop: true })
        settle(g)
      }
      assert.equal(g.hero.ground.index, 0)
      walkInputs(g, cut.mouths[1].x)
      assert.equal(prompt(g)?.key, 'W')
      step(g, { upTap: true })
      settle(g)
      assert.equal(g.under, null)
      assert.ok(resume(g).finds.has('market-lamps'))
    },
  )
test('Arriving from the hatchery first leaves the bank closed until the tunneller wakes', () => {
  const g = start(['bell'], 1)
  step(g, { slot: 1 })
  step(g, { drop: true })
  settle(g)
  rise(g)
  step(g, { slot: 1 })
  assert.ok(!g.finds.has('hearth-row'))
  assert.ok(!footholds(g, cut).some((w) => w.living))
})
