import assert from 'node:assert/strict'
import test from 'node:test'
import {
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
  nearly,
} from '../helpers/samehill.mjs'

// The two that nobody mentions: the coat, and the Ninth Hill.

// ---- the coat

/** She takes it from its peg and through the crawl, and lays it over the bench. */
function coatOnTheBench(world) {
  goInside(world)
  assert.ok(go(world, 140.2))
  assert.equal(use(world), 'coat: Lift')
  goOutside(world)
  assert.ok(world.w.carried === world.thing('coat'), 'it does not come through the crawl')
  assert.ok(go(world, 141.4))
  assert.equal(use(world), 'bench: Put down')
}
/** She carves the number, runs back and sits down in it. */
function sitDownInIt(world) {
  assert.ok(go(world, 177))
  assert.equal(use(world), 'milestone: Carve')
  assert.ok(go(world, 141.4))
  assert.equal(use(world), 'bench: Sit')
  assert.equal(world.h.wears, 'coat')
}
const comes = (world, phase, time = 40) =>
  world.run('', seconds(time), () => world.thing('newcomer').phase === phase)

test('The coat: she sits there in it, makes room for whoever comes, and pours', () => {
  const world = nearly()
  const { w, run, land, thing } = world
  coatOnTheBench(world)
  sitDownInIt(world)
  const guest = thing('newcomer')
  assert.ok(comes(world, 'stops'))
  assert.ok(comes(world, 'grass', 4))
  run('', seconds(6))
  assert.equal(guest.phase, 'grass', 'she waits until there is room')
  run('left', 20)
  assert.ok(comes(world, 'sits', 2))
  run('', seconds(8))
  assert.equal(guest.phase, 'sits', 'and for her tea')
  assert.equal(w.on(land, 'coat'), false)
  assert.ok(Math.abs(guest.x - world.h.x) > 20)
  run('use', 2)
  run('', seconds(6))
  assert.ok(w.on(land, 'coat'))
  run('jump', 20)
  assert.ok(!world.h.wears)
  world.run('', seconds(60), () => guest.phase === 'away')
  assert.ok(w.on(land, 'kept'))
  const later = again(world, 150, 21)
  assert.ok(later.w.on(later.land, 'coat'))
})

test('The coat: whoever takes it off, never moves or never pours is only somebody on a bench', () => {
  for (const [what, keys] of [
    ['takes it off', [['stops'], ['jump', 12]]],
    ['takes it off when she sits in the grass', [['grass'], ['up', 12]]],
    ['takes it off when she has climbed up', [['grass'], ['right', 12], ['sits'], ['jump', 12]]],
    ['does not pour', [['grass'], ['right', 12], ['sits']]],
  ]) {
    const world = nearly()
    coatOnTheBench(world)
    sitDownInIt(world)
    for (const [key, ticks] of keys)
      if (ticks) world.run(key, ticks)
      else assert.ok(comes(world, key), `${what}: ${key}`)
    const guest = world.thing('newcomer')
    assert.ok(
      world.run('', seconds(110), () => guest.phase === 'away'),
      `${what}: ${guest.phase}`,
    )
    assert.ok(world.w.on(world.land, 'kept'), what)
    assert.equal(world.w.on(world.land, 'coat'), false, what)
  }
})

test('The coat: it is only a coat anywhere else, and from beyond the ring it comes back to its peg', () => {
  const world = hill(3, 124, 25, { found: ['on:samehill/door'] })
  const coat = world.thing('coat')
  goInside(world)
  go(world, 140.2)
  use(world)
  goOutside(world)
  layIt(world)
  assert.ok(!world.w.carried && Math.abs(colOf(coat) - 125) < 1)
  // On the hill it stays where she has put it, however often she goes round.
  assert.ok(go(world, 178))
  world.run('', seconds(20))
  assert.ok(Math.abs(colOf(coat) - 125) < 1)
  // Out by the marsh it is lost, and hangs under the hill again.
  const out = hill(3, 234, 28, { found: ['on:samehill/door'] })
  const lost = out.thing('coat')
  hold(out, lost)
  layIt(out)
  assert.ok(go(out, 150))
  out.run('', seconds(16))
  assert.ok(Math.abs(colOf(lost) - 140.5) < 0.2 && rowOf(lost) > 26, `${colOf(lost)} ${rowOf(lost)}`)
})

test('The coat: over the bench of any other hill she sits in it, and nobody comes', () => {
  const world = hill(3, 124, 25, { found: ['on:samehill/door'] })
  coatOnTheBench(world)
  assert.equal(use(world), 'bench: Sit')
  assert.equal(world.h.wears, 'coat')
  world.run('right', 20)
  world.run('use', 2)
  world.run('', seconds(5))
  assert.equal(world.thing('newcomer').phase, 'away')
  world.run('up', 12)
  world.run('', 60)
  assert.ok(!world.h.wears && !world.h.ride)
})

