import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import { stone } from '../../src/lands/kit/parts/loads/stone.js'
import { landPack } from '../../src/stream/rules.js'

// The puzzles 9 to 15 of the marsh, played with keys from the first look to the changed place.
const [left, top] = landPack('marsh').default.at
const X = (col) => left + col * 16 + 8
const Y = (row) => top + row * 16
const colOf = (it) => (it.x - left - 8) / 16
const rowOf = (it) => (it.y - top) / 16

/** She stands in a column on the floor of a row, and the land has settled. */
function stand(col, row, more) {
  const world = open('marsh', { x: X(col), y: Y(row), ...more })
  world.run('', 30)
  return world
}

/** She walks, or swims, until she is within a few pixels of a column. */
function goTo({ h, run }, col, { near = 5, keys = '', ticks = 1200 } = {}) {
  const x = X(col)
  for (let n = 0; n < ticks && Math.abs(h.x - x) > near; n += 2)
    run([h.x < x ? 'right' : 'left', keys].filter(Boolean).join('+'), 2)
  assert.ok(Math.abs(h.x - x) <= near, `she got to column ${colOf(h).toFixed(1)}, not to ${col}`)
}

/** Saves, begins anew where she stands and takes up what was saved. */
function reload({ w, h, land }, at = {}) {
  return open('marsh', {
    x: h.x,
    y: h.y,
    ...at,
    found: [...w.found],
    kept: JSON.parse(JSON.stringify(land.kept)),
  })
}

// ---- 9, the bell

/** Takes a stone from the floor of the belfry, walks to a column and drops through the boards to the bed. */
function downWithStone(world, col = 172.2) {
  const { h, w, run } = world
  goTo(world, 157, { near: 3 })
  run('use', 2)
  run('', 40)
  assert.equal(w.carried?.what, 'stone')
  goTo(world, col)
  // Through the boards, and through the landing under them.
  for (let n = 0; n < 3 && rowOf(h) < 31; n++) {
    run('down', 6)
    run('', 60)
  }
  run('', 1500, () => rowOf(h) >= 57)
  assert.equal(rowOf(h), 57, 'she stands on the bed')
}

/** Pushes the bell over the hole that breathes and waits until it has air. */
function fill(world) {
  const { run, thing } = world
  const it = thing('bell')
  run('left', 600, () => colOf(it) < 165.4)
  assert.ok(colOf(it) < 165.4, 'the bell is at ' + colOf(it))
  run('', 1500, () => it.air >= 2)
  assert.equal(it.air, 2)
}

/** Swims behind the floating bell, at its height, and pushes it west. */
function push(world, col) {
  const { h, run, thing } = world
  const it = thing('bell')
  for (let n = 0; n < 400 && colOf(it) > col && it.air >= 2; n++) {
    const up = h.y > it.y - 6 ? '+up' : h.y < it.y - 22 ? '+down' : ''
    run((h.x > it.x ? 'left' : 'right') + up, 6)
  }
  assert.ok(colOf(it) <= col, `the bell got to ${colOf(it).toFixed(1)}, ${rowOf(it).toFixed(1)}`)
}

/** Out of the water onto the landing beside the hatch, and up to the boards. */
function toBelfry(world) {
  const { h, run } = world
  goTo(world, 153.6, { near: 6, keys: 'up' })
  for (let n = 0; n < 8 && rowOf(h) > 28; n++) {
    run('jump', 50)
    run('', 40)
  }
  assert.equal(rowOf(h), 28, 'she stands on the belfry')
}

