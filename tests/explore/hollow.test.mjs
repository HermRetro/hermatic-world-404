import { test } from 'node:test'
import assert from 'node:assert/strict'
import { route } from '../helpers/halls.mjs'
import { jumpInputs, walkInputs } from '../../tools/walk-world.mjs'
import { step } from '../../src/explore/walk.js'

test('The hillside brackets join the trunk and the moth stays free after dropping to the roots', () => {
  const r = route('hollow')
  const { g, hall } = r
  const f = hall.site.steps.find((f) => f.deck === hall.floors[4])
  const ledges = [...f.steps].reverse()
  walkInputs(g, (ledges[0].left + ledges[0].right) / 2)
  jumpInputs(g, { deck: f.deck, steps: ledges, end: f.deck.left + 20 }, true)
  r.climb(5, 6, 7, 8, 9)
  r.use(1031, 'Unwind silk')
  assert.ok(r.reload().finds.has('silk'))
  r.drop()
  r.go(1220)
  assert.ok(r.g.hero.ground === hall.site.floor)
})
test('A failed jump leaves the low road and the entire return climb open', () => {
  const r = route('hollow', true)
  r.go(600)
  step(r.g, { jump: true })
  for (let i = 0; i < 100; i++) step(r.g, { right: i < 39 })
  assert.ok(r.g.hero.ground === r.hall.site.floor)
  r.jump(600, 1, 693)
  r.climb(2, 3, 4)
  r.go(91)
  assert.equal(r.g.finds.size, 0)
})
