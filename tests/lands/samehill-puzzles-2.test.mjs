import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import { all, things as wanted } from '../../src/lands/samehill/puzzles/as-it-was.js'
import { read } from '../../src/lands/samehill/walk.js'

// The last hill and what else there is to find out, played with keys: the smoke, the loose square that runs
// round and round, the round window, the coat and the Ninth Hill. There are 120 steps to a second.
const [left, top] = [-12240, -316]
const size = 16
const colOf = (it) => (it.x - left) / size
const rowOf = (it) => (it.y - top) / size

/** She stands in a hill as in a save: with the middle of her in `col`, on the floor `row`. */
function hill(n, col, row, { found = [], kept = {}, ...more } = {}) {
  const place = { x: left + col * size + size / 2, y: top + row * size }
  const world = open('samehill', { ...place, found, ...more, kept: { hill: n, ...kept } })
  world.run('', 80)
  return world
}

/** The same game, saved and loaded: she stands where she likes, and everything else is as the save says. */
function again({ w }, col, row) {
  const { kept } = JSON.parse(JSON.stringify(w.memories()))
  return hill(kept.samehill.hill, col, row, { found: [...w.found], kept: kept.samehill })
}

/** She walks to a column and jumps when something stops her. `to` may be a function, for what does not wait. */
function go({ h, run }, to, { near = 0.4, ticks = 3000 } = {}) {
  const goal = () => (typeof to === 'function' ? to() : to)
  for (let n = 0; n < ticks; n += 6) {
    if (Math.abs(colOf(h) - goal()) < near) break
    const way = colOf(h) < goal() ? 'right' : 'left'
    const before = h.x
    run(way, 6)
    if (Math.abs(h.x - before) < 2) {
      run(way + '+jump', 50)
      n += 50
    }
  }
  run('', 20)
  run('', 120, () => h.ground)
  return Math.abs(colOf(h) - goal()) < near + 0.6
}

/** E on what is in reach, and what that was. */
function use({ h, w, run }) {
  const one = w.target(h)
  run('use', 2)
  run('', 20)
  return one ? `${one.it.name}: ${one.label}` : null
}
const seconds = (n) => Math.round(n * 120)

// ---- the way into the room under the hill and out of it

function goInside(world) {
  go(world, 125.4)
  world.run('right+down', 1200, () => colOf(world.h) > 132.4)
  world.run('', 30)
  assert.ok(go(world, 136.2), 'not at the stove: ' + colOf(world.h))
}
function goOutside(world) {
  go(world, 132.6)
  world.run('left+down', 1200, () => colOf(world.h) < 125.2)
  world.run('', 30)
}

// ---- the smoke

const pipe = 137.5
function ontoThePipe(world) {
  assert.ok(go(world, pipe - 1.4, { near: 0.2 }))
  world.run('right+jump', 14)
  world.run('jump', 40)
  world.run('', 40)
  assert.ok(Math.abs(colOf(world.h) - pipe) < 0.6 && rowOf(world.h) < 19.5, 'on the pipe')
}

test('Whoever sits on the pipe for three seconds opens the round door, and it stays open', () => {
  const world = hill(1, 135, 20)
  const { w, run, land } = world
  ontoThePipe(world)
  assert.equal(w.on(land, 'door'), false)
  run('down', seconds(2.4))
  assert.equal(w.on(land, 'door'), false, 'not at once')
  run('down', seconds(1.2))
  assert.ok(w.on(land, 'chimney') && w.on(land, 'door'))
  assert.ok(world.events.includes('mend'))
  run('', seconds(1))
  assert.equal(world.thing('round-door').open, 1)
  const later = again(world, 124, 25)
  assert.equal(later.thing('round-door').open, 1)
  goInside(later)
  goOutside(later)
})

test('Getting up too early lets the smoke out again, and beside the pipe nothing happens', () => {
  const world = hill(1, 135, 20)
  const { w, run, land } = world
  const it = world.thing('smoke')
  ontoThePipe(world)
  run('down', seconds(2))
  assert.ok(it.full > 1.2)
  run('left', 40)
  run('', seconds(2))
  assert.equal(it.full, 0)
  run('down', seconds(5))
  assert.equal(w.on(land, 'door'), false)
})