test('Puzzle 9: the bell goes up by its own air, hangs, and rings once it has its clapper', () => {
  const world = stand(155, 28)
  const { h, w, run, land, thing } = world
  const it = thing('bell')
  downWithStone(world)
  fill(world)
  run('down+use', 2)
  assert.equal(w.carried, null)
  push(world, 150.8)
  // Over the shelf it needs nobody any more: it comes up under the hatch and stays there.
  run('', 1800, () => rowOf(it) < 33)
  run('', 600)
  assert.ok(
    Math.abs(colOf(it) - 150) < 0.5 && rowOf(it) < 33,
    `the bell is at ${colOf(it)}, ${rowOf(it)}`,
  )
  toBelfry(world)
  goTo(world, 154, { near: 4 })
  run('use', 1500, () => it.hung)
  run('', 30)
  assert.ok(it.hung, 'the hook has brought it up')
  assert.equal(land.kept.bell, 2)
  assert.equal(w.on(land, 'bell'), false)
  // Without its clapper it only says what a boot says, also in the next game.
  goTo(world, 147, { near: 4 })
  run('use', 2)
  assert.equal(
    w.rings.some((one) => one.name === 'bell'),
    false,
  )
  const next = reload(world)
  next.run('', 30)
  assert.ok(next.thing('bell').hung)
  const clapper = next.w.add(next.land, {
    ...stone({ name: 'clapper' }),
    what: 'clapper',
    x: next.h.x,
    y: next.h.y,
  })
  next.w.gear.tools.carry.lift(clapper)
  next.run('', 20)
  next.run('use', 2)
  assert.ok(next.w.on(next.land, 'bell'))
  assert.equal(next.w.carried, null)
  next.run('', 60)
  next.run('use', 2)
  assert.ok(next.w.rings.some((one) => one.name === 'bell'))
  assert.ok(next.land.state.cleared)
  const last = reload(next)
  last.run('', 10)
  assert.ok(last.thing('bell').tongue)
})

// ---- 10, a seat on the wheel

const seatAtTop = ({ land, thing }) =>
  land.things.find((it) => /^wheel:/.test(it.name) && rowOf(it) < 30.6 && thing('wheel').rest > 1.5)

/** From the last step before the gap she hops onto the seat that waits there. */
function board(world) {
  const { h, run } = world
  goTo(world, 194, { near: 3 })
  run('', 2400, () => seatAtTop(world))
  assert.ok(seatAtTop(world), 'a seat waits at the top')
  run('right+jump', 30)
  run('right', 60, () => colOf(h) > 199.1)
  run('', 80, () => h.ground)
  run('use', 2)
  assert.ok(h.ride, 'she sits')
}

test('Puzzle 10: at night a seat carries her down to the fair, and the lever down there keeps it going', () => {
  const world = stand(194, 28)
  const { h, w, run, land, thing } = world
  w.sky.setHour(23)
  board(world)
  const from = w.time
  run('', 2600, () => rowOf(h) > 55.4)
  assert.ok(rowOf(h) > 55.4, 'she is at the bottom')
  assert.ok(w.time - from < 22, 'and it did not take long: ' + (w.time - from))
  run('jump', 1)
  assert.equal(h.ride, null)
  run('', 60)
  // Along the bed to the hole in the cabin's floor and up into its air.
  goTo(world, 216.5, { near: 3, keys: 'down' })
  run('up', 300, () => !h.swimming && h.ground)
  run('up+left+jump', 40)
  goTo(world, 215)
  run('', 30)
  assert.equal(rowOf(h), 54)
  run('use', 2)
  assert.equal(w.on(land, 'wheel'), true)
  // By day as well, and in the next night's save.
  const day = reload(world, { x: X(194), y: Y(28) })
  day.w.sky.setHour(12)
  board(day)
  day.run('', 2600, () => rowOf(day.h) > 55.4)
  assert.ok(rowOf(day.h) > 55.4)
  // All the way round and up again without getting out.
  day.run('', 2600, () => rowOf(day.h) < 30.6)
  day.run('left+jump', 40)
  day.run('left', 60)
  assert.equal(day.h.ride, null)
  assert.ok(colOf(day.h) < 199 && rowOf(day.h) <= 31.5)
  assert.ok(thing('wheel'))
})

