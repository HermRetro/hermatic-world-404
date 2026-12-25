import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../../helpers/land.mjs'
import { look } from '../../helpers/look.js'
import { campfire } from '../../../src/lands/kit/parts/fire/campfire.js'
import { wick } from '../../../src/lands/kit/parts/fire/wick.js'
import { basin } from '../../../src/lands/kit/parts/currents/basin.js'
import { brazier } from '../../../src/lands/kit/parts/fire/brazier.js'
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
  assert.ok(w.found.has('known:hours'))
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
  assert.equal(glass.surface, w.poolsOf(tub)[0].top)
})

// The pit with fires on its floor, and the tap that drowns them.
const drowning = (...fires) => {
  const game = enter([at(23, 12, basin({ id: 'tub', w: 8, h: 3, when: 'tap' })), ...fires])
  const turn = (on) => {
    game.w.set(game.land, 'tap', on)
    game.run('', 600)
  }
  const [, ...things] = game.land.things
  return { ...game, turn, things, burns: (it) => !!it.kind.light(it, game.w) }
}

test('Under water no fire burns, and what is lit for good burns again once the water has fallen', () => {
  const { w, things, burns, turn } = drowning(
    at(21, 12, campfire({ n: 4 })),
    at(24, 12, brazier({ id: 'good', keep: true, sets: 'good' })),
    at(26, 12, brazier({ id: 'other', sets: 'other' })),
  )
  const [camp, good, other] = things
  const lit = () => things.map((it) => (burns(it) ? it.name : '-')).join(' ')
  for (const it of things) it.kind.kindle(it, w, it.x, it.y)
  assert.equal(lit(), 'fire-4 good other')
  turn(true)
  assert.equal(lit(), '- - -')
  assert.equal(camp.kind.prompt(camp, w), null)
  assert.equal(camp.kind.rests(camp, w), false)
  assert.equal(good.kind.prompt(good, w), null)
  assert.equal(other.kind.kindle(other, w, other.x, other.y), false)
  turn(false)
  assert.equal(lit(), 'fire-4 good -')
  assert.equal(camp.kind.rests(camp, w), true)
})

test('The signal of a brazier that is kept outlasts its flame, also in a save', () => {
  const { w, land, run } = enter([
    at(8, 9, brazier({ id: 'short', keep: true, seconds: 1, sets: 'short' })),
  ])
  const [fire] = land.things
  fire.kind.kindle(fire, w, fire.x, fire.y)
  run('', 200)
  assert.equal(fire.lit, false)
  assert.equal(!!w.on(land, 'short'), true)
  w.restore([...w.found], {})
  assert.equal(fire.lit, false)
  assert.equal(!!w.on(land, 'short'), true)
})

test('A fuse and a brazier are new when she comes back, unless they are kept', () => {
  const cord = (id, col, keep) =>
    at(col, 9, wick({ id, path: [[0, 0], [2, 0]], sets: id, keep })) // prettier-ignore
  const { w, h, land, run } = enter([
    cord('new', 5, false),
    cord('old', 9, true),
    at(14, 9, brazier({ id: 'pan', sets: 'pan' })),
  ])
  for (const it of land.things) it.kind.kindle(it, w, it.x, it.y)
  run('', 120)
  const lit = () => land.things.filter((it) => w.on(land, it.name)).map((it) => it.name)
  assert.equal(lit().join(), 'new,old,pan')
  const { x } = h
  h.x += 1200
  for (let n = 0; n < 300; n++) w.waken(h)
  h.x = x
  w.waken(h)
  assert.equal(lit().join(), 'old')
  assert.equal(land.things[0].from, null)
  assert.equal(land.things[1].done, true)
})

test('A mirror leaves out what has no reflection, also when it lies behind everything else', () => {
  const { land, run } = enter([
    mirror({ id: 'glass', from: 20, to: 27, y: 10 }),
    ...[-6, 0, 4].map((layer) => at(23, 5, { kind: {}, layer, twin: false, free: true })),
  ])
  run('', 2)
  const [glass, ...hidden] = land.things
  for (const it of hidden)
    assert.ok(it.layer > glass.kind.layer, `painted before the picture: ${it.layer}`)
  assert.ok(hidden[0].layer < hidden[1].layer && hidden[1].layer < hidden[2].layer)
})
