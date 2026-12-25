import assert from 'node:assert/strict'
import test from 'node:test'
import {
  left,
  top,
  size,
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
import { all, things as wanted } from '../../src/lands/samehill/puzzles/as-it-was.js'
import { read } from '../../src/lands/samehill/walk.js'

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

test('VIII: an empty cup on the bench is not a full one, and a full one in the grass is not on the bench', () => {
  const world = nearly(['cup'])
  const { w, run, thing } = world
  const cup = thing('cup')
  hold(world, cup)
  assert.ok(go(world, 139.2))
  assert.equal(use(world), 'bench: Put down')
  run('', 60)
  assert.ok(!right(world).includes('cup'))
  use(world)
  assert.ok(w.carried === cup)
  goInside(world)
  use(world)
  goOutside(world)
  assert.ok(go(world, 121))
  run('down', 30)
  run('down+use', 2)
  run('', 60)
  assert.ok(cup.full === 3 && !right(world).includes('cup'))
  use(world)
  assert.ok(go(world, 139.2))
  use(world)
  run('', 60)
  assert.ok(right(world).includes('cup'))
})

test('VIII: what she has put right is still right when somebody has come, and is seen so on the way west', () => {
  const world = nearly()
  const { w, land, thing } = world
  assert.equal(carve(world), 0)
  assert.ok(go(world, 172))
  assert.equal(thing('milestone').shown, 8, 'the stone still stands there')
  assert.equal(right(world).length, 5)
  assert.equal(land.state.gate, true, 'and the gate beside it stands open')
  // The signpost she could not see has gone on meanwhile, and points both ways.
  assert.ok(go(world, 111))
  assert.equal(land.state.arrow, null)
  assert.ok(w.on(land, 'kept'))
})

test('VIII: on the way into it the picture stays with her, although the round door opens', () => {
  const world = hill(7, 104, 28, { kept: { answered: true, sips: 3 } })
  const { w, land, run } = world
  assert.ok(!w.on(land, 'door'))
  let away = false
  run('left', seconds(2), () => {
    away ||= !!w.gaze
    return false
  })
  assert.equal(land.kept.hill, 8)
  assert.ok(w.on(land, 'door') && !away)
})

/** What she who comes has in her hand while she sits on the bench, from the moment she sits down. */
function held(world) {
  const guest = world.thing('newcomer')
  const seen = new Set()
  carve(world, () =>
    world.run('', seconds(60), () => {
      if (guest.phase === 'sits') seen.add(guest.holds)
      return guest.phase === 'wonders' || guest.phase === 'waits'
    }),
  )
  return seen
}

test('VIII: she drinks what is there: tea from a full cup, nothing from an empty one, and without one she never sits', () => {
  assert.deepEqual([...held(nearly())], [null, 'tea'])
  assert.equal(held(nearly(['cup'])).size, 0)
  const world = nearly(['cup'])
  hold(world, world.thing('cup'))
  assert.ok(go(world, 139.2))
  use(world)
  world.run('', 60)
  assert.equal(world.thing('cup').full, 0)
  assert.deepEqual([...held(world)], [null, 'nothing'])
  assert.equal(world.land.kept.hill, 8)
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

test('VIII: the cup is on the snail again when she has lost it in the west, in the marsh or down the shaft', () => {
  for (const [col, row, to] of [
    [50, 36, 80],
    [234, 28, 190],
    [100, 36, 60],
  ]) {
    const world = hill(8, col, row)
    const cup = world.thing('cup')
    hold(world, cup)
    world.run('down', 30)
    world.run('down+use', 2)
    world.run('', 60)
    go(world, to)
    world.run('', seconds(16))
    const snail = world.thing('snail')
    assert.ok(Math.abs(cup.x - snail.x) < 14, `from ${col}: ${colOf(cup)}, snail ${colOf(snail)}`)
  }
})

/** Her first way over the hill, by random keys that lead west. */
function strange(ticks) {
  const world = hill(1, 184, 28)
  const { h, run, land } = world
  let seed = 7
  const luck = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let n = 0; n < ticks && !land.kept.walk; n += 30) {
    const far = colOf(h) < 178 && n < ticks * 0.7
    const way = luck() < (far ? 0.56 : 0.95) ? 'left' : 'right'
    run(luck() < 0.15 ? 'down' : way + (luck() < 0.6 ? '+jump' : ''), 30)
  }
  return world
}

test('VIII: who comes is she herself, with every stop and jump of her first way', () => {
  const world = strange(seconds(35))
  const { walk } = world.land.kept
  assert.ok(walk && walk.length <= 2000, 'written: ' + walk?.length)
  const own = read(walk)
  assert.ok(own.length > 60)
  const last = nearly([], { kept: { walk } })
  const guest = last.thing('newcomer')
  const seen = []
  assert.equal(
    carve(last, () =>
      last.run('', seconds(60), () => {
        if (guest.phase === 'walks') seen.push([Math.round(guest.x - left), Math.round(guest.y - top)])
        return guest.phase === 'waits'
      }),
    ),
    0,
  )
  // Whatever is high in the air in her walk is high in the air again.
  for (const point of own.filter((one, n) => n % 9 === 0 && one.x > 145 * size))
    assert.ok(
      seen.some(([x, y]) => Math.abs(x - point.x) < 6 && Math.abs(y - point.y) < 6),
      JSON.stringify(point),
    )
})

test('The first way is written down once, short enough for a save, however long she takes', () => {
  const world = strange(seconds(120))
  assert.ok(world.land.kept.walk.length <= 2000, String(world.land.kept.walk.length))
  const first = world.land.kept.walk
  world.land.kept.hill = 1
  assert.ok(go(world, 104))
  world.run('left', 120)
  assert.equal(world.land.kept.walk, first)
})

test('Who dawdles on her first way, or falls out of it, has none written down, and somebody still comes', () => {
  const world = hill(1, 184, 28)
  assert.ok(go(world, 170))
  for (let n = 0; n < 16; n++) go(world, n % 2 ? 172 : 158)
  assert.ok(go(world, 150))
  // From one place to another in no time, as with a hatch or the line.
  world.h.x -= 30 * size
  world.run('left', 60)
  assert.ok(go(world, 104))
  world.run('left', 120)
  assert.ok(!world.land.kept.walk)
  const last = nearly([], { kept: { walk: '' } })
  assert.equal(carve(last), 0)
})

test('VIII: she who comes gets by whoever stands in her way, sits in the crown or has gone', () => {
  for (const [col, floor] of [
    [150, 21],
    [134, 5],
    [212, 24],
    [66, 22],
  ]) {
    const world = nearly()
    assert.equal(
      carve(world, () => Object.assign(world.h, { x: left + col * size, y: top + floor * size })),
      0,
      'from ' + col,
    )
  }
})

test('VIII: saved while she is on her way, the stone is blank and can be carved again', () => {
  const world = nearly()
  go(world, 177)
  use(world)
  world.run('', seconds(6))
  const later = again(world, 177, 28)
  assert.equal(later.thing('newcomer').phase, 'away')
  assert.equal(carve(later), 0)
})

test('Afterwards the stone turns through all numbers, and that hill stands there from its beginning', () => {
  for (let n = 1; n <= 8; n++) {
    const world = hill(0, 177, 28, { found: ['on:samehill/kept'] })
    const { land, w } = world
    for (let k = 0; k < n; k++) assert.equal(use(world), 'milestone: Turn')
    assert.equal(land.kept.hill, 0, 'it comes when she lets go of the stone')
    assert.ok(go(world, 183))
    world.run('', 30)
    assert.deepEqual([land.kept.hill, land.kept.answered, land.kept.right], [n, false, 0])
    assert.ok(w.on(land, 'kept'))
  }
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
