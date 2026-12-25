import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import { floorAt } from '../../src/trails/atlas.js'
import { allOpen } from '../../src/lands/road/blocks/began.js'

// The puzzles of the old road, each of them played with keys: first wrong, then right. The first of the ten, the cat
// flap, is in road-first.test.mjs.
function road(x, { hour, weather, trail, found = [], ...more } = {}) {
  const game = open('road', { x, y: floorAt(x, trail) - 6, ...more, found: [...allOpen, ...found] })
  const { h, w, run } = game
  w.reduced = !!more.reduced
  if (hour !== undefined) w.sky.setHour(hour)
  if (weather) w.sky.setWeather(weather, 9999)
  run('', 12)
  const to = (goal, ticks = 1200) => {
    const way = h.x < goal ? 'right' : 'left'
    const there = run(way, ticks, () => (way === 'right' ? h.x >= goal : h.x <= goal))
    run('', 14)
    return there
  }
  const use = (ticks = 1) => {
    run('use', 2)
    run('', ticks)
  }
  return { ...game, to, use, has: (id) => w.found.has('road/' + id) }
}

test('2, three knocks: every number is given back before the next', () => {
  const her = road(-1064)
  const it = her.thing('knocks')
  const answer = (n) => {
    assert.ok(
      her.run('', 1800, () => it.phase === 'hears'),
      'it knocks',
    )
    for (let k = 0; k < n; k++) her.use(24)
    her.run('', 160)
  }
  answer(3)
  assert.equal(it.n, 1)
  // One too few, and it begins again.
  answer(1)
  assert.equal(it.n, 0)
  answer(3)
  // Whoever comes running hears nothing.
  her.run('', 30)
  her.run('left', 60)
  her.run('right', 60)
  assert.equal(it.n, 0)
  her.to(-1064)
  for (const n of [3, 2, 4]) answer(n)
  assert.ok(her.has('knocks'))
  assert.ok(her.w.awake.some((one) => one.what === 'seed' || one.id === 'road/cone'))
})

test('9, the tune of the birds on the wire, jumped on the bridge', () => {
  const her = road(162)
  const it = her.thing('birds')
  const middle = (plank) => 173 + (plank - 1) * 22
  const jump = (plank) => {
    const goal = middle(plank)
    if (Math.abs(her.h.x - goal) > 5) her.to(goal, 400)
    her.run('jump', 6)
    her.run('', 120, () => her.h.ground)
    her.run('', 20)
  }
  for (const plank of [3, 5, 5]) jump(plank)
  assert.equal(it.right, 0)
  for (const plank of [3, 5, 6, 5]) jump(plank)
  assert.equal(it.right, 4)
  assert.ok(!her.has('birds'))
  jump(3)
  assert.ok(her.has('birds'))
  her.to(48)
  her.use(4)
  assert.ok(her.thing('birds-horn').blown > 0)
})

test('9, the birds only come from six until half past seven', () => {
  const her = road(8030, { trail: 'Star Rail', hour: 17 })
  her.run('', 600)
  assert.equal(her.thing('wires').come, 0)
  her.w.sky.setHour(18.2)
  her.run('', 600)
  assert.equal(her.thing('wires').come, 1)
  her.w.sky.setHour(19.6)
  her.run('', 600)
  assert.equal(her.thing('wires').come, 0)
})

test('3, the hare: the other bell before the first has faded', () => {
  const her = road(1896)
  const it = her.thing('hare')
  // As it always was: the first ring belongs to the old bells.
  her.use(5)
  assert.equal(her.g.bells & 1, 1)
  assert.ok(it.rung[0] > 0)
  her.run('', 900)
  her.to(3266, 2400)
  her.use(5)
  assert.ok(!her.has('hare'), 'too long ago')
  her.run('', 600)
  her.use(5)
  assert.ok(her.run('left', 1200, () => her.h.x <= 1902))
  her.use(5)
  assert.ok(her.has('hare'), String(her.w.time - it.rung[1]))
})

test('4, a sail of the mended mill throws her up to the lever', () => {
  const broken = road(1928)
  assert.ok(
    broken.run('', 900, () =>
      broken.thing('sail-hold').kind.prompt(broken.thing('sail-hold'), broken.w),
    ),
  )
  // The old bell there comes first.
  broken.use(20)
  assert.equal(broken.g.bells & 1, 1)
  assert.ok(
    broken.run('', 900, () =>
      broken.thing('sail-hold').kind.prompt(broken.thing('sail-hold'), broken.w),
    ),
  )
  broken.run('use', 2)
  assert.equal(broken.h.hold?.kind, 'sail')
  broken.run('', 200)
  assert.ok(!broken.h.hold && broken.h.ground)

  const her = road(1928, { found: ['road/home-thumbnail'] })
  const it = her.thing('sail-hold')
  her.use(20)
  const hangs = (degrees) => {
    if (Math.abs(her.h.x - 1928) > 4) her.to(1928)
    assert.ok(her.run('', 900, () => it.kind.prompt(it, her.w)))
    her.run('use', 2)
    assert.equal(her.h.hold?.kind, 'sail')
    const from = her.h.hold.angle
    her.run('', 3000, () => !her.h.hold || past(her, it) > degrees)
    assert.ok(from <= her.w.time)
    her.run('jump', 2)
    her.run('', 300)
  }
  const past = ({ h }, { arm }) => {
    const a = h.hold.angle + (arm * Math.PI) / 2 - Math.PI / 2
    return (((a % (2 * Math.PI)) + 2 * Math.PI + 0.6) % (2 * Math.PI)) * (180 / Math.PI) - 34
  }
  // Too early: into the grass.
  hangs(40)
  assert.ok(her.h.y > 200)
  // Too late: over the top and onto the roof beside it.
  hangs(170)
  assert.ok(her.h.y < 140 && her.h.x > 1940, her.h.x + ' ' + her.h.y)
  her.to(1870)
  hangs(108)
  assert.ok(her.h.y < 141 && her.h.x < 1710, her.h.x + ' ' + her.h.y)
  her.to(1684)
  her.use(20)
  assert.ok(her.has('sails'))
  her.to(1760)
  her.run('', 200)
  her.to(1595)
  her.run('', 120)
  assert.ok(her.has('dryroom'))
  her.run('down', 200)
  assert.ok(her.w.paper)
})
