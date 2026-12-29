import assert from 'node:assert/strict'
import test from 'node:test'
import def from '../../src/lands/samehill/index.js'
import { field } from '../helpers/field.mjs'
import { carve, colOf, go, goInside, goOutside, right, use } from '../helpers/samehill.mjs'

const tools = ['item:flag', 'item:ink', 'item:key', 'item:lens', 'item:fork']
const onHill = (hill, col, row, options = {}) =>
  field(def, col, row, {
    found: tools,
    gear: ['umbrella'],
    kept: { hill },
    ...options,
  })
const climb = 'jump:75 right+jump:18 :65 left+jump:21 :65 right+jump:21 :65 jump:100 :300'

// Continue along the road without setting the next hill or moving the
// traveller across the fold. A standing gate still needs a jump.
function cross({ land, run, h }, side = 'left') {
  const before = land.kept.hill
  for (let n = 0; n < 1700 && before === land.kept.hill; n++) {
    const x = h.x
    run(side, 5)
    if (Math.abs(h.x - x) < 1 && h.ground) run(side + '+jump', 50)
  }
  run('', 20)
  assert.equal(land.kept.hill, before + 1)
}

function inviteBench(world) {
  const { cast, to, run, thing, h, w } = world
  cast('ink')
  to(147)
  run('', 160)
  const bench = thing('bench')
  assert.ok(bench.waiting && bench.waiting === w.gear.tools.pocket.print)
  to(144)
  assert.equal(w.target(h)?.it.name, 'bench')
  run('use')
  assert.ok(h.ride?.bench === bench)
  run('', 420)
  assert.ok(world.land.kept.answered)
}

function leaveItAsYouFoundIt(world) {
  const { cast, to, run, w, thing } = world
  const cup = thing('cup')
  assert.equal(thing('bench').mode, 'lies')
  assert.ok(cast('bobbin').hit)
  run('', 65)
  to(172)
  run('left', 2)
  assert.ok(cast('key').hit)
  assert.deepEqual(right(world), [])
  run('', 435)
  assert.deepEqual(right(world), ['gate'])
  assert.ok(go(world, 134.35))
  run('', 1530)
  assert.deepEqual(right(world), ['bench', 'gate'])
  assert.ok(go(world, 139.7))
  run('right')
  cast('lens')
  run('', 700)
  assert.ok(go(world, 115.8))
  run('left', 2)
  assert.ok(cast('umbrella').hit)
  run('', 120)
  assert.deepEqual(right(world), ['bench', 'lamp', 'gate', 'arrow'])
  // The cup can be blown off the seat while she goes after the sign.
  assert.ok(go(world, () => colOf(cup)))
  assert.equal(use(world), 'cup: Lift')
  assert.ok(w.carried === cup)
  goInside(world)
  assert.equal(use(world), 'stove: Fill')
  goOutside(world)
  assert.ok(go(world, 139))
  assert.equal(use(world), 'bench: Put down')
  run('', 90)
  assert.equal(cup.full, 3)
  assert.deepEqual(right(world), ['bench', 'lamp', 'cup', 'gate', 'arrow'])
  assert.equal(carve(world), 0)
}

test('A single walk from the first stone to the inspection, passing the mirrored gate from the other side', () => {
  const world = onHill(1, 173, 28)
  const { land, thing, cast, walk, run, to, w } = world
  assert.ok(cast('fork').hit)
  assert.ok(land.state.remembered > 0)
  assert.ok(!land.kept.answered)
  walk(':70 left:3')
  assert.ok(cast('bobbin').hit)
  run('', 100)
  cross(world)

  assert.ok(go(world, 139.8))
  run('right')
  cast('lens')
  assert.ok(w.gear.tools.pocket.lights().length)
  run('', 680)
  assert.ok(land.kept.answered)
  cross(world)

  assert.ok(go(world, 133.5))
  run('right')
  assert.ok(cast('fork').hit)
  assert.equal(thing('trunk').times, 1)
  assert.ok(!land.kept.answered)
  walk(climb)
  cross(world)

  assert.ok(go(world, 143.85))
  run('right', 2)
  inviteBench(world)
  walk('jump:30 :60')
  cross(world)

  assert.ok(go(world, 166))
  run('right')
  assert.ok(cast('flag').hit)
  run('', 70)
  assert.ok(!land.kept.answered)
  cross(world, 'right')

  assert.ok(go(world, 142.5))
  run('left', 2)
  assert.ok(cast('flag').hit)
  cast('ink')
  walk('right:45 :200')
  assert.ok(thing('guest').waited >= 1.7 && !land.kept.answered)
  to(142)
  run('down', 215)
  assert.ok(land.kept.answered)
  cross(world)

  assert.ok(go(world, 135.6))
  run('right')
  for (const [left, ticks] of [
    [2, 135],
    [1, 125],
    [0, 380],
  ]) {
    assert.ok(cast('fork').hit)
    assert.equal(thing('cup').full, left)
    run('', ticks)
  }
  cross(world)
  leaveItAsYouFoundIt(world)
})

