import assert from 'node:assert/strict'
import test from 'node:test'
import {
  colOf,
  hill,
  again,
  go,
  use,
  seconds,
  goInside,
  goOutside,
  hold,
  right,
  carve,
  nearly,
} from '../helpers/samehill.mjs'
import { things as wanted } from '../../src/lands/samehill/puzzles/as-it-was.js'

// The last hill, where everything has to be put as it was, and she who comes over it for the first time.

/** How each of the five is put right, from wherever she is. */
const fix = {
  bench(world) {
    const bench = world.thing('bench')
    assert.ok(go(world, 174))
    assert.equal(use(world), 'bench: Set up')
    assert.ok(go(world, 134))
    assert.ok(
      world.run('', seconds(12), () => right(world).includes('bench')),
      `she ${colOf(world.h)}, bench ${colOf(bench)} ${bench.mode}`,
    )
  },
  gate(world) {
    assert.ok(go(world, 171.4))
    assert.equal(use(world), 'gate: Open')
  },
  arrow(world) {
    assert.ok(go(world, 112.4))
    assert.equal(use(world), 'signpost: Turn')
  },
  /** With fire out of the stove. */
  lamp(world) {
    goInside(world)
    assert.equal(use(world), 'stove: Take fire')
    goOutside(world)
    assert.ok(go(world, 146.4))
    world.run('', 30)
  },
  /** Filled at the stove. While the bench is not there yet it waits in the grass. */
  cup(world) {
    const [cup, bench] = [world.thing('cup'), world.thing('bench')]
    for (let n = 0; n < 8 && world.w.carried !== cup; n++) {
      go(world, () => colOf(cup))
      use(world)
    }
    assert.ok(world.w.carried === cup, 'she has not got it')
    if (cup.full < 3) {
      goInside(world)
      assert.equal(use(world), 'stove: Fill')
      goOutside(world)
    }
    if (bench.mode === 'lies') {
      assert.ok(go(world, 135))
      world.run('down', 30)
      world.run('down+use', 2)
      return world.run('', 30)
    }
    assert.ok(go(world, () => colOf(bench) - 1.2))
    assert.equal(use(world), 'bench: Put down')
    world.run('', 30)
  },
}

const orders = [
  ['bench', 'gate', 'cup', 'lamp', 'arrow'],
  ['arrow', 'lamp', 'gate', 'bench', 'cup'],
  ['lamp', 'cup', 'arrow', 'bench', 'gate'],
  ['cup', 'arrow', 'lamp', 'bench', 'gate'],
  ['gate', 'bench', 'arrow', 'cup', 'lamp'],
]
for (const order of orders)
  test('VIII: put right in this order, somebody comes, drinks and waves: ' + order.join(', '), () => {
    const world = hill(8, 160, 25)
    const { w, land } = world
    assert.deepEqual(right(world), [])
    for (const name of order) fix[name](world)
    if (!right(world).includes('cup')) fix.cup(world)
    assert.deepEqual(right(world).sort(), Object.keys(wanted).sort())
    assert.equal(w.on(land, 'kept'), false)
    assert.equal(carve(world), 0)
    assert.ok(w.on(land, 'kept'))
    assert.ok(again(world, 60, 24).w.on(land, 'kept'))
  })

test('VIII: as she finds it, everything is wrong and the door under the hill is open', () => {
  const world = hill(8, 160, 25)
  const { w, land, thing } = world
  assert.equal(thing('bench').mode, 'lies')
  assert.ok(Math.abs(colOf(thing('bench')) - 173.5) < 0.6)
  assert.deepEqual([land.state.gate, land.state.arrow], [false, 'east'])
  assert.ok(Math.abs(thing('cup').x - thing('snail').x) < 12 && thing('cup').full === 0)
  assert.ok(w.on(land, 'door'))
})

for (const name of Object.keys(wanted))
  test(`VIII: if only the ${name} is not as it was, she who comes stops there and goes home`, () => {
    // The cup stands on the bench, so it cannot be right while that lies on its back.
    const missing = name === 'bench' ? ['bench', 'cup'] : [name]
    const world = nearly(missing)
    const guest = world.thing('newcomer')
    let stopped = null
    assert.equal(
      carve(world, () =>
        world.run('', seconds(40), () => {
          if (guest.phase === 'wonders') stopped = [guest.wrong, colOf(guest)]
          return !!stopped
        }),
      ),
      8,
    )
    const at = { bench: 173, gate: 171, lamp: 147, cup: 140, arrow: 113 }[name]
    assert.equal(stopped[0], name)
    assert.ok(Math.abs(stopped[1] - at) < 3, 'at ' + stopped[1])
    // The stone is blank again and takes the number once more, and nothing else has changed.
    assert.equal(right(world).length, 5 - missing.length)
    for (const one of missing) fix[one](world)
    // What she had drunk before she stopped in the west is in the cup again.
    assert.equal(world.thing('cup').full, 3)
    assert.equal(carve(world), 0)
  })

test('VIII: what is right is still right after she has gone and come back, and in a save', () => {
  const world = nearly(['arrow', 'lamp'])
  assert.ok(go(world, 200))
  world.run('', seconds(20))
  assert.ok(go(world, 150))
  assert.deepEqual(right(world).sort(), ['bench', 'cup', 'gate'])
  const later = again(world, 200, 28)
  assert.deepEqual(right(later).sort(), ['bench', 'cup', 'gate'])
  assert.ok(go(later, 150))
  assert.equal(later.thing('cup').full, 3)
  fix.lamp(later)
  fix.arrow(later)
  assert.equal(carve(later), 0)
})

test('VIII turned up at the stone is as wrong as it was, and can be put right again', () => {
  const world = hill(0, 177, 28, { found: ['on:samehill/kept'] })
  for (let k = 0; k < 8; k++) use(world)
  assert.ok(go(world, 183))
  world.run('', 60)
  const bench = world.thing('bench')
  assert.equal(bench.mode, 'lies')
  assert.ok(Math.abs(colOf(bench) - 107.5) < 0.6, 'where she does not see it fall: ' + colOf(bench))
  assert.ok(go(world, 107.6))
  assert.equal(use(world), 'bench: Set up')
  assert.ok(go(world, 146))
  assert.ok(world.run('', seconds(12), () => right(world).includes('bench')))
  for (const name of ['gate', 'cup', 'lamp', 'arrow']) fix[name](world)
  assert.equal(carve(world), 0)
})

test('VIII with reduced motion: everything can be put right, and she comes and waves', () => {
  const world = hill(8, 160, 25)
  world.g.world.reduced = true
  for (const name of orders[0]) fix[name](world)
  assert.equal(carve(world), 0)
})

test('VIII: the cup she has brought along on her head out of VII is as good as the one on the snail', () => {
  const world = hill(7, 138, 20, { kept: { answered: true, sips: 3 } })
  const cup = world.thing('cup')
  hold(world, cup)
  go(world, () => (world.land.kept.hill === 8 ? colOf(world.h) : 60))
  assert.equal(world.land.kept.hill, 8)
  fix.cup(world)
  fix.bench(world)
  fix.cup(world)
  assert.ok(right(world).includes('cup'), right(world).join())
  assert.ok(go(world, 185))
  world.run('', seconds(4))
  assert.ok(cup.full === 3 && right(world).includes('cup'), 'and it stays there')
})