test('The snail on the pipe does it as well, and nothing happens to it', () => {
  const world = hill(4, 135, 20)
  const { w, h, run, land } = world
  const snail = world.thing('snail')
  hold(world, snail)
  ontoThePipe(world)
  run('down', 30)
  run('down+use', 2)
  run('', 10)
  assert.ok(snail.under === world.thing('smoke'), 'it stands on the pipe')
  run('left', 40)
  run('', seconds(4))
  assert.ok(w.on(land, 'door'))
  run('', seconds(2))
  assert.ok(Math.abs(snail.x - h.x) < 200 && snail.shut < 3)
})

test('On the hill that stands the other way round the pipe only coughs', () => {
  const world = hill(5, 141, 20)
  assert.ok(go(world, pipe + 6 + 1.4, { near: 0.2 }))
  world.run('left+jump', 14)
  world.run('jump', 40)
  world.run('', 40)
  assert.ok(rowOf(world.h) < 19.5)
  world.run('down', seconds(4))
  assert.equal(world.w.on(world.land, 'door'), false)
  assert.ok(world.h.y < top + 20 * size + 1)
})

/** Puts something on her head, wherever it has been. */
function hold({ w, run }, it) {
  w.gear.tools.carry.lift(it)
  run('', 4)
  assert.ok(w.carried === it)
}

// ---- round and round

const runner = ({ land }) => land.things.find((it) => it.art === 'samehill-1' && !it.kind.hole)
const home = ({ w }) => w.found.has('home:samehill-1')

test('Round and round: whoever runs after the square never has it', () => {
  const world = hill(1, 150, 20)
  const it = runner(world)
  world.run('left', 20)
  assert.ok(it.going !== null, 'it runs')
  let nearest = 99
  for (let n = 0; n < 5000; n++) {
    const stopped = world.h.ground && Math.abs(world.h.vx) < 20
    world.run('left' + (stopped || n % 60 < 25 ? '+jump' : ''), 1)
    if (n > 200 && it.mode !== 'faint') nearest = Math.min(nearest, Math.abs(it.x - world.h.x))
  }
  assert.ok(!home(world))
  assert.ok(it.mode === 'flee', it.mode)
})

test('Round and round: whoever turns about has it at her feet, and it closes the hole the fog came from', () => {
  const world = hill(1, 150, 20)
  const it = runner(world)
  world.run('left', 20)
  world.run('right', 6)
  assert.ok(
    world.run('', seconds(12), () => it.mode === 'faint'),
    `${it.mode} at ${colOf(it)}`,
  )
  assert.ok(
    world.run('', seconds(20), () => home(world)) || world.run('down', seconds(20), () => home(world)),
  )
  world.run('', seconds(4))
  assert.ok(Math.abs(world.land.state.sight - 12) < 0.01)
  assert.ok(home(again(world, 176, 28)))
})

test('Round and round: caught in the dip it follows her up to its hole', () => {
  const world = hill(1, 150, 20)
  const { run } = world
  const it = runner(world)
  run('left', 20)
  assert.ok(go(world, 112))
  run('right', 4)
  assert.ok(
    run('', seconds(20), () => it.mode === 'faint'),
    `${it.mode} at ${colOf(it)}, she at ${colOf(world.h)}`,
  )
  run('down', seconds(8), () => it.trusts)
  assert.ok(it.trusts, it.mode)
  assert.ok(go(world, 141))
  run('down', seconds(20), () => home(world))
  assert.ok(home(world), `${it.mode} at ${colOf(it)}`)
})

test('Round and round: behind her back it jumps over her, and does not know her any better', () => {
  const world = hill(1, 150, 20)
  const it = runner(world)
  world.run('left', 20)
  world.run('', seconds(10))
  assert.ok(!it.tame && it.mode === 'flee')
})

test('Round and round: it is not there in the hills five to seven, and is back in the last one', () => {
  const world = hill(4, 176, 28, { kept: { answered: true } })
  assert.ok(!runner(world).gone)
  assert.ok(go(world, 102))
  world.run('left', 90)
  assert.equal(world.land.kept.hill, 5)
  assert.ok(runner(world).gone)
  assert.ok(!hill(8, 150, 20).land.things.some((it) => it.gone))
})

// ---- the window

