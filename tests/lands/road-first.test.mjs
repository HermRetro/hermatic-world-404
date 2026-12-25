import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import { fallen, offer } from '../../src/lands/index.js'
import { action, nearbyAccess } from '../../src/game/index.js'
import { floorAt } from '../../src/trails/atlas.js'
import { places } from '../../src/lands/road/blocks/places.js'

/** The road at a place of the first minutes, with the gold stone in `it`. */
function road(x, more = {}) {
  const game = open('road', { x, y: floorAt(x) - 6, ...more })
  const it = game.land.things.find((one) => one.art === 'gold')
  game.run('', 10)
  return { ...game, it }
}

test('The gold stone lies in the grass and rolls four squares on when she comes near', () => {
  const { h, it, run } = road(78)
  assert.equal(it.x, 140)
  run('', 600)
  assert.equal(it.x, 140, 'It waits')
  const from = it.x
  assert.ok(run('right', 200, () => it.x !== from))
  assert.ok(it.x - h.x > 40)
  run('', 60)
  assert.equal((it.x - from) / 16, 4)
})

test('The opening paints the stone the way the grass will show it', () => {
  const { g, it } = road(78)
  const painted = []
  it.kind = { ...it.kind, paint: () => painted.push('paint'), atop: () => painted.push('atop') }
  const one = fallen(g)
  assert.equal(one.x, it.x)
  one.paint({}, 0)
  assert.deepEqual(painted, ['atop'])
  one.without(() => assert.ok(!g.wild.awake.includes(it)))
  assert.ok(g.wild.awake.includes(it))
})

test('Behind her back it creeps up, and stops short of her', () => {
  const { h, it, run } = road(78)
  it.met = true
  run('left', 4)
  run('', 1200)
  assert.ok(it.x < 140 && it.x - h.x > 24, 'It came to ' + (it.x - h.x))
  // It has no body for whoever turns round and goes on.
  const from = h.x
  run('right', 60)
  assert.ok(h.x - from > 80)
})

test('It runs before her to the rockfall, slips through, and waits behind it', () => {
  const { h, it, run } = road(78)
  run('right', 1500)
  assert.ok(h.x < places.rocks.left && h.x > places.rocks.left - 20, 'She stands at ' + h.x)
  assert.ok(it.x > places.rocks.right, 'It lies at ' + it.x)
  assert.ok(Math.abs(it.y - floorAt(it.x)) < 4)
})

test('Under the wheel at the rockfall E goes down, and the notice about the boat stays beside it', () => {
  const { h, g, run } = road(1347)
  assert.equal(offer(g, {}).label, 'Down')
  // Down and Up keep to the old mouths.
  assert.equal(offer(g, { drop: true }), null)
  run('left', 14)
  run('', 10)
  assert.ok(h.x < 1335 && h.x > 1305)
  assert.equal(offer(g, {}), null)
})

for (const reduced of [false, true])
  test('The gold stone tugs the thread and the bucket answers at the rocks, reduced ' + reduced, () => {
    const { h, g, run, thing } = road(78)
    g.world.reduced = reduced
    const end = thing('chain').mouth
    const cord = thing('rocks-thread')
    assert.ok(
      run('right', 1200, () => cord.tug > 0),
      'the stone caught the cord',
    )
    assert.ok(!end.rung)
    run('right', 180)
    assert.ok(end.rung > 0)
    const once = end.rung
    run('right', 180)
    assert.equal(end.rung, once)
    assert.equal(h.x, places.rocks.left - 8)
    assert.equal(offer(g, {}).label, 'Down')
    run('use', 2)
    assert.ok(h.ride)
    run('', 1000, () => !h.ride)
    assert.equal(g.trail, 'Sunken Wharf')
  })

test('Whoever runs to the end of the high walk can take the lift from there', () => {
  const [x, y] = [3058, floorAt(3058, 'Bell Tower')]
  const { h, g, run } = road(78)
  Object.assign(h, { x, y, lastFloor: y, ground: null })
  g.trail = 'Bell Tower'
  run('', 30)
  assert.ok(h.y === Math.round(y) || Math.abs(h.y - y) < 1)
  assert.equal(nearbyAccess(h)?.kind, 'lift')
})

test('Where the thorns stop her on the way back east, E unties the goat', () => {
  const { h, g, run } = road(-1400)
  run('right', 400)
  run('', 10)
  const at = h.x
  run('right', 60)
  assert.ok(Math.abs(h.x - at) < 4)
  assert.equal(offer(g, {}).label, 'Untie')
})

test('She can be as fast as she likes and never has it in her way', () => {
  for (const [from, way] of [
    [78, 'right'],
    [420, 'left'],
  ]) {
    const { h, run } = road(from)
    let slow = 0
    run(way, 240, () => {
      if (h.x > from + 20 && Math.abs(h.vx) < 150) slow++
      return false
    })
    assert.equal(slow, 0, way)
  }
})

