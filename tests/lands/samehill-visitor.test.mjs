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
import { read } from '../../src/lands/samehill/walk.js'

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