test('Out of the ticket cabin again: she swims through the hole and away over the bed, whichever way she drops in', () => {
  for (const col of [216.1, 216.5, 216.9]) {
    const world = stand(215, 54, { found: ['on:marsh/wheel'] })
    const { h, run } = world
    goTo(world, col, { near: 1, ticks: 60 })
    run('down', 90)
    run('left+down', 300, () => colOf(h) < 211)
    assert.ok(colOf(h) < 211 && rowOf(h) > 55, `from ${col} she got to ${colOf(h)}, ${rowOf(h)}`)
  }
})

test('Puzzle 10, the wrong way: by day it only creaks, and whoever sits when it stops is not stuck', () => {
  const world = stand(194, 28)
  const { h, w, run, land, thing } = world
  w.sky.setHour(13)
  run('', 600)
  const it = seatAtTop(world) ?? land.things.find((one) => /^wheel:/.test(one.name) && rowOf(one) < 30.6)
  assert.ok(it, 'by day a seat waits at the top as well')
  run('right+jump', 30)
  run('right', 60, () => colOf(h) > 199.1)
  run('', 80, () => h.ground)
  run('use', 2)
  const before = rowOf(h)
  run('', 600)
  assert.ok(Math.abs(rowOf(h) - before) < 0.3, 'it only rocks')
  // The night begins while she sits there, and it is over before she has arrived.
  w.sky.setHour(22)
  run('', 500)
  assert.ok(rowOf(h) > 31)
  w.sky.setHour(12)
  run('', 900)
  const halted = rowOf(h)
  run('', 60)
  assert.equal(rowOf(h), halted, 'it stands')
  run('jump', 1)
  run('', 30)
  assert.equal(h.ride, null)
  run('up', 900, () => rowOf(h) < 31.6)
  assert.ok(rowOf(h) < 31.6, 'she swims up')
  assert.equal(thing('wheel').trip, null)
})

// ---- 11, the plank where nobody stands

/** Sits on the plank under the house until she stands in the room below. */
function sinkIn(world) {
  const { h, run } = world
  goTo(world, 97, { near: 3 })
  run('', 20)
  run('down', 340, () => !!h.ride)
  assert.ok(h.ride, 'the plank is not there for her')
  run('', 700, () => !h.ride)
  assert.equal(rowOf(h), 47)
}

test('Puzzle 11: she sinks through a plank, hangs her reflection up and climbs a stair of fog', () => {
  const world = stand(92, 28)
  const { h, w, run, land } = world
  sinkIn(world)
  goTo(world, 97, { near: 4 })
  run('use', 2)
  assert.equal(land.state.unmirrored, true)
  run('', 60)
  // On the lake in fog.
  w.sky.setWeather('fog', 400)
  const teleport = (col, row) => {
    Object.assign(h, { x: X(col), y: Y(row), vx: 0, vy: 0, ground: null, trail: [] })
    run('', 200)
  }
  teleport(179, 28)
  assert.equal(land.state.unmirrored, true)
  goTo(world, 181)
  /** Jumps to a tread and steers until she is over it. */
  const hop = (col, row) => {
    run((h.x < X(col) ? 'right' : 'left') + '+jump', 1)
    for (let n = 0; n < 60 && !(h.ground && h.vy >= 0 && n > 2); n++) {
      const way = Math.abs(h.x - X(col)) < 6 ? '' : h.x < X(col) ? 'right' : 'left'
      run(
        [way, 'jump']
          .filter(Boolean)
          .join('+')
          .replace(/jump$/, n < 14 ? 'jump' : ''),
        3,
      )
    }
    assert.equal(rowOf(h), row, `tread ${row}, she is at ${colOf(h).toFixed(1)}`)
  }
  for (const [col, row] of [
    [183, 25],
    [186, 22],
    [183, 19],
    [186, 16],
    [189, 13],
    [190, 10],
  ])
    hop(col, row)
  // The fog stays for as long as she does. Then she jumps, and is wet and well.
  run('', 6000)
  assert.equal(rowOf(h), 10)
  goTo(world, 197.5, { near: 8 })
  run('', 400)
  assert.ok(rowOf(h) > 27)
  // Whoever leaves the land has it back.
  Object.assign(h, { x: X(-5), y: Y(20), vx: 0, vy: 0 })
  run('', 3)
  assert.equal(land.state.unmirrored, false)
})