// ---- the Ninth Hill

/** Up the five boughs from the crest. */
function intoTheCrown(world, last = 5) {
  const { h, run } = world
  assert.ok(go(world, 136))
  for (const [row, from, to] of [
    [17, 134.6, 132],
    [14, 132.6, 135],
    [11, 134.6, 132],
    [8, 131.6, 134],
    [5, 134.4, 134.4],
  ]) {
    if (row < last) break
    assert.ok(go(world, from, { near: 0.15, ticks: 400 }), `under ${row}: ${colOf(h)} ${rowOf(h)}`)
    const way = to < from ? 'left' : to > from ? 'right' : ''
    run(way ? way + '+jump' : 'jump', 60, () => Math.abs(colOf(h) - to) < 0.5)
    run('jump', 30)
    run('', 60)
    assert.ok(Math.abs(rowOf(h) - row) < 0.2, `on ${row}: ${colOf(h)} ${rowOf(h)}`)
  }
}
function takeTheSnail(world) {
  const snail = world.thing('snail')
  assert.ok(go(world, () => colOf(snail)))
  for (let n = 0; n < 4 && world.w.carried !== snail; n++) use(world)
  assert.ok(world.w.carried === snail)
}
const layIt = ({ run }) => {
  run('down', 30)
  run('down+use', 2)
  run('', 40)
}

for (const row of [8, 5])
  test(`The Ninth Hill: the snail in the crown, on row ${row}, and she still beside it`, () => {
    const world = hill(3, 124, 25)
    const { w, run, land } = world
    takeTheSnail(world)
    intoTheCrown(world, row)
    layIt(world)
    assert.equal(w.on(land, 'clear'), false)
    run('down', seconds(2))
    assert.equal(w.on(land, 'clear'), false, 'it takes its time')
    run('down', seconds(9))
    assert.ok(w.on(land, 'clear'))
    assert.ok(land.state.clear > 0.95)
    // In the dips the fog stays, and she who has gone leaves it closed behind her.
    assert.ok(go(world, 171.6))
    run('', 30)
    assert.ok(land.state.clear < 0.6 && land.state.clear > 0)
    assert.ok(go(world, 177))
    run('', 30)
    assert.equal(land.state.clear, 0)
  })

test('The Ninth Hill: under the fog, or when she does not keep still, the snail looks and the fog stays', () => {
  const world = hill(3, 124, 25)
  const { w, run, land } = world
  takeTheSnail(world)
  intoTheCrown(world, 14)
  layIt(world)
  run('down', seconds(10))
  assert.equal(land.state.clear, 0)
  takeTheSnail(world)
  const higher = hill(3, 124, 25)
  takeTheSnail(higher)
  intoTheCrown(higher, 8)
  layIt(higher)
  for (let n = 0; n < 10; n++) {
    higher.run('down', 90)
    higher.run(n % 2 ? 'left' : 'right', 8)
  }
  assert.equal(higher.w.on(higher.land, 'clear'), false)
  assert.equal(w.on(land, 'clear'), false)
})

test('The Ninth Hill: who knows it only has to come up, and on the bench she is taken along', () => {
  const world = hill(4, 140, 19, { found: ['on:samehill/clear'], kept: { answered: true } })
  const { run, land } = world
  const snail = world.thing('snail')
  takeTheSnail(world)
  intoTheCrown(world, 8)
  layIt(world)
  assert.ok(rowOf(snail) < 10)
  run('', seconds(8))
  assert.ok(land.state.clear > 0.9)
  assert.ok(go(world, 141.2))
  run('', 60)
  assert.equal(use(world), 'bench: Sit')
  const before = land.state.walked
  run('', seconds(12))
  assert.ok(land.state.walked - before > 100)
  run('right', 20)
  run('', seconds(5))
  assert.equal(land.state.stride, 0)
  const later = again(world, 130, 22)
  assert.ok(later.w.on(later.land, 'clear') && later.land.state.clear === 0)
})

test('The Ninth Hill with reduced motion: the fog goes in four steps, and the bench stays where it is', () => {
  const world = hill(3, 124, 25)
  const { w, run, land } = world
  world.g.world.reduced = true
  takeTheSnail(world)
  intoTheCrown(world, 8)
  layIt(world)
  const steps = new Set()
  for (let n = 0; n < 90; n++) {
    run('down', 12)
    steps.add(land.state.clear)
  }
  assert.ok(w.on(land, 'clear'))
  assert.deepEqual([...steps], [0, 0.25, 0.5, 0.75, 1])
})