test('The outline stays a line without ink, and with ink it is a window that shows what the snail sees', () => {
  const dry = hill(1, 149, 28)
  assert.equal(use(dry), 'window: Touch')
  dry.run('', seconds(2))
  assert.equal(dry.w.on(dry.land, 'window'), false)

  const world = hill(1, 149, 28, { found: ['item:ink'] })
  assert.equal(use(world), 'window: Pour')
  world.run('', seconds(2))
  assert.ok(world.w.on(world.land, 'window'))
  assert.equal(use(world), 'pane: Look')
  world.run('', seconds(4))
  assert.equal(world.thing('pane').open, 1)
  // Somebody who looks is not asked to.
  assert.equal(world.w.target(world.h), null)
  world.run('left', 20)
  world.run('', 60)
  assert.equal(world.thing('pane').open, 0)
  const later = again(world, 149, 28)
  assert.equal(use(later), 'pane: Look')
})

// ---- the snail, small and large

test('Whoever runs past the snail frightens it and the hill, and whoever creeps up does not', () => {
  const world = hill(1, 163, 26)
  const snail = world.thing('snail')
  world.run('left', 60)
  assert.ok(world.land.state.fright > 0 && snail.shut > 0)
  const kind = hill(1, 162, 25)
  kind.run('left+down', 60)
  assert.equal(kind.land.state.fright, undefined)
})

test('Thrown, it makes everything hop, and takes her along; it creeps on when all is quiet', () => {
  const world = hill(1, 140, 20)
  const { h, w, run } = world
  const snail = world.thing('snail')
  const cup = world.thing('cup')
  hold(world, snail)
  run('left', 12)
  run('left+use', 2)
  let highest = 0
  let hopped = false
  run('', seconds(2), () => {
    highest = Math.max(highest, top + 20 * size - h.y)
    hopped ||= !cup.under
    return false
  })
  assert.ok(highest > 10, 'she hops ' + highest)
  assert.ok(hopped)
  assert.ok(w.carried !== snail)
  run('right', 200)
  const before = world.land.kept.snail
  run('', seconds(8))
  assert.ok(world.land.kept.snail !== before)
})

test('Warm by a fire it stretches, and the whole hill has a warm evening for good', () => {
  const world = hill(3, 215, 25)
  const { w, run, land } = world
  const snail = world.thing('snail')
  hold(world, snail)
  assert.ok(go(world, 216.4))
  run('down+use', 2)
  run('left', 30)
  run('', seconds(6))
  assert.ok(w.on(land, 'warm'), `${snail.basks} at ${colOf(snail)}`)
  assert.ok(snail.out > 0.5)
  assert.ok(again(world, 176, 28).w.on(land, 'warm'))
})

test('Left on the approach, under the hill or in the west, it is back on its road once she is gone', () => {
  for (const [col, row, away] of [
    [212, 24, 170],
    [60, 24, 100],
    [110, 38, 60],
  ]) {
    const world = hill(4, col, row)
    const snail = world.thing('snail')
    hold(world, snail)
    world.run('down', 30)
    world.run('down+use', 2)
    world.run('', 60)
    assert.ok(Math.abs(colOf(snail) - col) < 3)
    go(world, away)
    world.run('', seconds(14))
    const at = colOf(snail)
    assert.ok(at > 80 && at < 200 && rowOf(snail) < 29, `from ${col},${row}: ${at},${rowOf(snail)}`)
  }
})

// ---- the last hill

const right = ({ land }) => Object.keys(wanted).filter((name) => land.kept.right & wanted[name])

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

/** She carves the number, and somebody comes. Answers what became of it. */
function carve(world, watch = () => {}) {
  const guest = world.thing('newcomer')
  assert.ok(go(world, 177))
  assert.equal(use(world), 'milestone: Carve')
  watch(world)
  world.run('', seconds(90), () => guest.phase === 'away')
  return world.land.kept.hill
}

/** The last hill with everything put right but what is named. */
function nearly(missing = [], more = {}) {
  const bits = missing.reduce((sum, name) => sum & ~wanted[name], all)
  const world = hill(8, 160, 25, { ...more, kept: { right: bits, ...more.kept } })
  assert.deepEqual(right(world).sort(), right({ land: { kept: { right: bits } } }).sort())
  return world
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
    const world = hill(0, 177, 28, { found: ['on:samehill/kept'], kept: { right: all } })
    const { land, w } = world
    for (let k = 0; k < n; k++) assert.equal(use(world), 'milestone: Turn')
    assert.equal(land.kept.hill, 0, 'it comes when she lets go of the stone')
    assert.ok(go(world, 183))
    world.run('', 30)
    assert.deepEqual([land.kept.hill, land.kept.answered, land.kept.right], [n, false, 0])
    assert.ok(w.on(land, 'kept'))
  }
})