test('Puzzle 11, the wrong way: getting up in time, hanging up twice, a night at a fire, an empty save', () => {
  const world = stand(92, 28)
  const { h, run, w, land } = world
  goTo(world, 97, { near: 3 })
  run('', 20)
  run('down', 170)
  run('right', 30)
  assert.equal(h.ride, null, 'too short')
  assert.equal(rowOf(h), 28)
  sinkIn(world)
  goTo(world, 97, { near: 4 })
  run('use', 2)
  run('', 20)
  run('use', 2)
  assert.equal(land.state.unmirrored, false, 'she took it down again')
  run('', 20)
  run('use', 2)
  assert.equal(land.state.unmirrored, true)
  // Nothing of it is in a save.
  const later = reload(world)
  assert.ok(!later.land.state.unmirrored)
  // It has walked after her once she has slept.
  w.rest = { land: 'marsh', x: h.x, y: h.y }
  run('', 3)
  assert.equal(land.state.unmirrored, false)
  // Without it the plank works as well.
  run('use', 2)
  Object.assign(h, { x: X(92), y: Y(28), trail: [] })
  run('', 60)
  sinkIn(world)
})

// ---- 12, the song of seven

const lowTide = [2, 0, 4, 4, 0, 2, 0]
/** The three gentlemen sing as they are poked. */
function order({ run, land, w }, notes) {
  for (const note of notes) {
    const voice = land.things.find((it) => it.size && it.on !== undefined && it.note === note)
    voice.kind.use(voice, w, w.hero)
    run('', 60)
  }
}

/** With the lantern of the yard to the stove, while the water is away. */
function carryDown(world) {
  const { h, run, w } = world
  Object.assign(h, { x: X(244), y: Y(25), trail: [] })
  run('', 60)
  goTo(world, 246)
  run('use', 2)
  run('', 40)
  assert.match(w.carried?.name ?? '', /yard-lantern/)
  goTo(world, 234)
  // Through the boards, and then down the steps of the bed.
  for (let n = 0; n < 4 && rowOf(h) < 31; n++) {
    run('down', 6)
    run('', 60)
  }
  goTo(world, 216.5, { near: 4, ticks: 4000 })
}
function toStove(world) {
  const { h, run } = world
  for (let n = 0; n < 5 && rowOf(h) !== 54; n++) {
    run('jump', 40)
    run('right+jump', 14)
    run('', 40)
  }
  assert.equal(rowOf(h), 54, 'she stands in the cabin')
  goTo(world, 219)
}

test('Puzzle 12: the lake goes away, a flame gets to the stove, and the fair is lit for good', () => {
  const world = stand(320, 28)
  const { h, run, w, land, thing } = world
  // The stand means nothing to them before they have sung it once.
  run('use', 2)
  run('', 600)
  assert.ok(!w.on(land, 'low'))
  order(world, lowTide)
  run('', 200)
  assert.equal(w.on(land, 'low'), true)
  const from = w.time
  assert.equal(thing('small').kind.prompt(thing('small'), w), null, 'nobody sings now')
  run('', 800)
  assert.equal(land.state.tide, 1)
  assert.equal(w.levelAt(X(200), Y(50)), null)
  carryDown(world)
  assert.ok(w.time - from < 60, 'there is time: ' + (w.time - from))
  toStove(world)
  run('use', 2)
  run('', 10)
  assert.equal(w.on(land, 'fair'), true)
  // The water comes back, and she and the fire in the cabin have air.
  run('', 120 * 180)
  assert.ok(!w.on(land, 'low'))
  assert.equal(land.state.tide, 0)
  assert.equal(rowOf(h), 54)
  assert.equal(w.on(land, 'fair'), true)
  assert.equal(thing('stove').lit, true)
  // And she gets out into the lake again.
  goTo(world, 216.5, { near: 2 })
  run('down', 90)
  run('left+down', 400, () => colOf(h) < 211)
  assert.ok(colOf(h) < 211 && rowOf(h) > 55, `she is at ${colOf(h)}, ${rowOf(h)}`)
  const later = reload(world, { x: X(320), y: Y(28) })
  later.run('', 60)
  assert.equal(later.w.on(later.land, 'fair'), true)
  assert.equal(later.thing('stove').lit, true)
})

