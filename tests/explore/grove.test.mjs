import { test } from 'node:test'
import assert from 'node:assert/strict'
import { route } from '../helpers/halls.mjs'
import { jumpInputs, walkInputs } from '../../tools/walk-world.mjs'
import { step, rate } from '../../src/explore/walk.js'

function approach(east) {
  const r = route('hollow', east)
  if (east) {
    r.jump(600, 1, 693)
    r.climb(2, 3, 4)
  } else {
    const flight = r.hall.site.steps.find((f) => f.deck === r.hall.floors[4])
    const steps = [...flight.steps].reverse()
    walkInputs(r.g, (steps[0].left + steps[0].right) / 2)
    jumpInputs(r.g, { deck: flight.deck, steps, end: flight.deck.left + 20 }, true)
  }
  r.climb(5, 6, 7, 8, 9)
  return r
}
function cross(g, deck) {
  const from = g.hero.ground
  const right = deck.left > from.left
  walkInputs(g, right ? from.right - 12 : from.left + 12)
  jumpInputs(g, { deck, from, end: right ? deck.left + 17 : deck.right - 17 }, true)
}
function wait(g, n) {
  for (let i = 0; i < n; i++) step(g, {})
}
for (const east of [false, true])
  test(
    'The Lantern Tree moth leads home and spins a lasting crossing from the ' + (east ? 'east' : 'west'),
    () => {
      const r = approach(east)
      const { grove, highways } = r.hall.site
      const [first, turn, rise, perch, last] = grove
      const upper = highways.find((w) => w.id === 'ridge-4950')
      r.g.reduced = east
      r.use(1031, 'Unwind silk')
      cross(r.g, first)
      assert.ok(!r.g.finds.has('silk-roost'))
      cross(r.g, turn)
      r.reload()
      assert.ok(r.g.finds.has('silk-roost'))
      r.g.reduced = east
      cross(r.g, rise)
      cross(r.g, perch)
      wait(r.g, rate / 2)
      assert.ok(!r.g.finds.has('silk-brood'))
      step(r.g, { jump: true })
      wait(r.g, rate)
      assert.ok(!r.g.finds.has('silk-brood'))
      wait(r.g, rate)
      assert.ok(r.g.finds.has('silk-brood'))
      cross(r.g, last)
      r.reload()
      r.g.reduced = east
      cross(r.g, upper)
      cross(r.g, last)
      cross(r.g, perch)
      assert.ok(r.reload().finds.has('silk-brood'))
    },
  )

test('The closed cocoon leaves Fox Track clear for a missed jump and another try', () => {
  const r = approach(false)
  const { site, floors } = r.hall
  const lower = site.highways.find((w) => w.id === 'ridge-5409')
  cross(r.g, lower)
  assert.ok(!r.g.finds.has('silk'))
  cross(r.g, floors[9])
  r.use(1031, 'Unwind silk')
  cross(r.g, site.grove[0])
})
