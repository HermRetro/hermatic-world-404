import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../../helpers/land.mjs'
import { look } from '../../helpers/look.js'
import { campfire } from '../../../src/lands/kit/parts/fire/campfire.js'
import { wick } from '../../../src/lands/kit/parts/fire/wick.js'
import { basin } from '../../../src/lands/kit/parts/currents/basin.js'
import { mirror } from '../../../src/lands/kit/parts/water/mirror.js'
import { at } from '../../../src/lands/kit/place.js'

// An empty hall with a floor at row 10 and a pit in it.
const hall = [
  '='.repeat(40),
  ...Array(9).fill('=' + '.'.repeat(38) + '='),
  ...Array(3).fill('='.repeat(20) + '.'.repeat(8) + '='.repeat(12)),
  ...Array(7).fill('='.repeat(40)),
]
const enter = (things) =>
  open(
    { id: 'hall', at: [170000, 9604], look, rooms: [{ at: [0, 0], map: hall }], things },
    { x: 170000 + 5.5 * 16, y: 9604 + 160 },
  )

test('A campfire with a signal is not there before it', () => {
  const { w, land, run, h } = enter([at(5, 9, campfire({ id: 'late', n: 4, when: 'home' }))])
  const [fire] = land.things
  run('down', 200)
  w.gear.tools.stick.take(5)
  run('', 60)
  assert.equal(fire.lit, false)
  assert.equal(w.found.has('fire:hall-4'), false)
  assert.equal(fire.kind.cold(fire, w), false)
  assert.equal(w.sky.restful(h), false)
  w.set(land, 'home', true)
  run('', 2)
  assert.equal(fire.lit, true)
  assert.ok(w.found.has('fire:hall-4'))
  assert.ok(w.sky.restful(h))
  assert.equal(fire.kind.mark(fire, w), 'fire')
})

test('She is shown the key Up at a fire until she has let the hours go by once', () => {
  const { w, land, run, h } = enter([at(5, 9, campfire({ n: 4 }))])
  run('', 60)
  assert.equal(w.sky.untold(h), false, 'not while she stands')
  run('down', 120)
  assert.ok(w.sky.untold(h))
  run('down+up', 90)
  assert.ok(w.sky.untold(h), 'a short press says nothing yet')
  run('down+up', 60)
  assert.equal(w.sky.untold(h), false)
  assert.ok(w.found.has('road/hours'))
  assert.ok(land)
})

test('A fuse sets its signal again after a game was loaded', () => {
  const { w, land, run } = enter([
    at(
      5,
      9,
      wick({
        id: 'fuse',
        path: [
          [0, 0],
          [4, 0],
        ],
        sets: 'end',
      }),
    ),
  ])
  const [fuse] = land.things
  for (let n = 0; n < 2; n++) {
    fuse.kind.kindle(fuse, w, fuse.x, fuse.y)
    run('', 120)
    assert.equal(w.on(land, 'end'), true)
    w.restore([], {})
    assert.ok(!w.on(land, 'end'))
  }
})

test('A mirror follows a basin as well as a vessel', () => {
  const { w, land, run } = enter([
    at(23, 12, basin({ id: 'tub', w: 8, h: 3, when: 'tap' })),
    mirror({ id: 'glass', from: 20, to: 27, y: 'tub' }),
  ])
  const [tub, glass] = land.things
  run('', 2)
  assert.equal(glass.surface, tub.y)
  w.set(land, 'tap', true)
  run('', 400)
  assert.equal(glass.surface, tub.kind.pool(tub).top)
})