test('Puzzle 12, the wrong way: wrong notes, a flame that drowns, and the frogs sing it again', () => {
  const world = stand(320, 28)
  const { h, run, w, land, thing } = world
  const listeners = thing('listeners')
  const heads = () => listeners.up.filter((up) => up > 0.5).length
  order(world, lowTide.slice(0, 2))
  assert.equal(heads(), 0)
  order(world, [4])
  assert.equal(heads(), 1)
  order(world, [4])
  assert.equal(heads(), 2)
  order(world, [4])
  assert.equal(heads(), 0, 'all of them duck')
  run('', 900)
  assert.ok(!w.on(land, 'low'))
  order(world, lowTide)
  run('', 200)
  assert.equal(w.on(land, 'low'), true)
  run('', 700)
  // She stays too long at the bottom.
  carryDown(world)
  goTo(world, 206)
  w.set(land, 'low', false)
  run('', 120 * 15)
  assert.equal(land.state.tide, 0)
  assert.ok(rowOf(h) < 33, 'the water has carried her up softly: ' + rowOf(h))
  // With her head over it the flame is dry. Down there it would not be.
  run('down', 90)
  assert.equal(thing('yard-lantern').lit, false)
  // She lets go of it in the lake, and it is back in the yard, lit, by the time she comes there.
  run('use', 2)
  Object.assign(h, { x: X(320), y: Y(28), vx: 0, vy: 0, trail: [] })
  run('', 1200)
  const lantern = thing('yard-lantern')
  assert.equal(Math.round(colOf(lantern)), 246)
  assert.equal(lantern.lit, true)
  // Once they have sung it, a knock on the stand is enough.
  goTo(world, 320)
  run('use', 2)
  run('', 900)
  assert.equal(w.on(land, 'low'), true)
})

test('While the lake is away the bell and the wheel come to no harm', () => {
  const world = stand(194, 28)
  const { run, w, land, thing } = world
  w.sky.setHour(23)
  run('', 900)
  const it = thing('bell')
  it.air = 4
  run('', 240)
  w.set(land, 'low', true)
  run('', 1400)
  assert.ok(rowOf(it) > 46 && rowOf(it) <= 58, 'the bell stands on the bed: ' + rowOf(it))
  const { part } = thing('wheel')
  assert.equal(part % 1, 0, 'the wheel waits')
  w.set(land, 'low', false)
  run('', 2400)
  assert.notEqual(thing('wheel').part, part)
})

// ---- 13, the horse that went for a walk

/** Winds the carousel and sits on whichever horse comes past in front of her. */
function saddle(world, col = 72) {
  const { h, run, land } = world
  goTo(world, 70, { near: 4 })
  run('use', 2)
  // Three turns; a little more if it was just about to run down.
  run('', 260)
  assert.ok(world.w.on(land, 'carousel'), 'it is wound')
  goTo(world, col)
  for (let n = 0; n < 200 && !h.ride; n++) {
    const near = world.w.target(h)?.it
    if (near && /^horse:/.test(near.name)) run('use', 2)
    else run('', 6)
  }
  assert.ok(h.ride, 'she sits on a horse')
}