test('The last step to a print can be shorter than a stride in reduced motion', () => {
  const world = onHill(4, 143.5, 20, { calm: true })
  inviteBench(world)
  assert.equal(colOf(world.thing('bench')), 140.5)
})

test('An impression can keep a guest company for a while, but she still has to sit', () => {
  const { cast, walk, land, thing, to, run } = onHill(6, 142, 20)
  run('left', 2)
  cast('ink')
  walk('right:45 :650')
  assert.ok(!land.kept.answered)
  assert.ok(Math.abs(thing('guest').waited - 1.8) < 0.01)
  to(142)
  run('down', 215)
  assert.ok(land.kept.answered)
})

function askSnail() {
  const world = onHill(3, 157, 25)
  const { thing, w, cast, to, run } = world
  const snail = thing('snail')
  assert.ok(cast('flag').hit)
  const x = snail.x
  run('', 166)
  assert.equal(snail.x, x)
  to(159)
  run('use')
  assert.ok(w.carried === snail)
  return world
}

test('The ninth hill appears with company after both make the climb', () => {
  const world = askSnail()
  assert.ok(go(world, 133.5))
  world.walk(climb)
  assert.ok(world.land.kept.answered)
  assert.ok(!world.has('clear'))
  world.walk('down:30 down+use:2 :40 down:1490')
  assert.ok(world.land.state.company)
  assert.ok(world.has('clear'))
})

test('The snail still warms the hill after a trip down the long way to the fire', () => {
  const world = askSnail()
  assert.ok(go(world, 216.4))
  world.walk('down+use:2 left:30 :735')
  assert.ok(world.has('warm'))
})

test('A ringing flower on the first warm hill can take the old cartridge', () => {
  const { w, cast, walk, has } = onHill(1, 131, 20, {
    found: [...tools, 'on:samehill/warm'],
    gear: ['handheld'],
  })
  w.carts.add(0)
  assert.ok(cast('fork').hit)
  assert.ok(!has('evergreen'))
  walk(':30 use:3 :1100')
  assert.ok(has('evergreen'))
})

test('The square gets past the crest and finds the hole as soon as she rests', () => {
  const { w, walk, thing } = onHill(1, 150, 20)
  walk('left:15 right:3 :720')
  assert.equal(thing('samehill-1').mode, 'flee')
  walk('down:560 :120')
  assert.ok(w.found.has('home:samehill-1'))
})

test('The whistle of the nest leads back to the telescope', () => {
  const { run, cast, has, walk } = onHill(1, 22, 17)
  run('left', 2)
  assert.ok(cast('fork').hit)
  walk(':180 right:2')
  assert.ok(!has('nest'))
  assert.ok(cast('lens').hit)
  run('', 1320)
  assert.ok(has('nest'))
})

test('The ceiling counts the same three beats by hand, head or fork', () => {
  const { cast, walk, run, has } = onHill(1, 78, 36)
  assert.ok(cast('fork', 'up').hit)
  walk(':92 jump:92')
  assert.ok(!has('hello'))
  assert.ok(cast('fork', 'up').hit)
  run('', 720)
  assert.ok(has('hello'))
})

test('A sooty print opens the cellar door when she jumps off the chimney', () => {
  const { walk, cast, has, to, run, h } = onHill(1, 137, 20)
  walk('jump:95')
  assert.equal(h.ground.name, 'smoke')
  cast('ink')
  to(132)
  run('', 360)
  assert.ok(has('door'))
})

test('Draw the cellar window and see it look back from beside the radio', () => {
  const { cast, run, has, thing } = onHill(8, 146.5, 28)
  assert.ok(!has('window'))
  assert.ok(cast('ink').hit)
  run('', 160)
  assert.ok(has('window'))
  assert.ok(cast('lens').hit)
  run('', 540)
  assert.ok(thing('pane').looks && thing('pane').open === 1)
})

test('Take the old road, part the bag with thread and stay long enough to catch the wave', () => {
  const world = onHill(1, 143, 20, { gear: ['handheld'] })
  const { h, cast, run, w, thing } = world
  assert.ok(!cast('bobbin')?.hit)
  run('', 105)
  run('use', 95)
  assert.ok(h.old && !thing('bag').moved)
  assert.ok(cast('bobbin', 'use').hit)
  assert.ok(thing('bag').moved)
  run('use', 255)
  assert.ok(w.found.has('girl:samehill'))
  run('', 90)
  assert.ok(go(world, 103.5))
  world.walk('left:2 use+left:720')
  assert.ok(world.has('unfolded') && colOf(h) < 99)
})