test('Behind the toll gate it waits, and comes to the fire she sits down at', () => {
  const { h, it, run } = road(2300)
  Object.assign(it, { x: 2350, y: Math.round(floorAt(2350)), met: true })
  run('right', 200)
  assert.ok(it.x > places.toll.right + 40 && it.x < places.toll.right + 200, 'It lies at ' + it.x)
  const later = road(2708)
  Object.assign(later.it, { x: 2240, y: Math.round(floorAt(2240)), met: true })
  // Standing still is enough: after three seconds she sits down by herself.
  later.run('', 420)
  assert.ok(later.h.sit > 0, 'She sits')
  assert.ok(later.run('', 3600, () => later.it.trusts))
  later.run('', 60)
  assert.ok(Math.abs(later.it.x - later.h.x) < 26)
  // And off it goes when she has got up.
  later.run('left', 10)
  later.run('', 240)
  assert.ok(Math.abs(later.it.x - later.h.x) > 40 && !later.it.trusts)
  assert.ok(h.x < places.toll.left)
})

test('Lifted it is too heavy after eight steps, and only at the end of everything it goes home', () => {
  const { h, it, run, w } = road(2708)
  Object.assign(it, { x: 2760, y: Math.round(floorAt(2760)), met: true })
  run('', 3600, () => it.trusts)
  run('', 60)
  // Sitting she cannot lift anything. For a moment after she has got up it still lies there. The fire answers E
  // as well, until she turns to the stone.
  run('left', 6)
  assert.ok(w.target(h).it !== it)
  run('right', 6)
  assert.ok(w.target(h).it === it)
  run('use', 2)
  assert.ok(w.carried === it)
  assert.ok(w.found.has('square:gold') && !w.found.has('home:gold'))
  run('right', 700, () => w.carried !== it)
  assert.ok(w.carried !== it && h.x < 2708 + 8 * 60)
})

test('The planks of the bridge have eight notes, and jumping on them is answered by fish', () => {
  const { h, w, run, thing } = road(150)
  const heard = []
  const call = w.call
  w.call = (name, x, y, by, range, more) => {
    if (name === 'plank') heard.push(more.note)
    return call(name, x, y, by, range, more)
  }
  run('right', 110)
  assert.deepEqual(heard, [0, 1, 2, 3, 4, 5, 6, 7])
  run('left', 40)
  run('', 10)
  assert.ok(h.x > 250 && h.x < 330)
  const bridge = thing('bridge')
  for (const many of [1, 2, 1]) {
    run('jump', 30)
    assert.equal(bridge.fish.length, many)
    run('', 170)
    assert.equal(bridge.fish.length, 0)
  }
})

test('The kingfisher takes the gold stone for a post, and is carried off on it', () => {
  const { h, w, g, it, run } = road(78)
  const bird = g.world.animals.flat().find((one) => one.kind === 'bird' && one.home === 168)
  run('right', 36)
  run('', 200)
  assert.ok(
    Math.hypot(bird.x - it.x, bird.y - (it.y - 16)) < 3 && bird.mode === 'perch',
    bird.x + ' ' + it.x,
  )
  const from = bird.x
  run('right', 60)
  assert.ok(bird.x - from > 40)
  run('right', 600)
  run('', 200)
  assert.equal(Math.round(bird.x), 168)
  assert.ok(h.x > 600 && !w.carried)
})

test('Whichever way she chases the piece of the cabin wall, it finds the hole it was cut from', () => {
  for (const from of [-372, -200]) {
    const { h, w, run, thing } = road(from)
    const board = thing('road-1')
    const home = () => w.found.has('home:road-1')
    if (from < -300) assert.ok(run('right', 400, home), 'from the west')
    else {
      assert.ok(run('left', 400, () => board.x > h.x + 30))
      assert.ok(run('right', 500, home), 'from the east')
    }
    run('', 60)
    assert.ok(w.meets(thing('cat')))
  }
})

test('At a fire she sits down by herself, and gets up with the first step', () => {
  const { h, run, w } = road(752)
  run('', 340)
  assert.equal(h.sit, 0)
  run('', 60)
  assert.ok(h.sit > 0)
  run('', 500)
  assert.ok(w.quiet === 1 && w.rings.length > 0)
  const { x } = h
  run('right', 20)
  assert.ok(!h.sit && h.x > x + 10)
  // Away from any fire nothing of the kind happens.
  const far = road(300)
  far.run('', 700)
  assert.equal(far.h.sit, 0)
})

test('Walking east leaves a gap between each boatyard job, the ferry and the buckets', () => {
  const { g, run, h } = road(970)
  const offers = []
  run('right', 360, () => {
    const label = action(g)
    if (label !== offers.at(-1)) offers.push(label)
    return h.x > 1380
  })
  assert.deepEqual(offers, [
    null,
    'Cut reeds',
    null,
    'Inspect',
    null,
    'Down',
    null,
    'Inspect',
    null,
    'Voyage',
    null,
    'Down',
  ])
})
