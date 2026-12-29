import { test } from 'node:test'
import assert from 'node:assert/strict'
import { route } from '../helpers/halls.mjs'
import { jumpInputs, walkInputs } from '../../tools/walk-world.mjs'

test('The high rim of the mine descends along the ammonites to the chime', () => {
  const r = route('echo', true)
  const { g, hall } = r
  const f = hall.site.steps.find((f) => f.deck === hall.floors[1])
  const ledges = [...f.steps].reverse()
  walkInputs(g, (ledges[0].left + ledges[0].right) / 2)
  jumpInputs(g, { deck: f.deck, steps: ledges, end: f.deck.right - 22 }, true)
  r.climb(2, 3, 4, 5, 6, 7)
  r.use(341, 'Strike stone chime')
  assert.ok(r.reload().finds.has('chime'))
  r.drop()
  r.go(-40)
  assert.equal(r.g.trail, '')
})
test('The lower road can recover the saddle from either broken column', () => {
  for (const east of [false, true]) {
    const r = route('echo', east)
    if (east) {
      r.jump(1120, 11, 1043)
      r.climb(10, 4, 5, 6, 7)
    } else {
      r.jump(503, 9, 539)
      r.climb(8, 4, 3, 2, 1)
    }
    r.reload()
    assert.equal(r.g.finds.size, 0)
  }
})
