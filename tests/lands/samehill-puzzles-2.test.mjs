import assert from 'node:assert/strict'
import test from 'node:test'
import {
  left,
  top,
  size,
  colOf,
  rowOf,
  hill,
  again,
  go,
  use,
  seconds,
  goInside,
  goOutside,
  hold,
} from '../helpers/samehill.mjs'

// What else there is to find out on Same Hill: the smoke, the loose square that runs round and round, the round
// window and the snail.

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

// The first room of the marsh, as far as it matters here: ground to lay something down on.
const marsh = {
  id: 'marsh',
  at: [-8400, -316],
  rooms: [
    {
      at: [0, 1],
      name: 'West End',
      map: Array.from({ length: 20 }, (_, row) => (row < 8 ? ':' : '#').repeat(40)).join('\n'),
    },
  ],
}

test('Carried over into the marsh the cup, the coat and the snail do no harm, and come home by themselves', () => {
  for (const n of [3, 7, 8])
    for (const name of n === 7 ? ['cup', 'coat'] : ['cup', 'coat', 'snail']) {
      const world = hill(n, 236, 28)
      const { w, h, run, land } = world
      w.raise(marsh)
      const it = world.thing(name)
      hold(world, it)
      h.x += 16 * size
      run('', 60)
      run('down', 30)
      run('down+use', 2)
      run('', 60)
      assert.equal(it.land.id, 'marsh', name)
      // She does not wait for it.
      h.x = left + 200 * size
      h.y = top + 22 * size
      run('', seconds(20))
      assert.ok(it.land === land && colOf(it) < 180, `${name} in ${n} at ${colOf(it)}`)
    }
})