test('Puzzle 13: the third time round the horse leaves the deck and carries her up the Needle', () => {
  const world = stand(69, 27, { found: ['item:key'] })
  const { h, w, run, land, thing } = world
  const deck = thing('carousel')
  assert.equal(thing('horse:0').kind.prompt(thing('horse:0'), w), null, 'a bare pole is no horse')
  saddle(world)
  const from = w.time
  run('', 2400, () => deck.out)
  assert.ok(deck.out, 'it has left the deck')
  assert.ok(w.time - from > 5 && w.time - from < 16, 'after ' + (w.time - from))
  run('', 2400, () => deck.out.phase === 'top')
  assert.equal(deck.out.phase, 'top')
  assert.ok(w.time - from < 26)
  assert.ok(w.on(land, 'horse'))
  run('', 60)
  run('right', 20)
  run('', 60)
  assert.equal(h.ride, null)
  assert.ok(rowOf(h) >= 13.9 && rowOf(h) <= 15.1, 'she stands on top: ' + rowOf(h))
  // It waits for a while, and then goes home without her.
  run('', 120 * 41)
  assert.notEqual(deck.out?.phase, 'top')
  run('', 120 * 14)
  assert.equal(deck.out, null, 'and is back on its pole')
  // Down from here is a jump into the lake.
  run('left', 300, () => rowOf(h) >= 28)
  assert.ok(rowOf(h) >= 28)
  const later = reload(world, { x: X(69), y: Y(27) })
  later.run('', 10)
  assert.equal(later.thing('carousel').seven, true)
})

test('Puzzle 13, the wrong way: no key, off too early, off on the lake, and back with it', () => {
  const none = stand(70, 27)
  none.run('use', 2)
  none.run('', 200)
  assert.ok(!none.w.on(none.land, 'carousel'))
  const world = stand(69, 27, { found: ['item:key'] })
  const { h, w, run, land, thing } = world
  const deck = thing('carousel')
  saddle(world)
  run('', 500)
  run('jump', 2)
  run('', 120)
  assert.equal(h.ride, null)
  assert.equal(rowOf(h), 27)
  assert.equal(deck.out, null, 'nothing has happened')
  // Off in the middle of the water: she swims, and the horse goes home, though the works have run down.
  saddle(world)
  run('', 2400, () => deck.out && colOf(deck.out) > 100)
  run('jump', 2)
  run('', 200)
  assert.equal(h.ride, null)
  w.set(land, 'carousel', false)
  run('', 120 * 30)
  assert.equal(deck.out, null)
  // Once more, and this time she rides it home as well.
  Object.assign(h, { x: X(69), y: Y(27), vx: 0, vy: 0, trail: [] })
  run('', 60)
  saddle(world)
  run('', 4000, () => deck.out?.phase === 'top')
  run('', 30)
  run('right', 10)
  run('', 30)
  goTo(world, 176.3, { near: 8 })
  run('use', 2)
  assert.ok(h.ride)
  run('', 120 * 30, () => !deck.out)
  assert.equal(deck.out, null)
  run('jump', 2)
  run('', 120)
  assert.equal(rowOf(h), 27)
})

// ---- 14, too short a hop

/** Up over the three heads and onto the roof. */
function climbReeds(world) {
  const { h, run } = world
  goTo(world, 80.4, { near: 3 })
  run('jump', 50)
  run('', 40)
  assert.equal(Math.round(rowOf(h)), 25, 'the first head bears her')
  run('right+jump', 40)
  run('', 50)
  assert.equal(Math.round(rowOf(h)), 22)
  run('left+jump', 40)
  run('', 50)
  assert.equal(Math.round(rowOf(h)), 19)
}

test('Puzzle 14: with bees about, three reeds open by day and lead onto the roof', () => {
  const world = stand(82, 28, { found: ['on:canopy/bees'] })
  const { h, run, w, thing } = world
  w.sky.setHour(12)
  run('', 400)
  climbReeds(world)
  assert.ok(w.kept(thing('reed-head-3')))
  for (let n = 0; n < 5 && Math.round(rowOf(h)) > 15; n++) {
    run('left+jump', 30)
    run('', 40)
  }
  run('', 60)
  assert.equal(Math.round(rowOf(h)), 15, 'she stands on the roof')
  goTo(world, 70)
  // In the evening they shut under her, and that is a fall into the pond or onto the boards.
  goTo(world, 77.5, { near: 8 })
  run('right', 14)
  run('', 100)
  w.sky.setHour(19)
  run('', 600)
  assert.ok(!w.boxesOf(thing('reed-head-3')).length)
  run('right', 200, () => rowOf(h) > 27)
  assert.ok(rowOf(h) > 27)
})

test('Puzzle 14, the wrong way: without bees, or at night, they are buds', () => {
  for (const [found, hour] of [
    [[], 12],
    [['on:canopy/bees'], 23],
  ]) {
    const { h, run, w } = stand(80.4, 28, { found })
    w.sky.setHour(hour)
    run('', 400)
    run('jump', 50)
    run('', 60)
    assert.ok(rowOf(h) > 27.5)
  }
})

// ---- 15, a high seat, and the old page around it

test('Puzzle 15: on the old page the wheel carries whoever keeps looking, and an umbrella does the rest', () => {
  const world = stand(195, 28, { gear: ['handheld', 'umbrella'] })
  const { h, w, run } = world
  w.sky.setHour(12)
  // Over the gap in the boards lies a meadow, as long as she looks. The lowest seat stands level with it.
  run('use', 60)
  assert.ok(h.old)
  for (let n = 0; n < 200 && Math.abs(h.x - X(199.5)) > 4; n++) run('use+right', 4)
  assert.ok(Math.abs(rowOf(h) - 28) < 0.5, 'she has not fallen: ' + rowOf(h))
  const from = w.time
  run('use', 120 * 60, () => rowOf(h) < 3)
  assert.ok(rowOf(h) < 3, 'it has taken her up: ' + rowOf(h))
  assert.ok(w.time - from < 40, 'in ' + (w.time - from))
  // She lets go, and there is no wheel. The umbrella carries her to the Needle.
  run('left', 10)
  run('jump+left', 1200, () => colOf(h) < 178.5)
  assert.ok(rowOf(h) < 13, 'there is height to spare: ' + rowOf(h))
  run('', 600, () => h.ground)
  assert.ok(colOf(h) < 181 && colOf(h) > 172 && rowOf(h) < 17, `she got to ${colOf(h)}, ${rowOf(h)}`)
})

test('Puzzle 15, the wrong way: letting go too early, or without an umbrella, is a bath', () => {
  const world = stand(195, 28, { gear: ['handheld'] })
  const { h, w, run } = world
  run('use', 60)
  for (let n = 0; n < 200 && Math.abs(h.x - X(199.5)) > 4; n++) run('use+right', 4)
  run('use', 120 * 60, () => rowOf(h) < 12)
  assert.ok(rowOf(h) < 12)
  // Halfway up at the side of the wheel there are boards below.
  run('', 400)
  assert.equal(rowOf(h), 28)
  goTo(world, colOf(h) < 200 ? 195 : 204)
  run('use', 60)
  for (let n = 0; n < 200 && Math.abs(h.x - X(199.5)) > 4; n++)
    run(h.x < X(199.5) ? 'use+right' : 'use+left', 4)
  // Wait for the highest point, now with enough clearance to stay on board.
  const topSeat=()=>h.ground?.hub?.rest>3 && rowOf(h)<3
  assert.ok(run('use',120*60,topSeat))
  assert.equal(rowOf(h),2.75)
  run('', 500)
  assert.ok(rowOf(h) > 29, 'she lies in the lake: ' + rowOf(h))
  assert.ok(!h.old)
  // Under water there is only earth on the old page, and nothing holds her there.
  run('down', 200)
  run('use', 120)
  assert.ok(!h.old)
  run('', 30)
  run('up', 600, () => rowOf(h) < 31.6)
  assert.ok(rowOf(h) < 31.6)
  assert.ok(w)
})
