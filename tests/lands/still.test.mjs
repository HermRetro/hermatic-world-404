import assert from 'node:assert/strict'
import test from 'node:test'
import { playtest } from '../helpers/playtest.mjs'
import { open } from '../helpers/land.mjs'
import { prompts } from '../../src/lands/words.js'
import def from '../../src/lands/still/index.js'
import { advance } from '../../src/lands/still/parts/fall.js'
import { over } from '../../src/lands/kit/world/outlines.js'
import { check } from '../../tools/lands/check.mjs'
import { explore } from '../../tools/lands/explore.mjs'

// Columns and rows of the land, as in its plan. A row here is that of a floor.
const at = (col, row, t) => ({
  x: def.at[0] + 16 * col + 8,
  y: def.at[1] + 16 * row,
  ...(t === undefined ? {} : { kept: { t } }),
})
const colOf = (x) => (x - def.at[0]) / 16
const rowOf = (y) => (y - def.at[1]) / 16
const where = ({ h, land }) =>
  `${colOf(h.x).toFixed(1)},${rowOf(h.y).toFixed(1)} at ${land.kept.t.toFixed(2)}`
const placed = (land) =>
  land.state.pieces.map((it) => `${it.name} ${Math.round(it.x)},${Math.round(it.y)}`).join(' ')
/** Sits until T is so low, or for so many steps. */
const sitTo = (world, t, most = 6000) => {
  world.run('', 40)
  return world.run('down', most, () => world.land.kept.t <= t)
}

test('Its maps have no faults but the ear, which its puzzle will set', () => {
  const faults = check(def).filter((one) => one.grave && !/signal ear,/.test(one.text))
  // The shaft at the top belongs to the clockwork.
  assert.deepEqual(
    faults
      .filter((one) => one.at !== undefined && !(one.kind === 'edge' && one.row === 0))
      .map((one) => one.text),
    [],
  )
})

// ---- the clock

test('T goes with her: running, slower on hands and knees, not at all while she stands', () => {
  const world = open('still', at(124, 34, 20))
  const { h, land, run } = world
  run('', 60)
  const stood = land.kept.t
  run('', 240)
  assert.equal(land.kept.t, stood)
  run('right', 120)
  const ran = land.kept.t - stood
  assert.ok(ran > 0.8 && ran <= 1.01, 'a second of running is ' + ran)
  assert.ok(h.ground)
  run('', 60)
  const before = land.kept.t
  run('down+left', 120)
  const crawled = land.kept.t - before
  assert.ok(crawled > 0.15 && crawled < 0.5, 'a second of crawling is ' + crawled)
})

test('It goes back while she sits, slowly at first, and stays at both ends', () => {
  const world = open('still', at(125, 34, 20))
  const { land, run } = world
  run('', 60)
  run('down', 60)
  const first = 20 - land.kept.t
  run('down', 240)
  const then = 20 - land.kept.t - first
  assert.ok(first < 0.6 && then > 4 && then < 6.2, `${first}, then ${then}`)
  run('down', 1200)
  assert.equal(land.kept.t, 0)
  land.kept.t = 39.9
  advance(land, world.w, 39.9)
  run('right', 60)
  run('left', 200)
  assert.equal(land.kept.t, 40)
})

test('The same T is the same picture, whichever way it was reached', () => {
  const { land, w, run } = open('still', at(146, 66, 0))
  run('', 20)
  for (let t = 0; t <= 33; t += 1.7) {
    assert.ok(advance(land, w, t))
    const seen = placed(land)
    const away = land.state.breaks.map((it) => it.away).join()
    assert.ok(advance(land, w, t + 7) && advance(land, w, t))
    assert.equal(placed(land), seen)
    assert.equal(land.state.breaks.map((it) => it.away).join(), away)
  }
})

test('No piece goes through another or through rock, at any time', () => {
  const { land, w, run } = open('still', at(146, 66, 0))
  run('', 20)
  // The mountain goes through everything, that is what it does.
  const pieces = land.state.pieces.filter((it) => it.name !== 'mountain' && !it.name.startsWith('board'))
  const { left, right, top } = land
  for (let t = 0; t <= 40; t += 0.05) {
    advance(land, w, t)
    const boxes = w.boxes.filter((b) => pieces.includes(b.thing) && !b.ledge)
    for (const [n, a] of boxes.entries()) {
      assert.ok(a.left >= left && a.right <= right && a.top >= top)
      for (const b of boxes.slice(0, n))
        assert.ok(a.thing === b.thing || !over(a, b), `${a.thing.name} in ${b.thing.name} at ${t}`)
      for (let x = a.left + 1; x < a.right; x += 6)
        assert.ok(!w.plane.filled(x, a.top + 1, a.bottom - 1), `${a.thing.name} in rock at ${t}`)
    }
  }
})

test('T is kept in the save, and the tower stands where it stood', () => {
  const { land, w, run } = open('still', at(125, 34, 13.25))
  run('', 20)
  assert.ok(Math.abs(land.kept.t - 13.25) < 0.02)
  const seen = placed(land)
  w.restore([...w.found], { still: { t: land.kept.t } })
  assert.equal(placed(w.lands.get('still')), seen)
})

// ---- what it does to her

test('Running straight in from the shaft she meets the belfry at the edge', () => {
  const { h, land, run } = open('still', at(141, 2))
  h.ground = null
  assert.ok(run('left', 1200, () => colOf(h.x) < 118.8))
  const t = land.kept.t
  assert.ok(t > 23.5 && t < 24.6, 'she is there at ' + t)
  const belfry = land.things.find((it) => it.name === 'belfry')
  assert.ok(118 - colOf(belfry.x + belfry.w / 2) < 3)
})

/** From the Porch into the belfry that lies before it: up its step, no farther. */
function boarded() {
  const world = open('still', at(120, 66, 40))
  const { h, run } = world
  run('', 20)
  run('left+jump', 200, () => colOf(h.x) < 117)
  run('', 60)
  assert.equal(h.ground?.name, 'belfry', where(world))
  return world
}

test('Sitting in the fallen belfry takes her up to the Lip, and further to the top of the tower', () => {
  const world = boarded()
  const { h, run } = world
  assert.ok(sitTo(world, 24.2), where(world))
  run('', 20)
  run('right+jump', 90, () => h.ground && colOf(h.x) > 118)
  run('right', 30)
  run('', 60)
  assert.ok(colOf(h.x) > 118 && rowOf(h.y) < 34.5, where(world))

  const other = boarded()
  assert.ok(sitTo(other, 0), where(other))
  assert.equal(Math.round(rowOf(other.h.y)), 24)
  assert.equal(other.h.ground?.name, 'belfry')
})

test('Out of the passing belfry she jumps into the Glass, and through its neck into the porch', () => {
  const world = boarded()
  const { h, land, run } = world
  assert.ok(sitTo(world, 28), where(world))
  run('', 20)
  // To and fro, until its floor is level with the mouth.
  for (let n = 0; n < 40 && land.kept.t < 28.8; n++) run(n % 2 ? 'left' : 'right', 24)
  run('right', 200, () => colOf(h.x) > 116.6)
  run('right+jump', 90, () => h.ground && colOf(h.x) > 119)
  assert.ok(colOf(h.x) > 119 && rowOf(h.y) < 49 && !h.ground?.name, where(world))
  // The belfry comes back for whoever sits there.
  assert.ok(sitTo(world, 24))
  run('right', 400, () => colOf(h.x) > 130.2)
  run('', 40)
  assert.ok(Math.abs(rowOf(h.y) - 50) < 0.1, where(world))
  run('down+jump', 20)
  run('', 200, () => h.ground)
  assert.ok(Math.abs(rowOf(h.y) - 66) < 0.2, where(world))
})

test('Up the old stair in the cliff she gets from the gap to the lower ledge', () => {
  const world = open('still', at(20, 66, 0))
  const { h, run } = world
  run('', 20)
  /** Jumps to a column, steering, until she stands somewhere else. */
  const hop = (col) => {
    const from = h.y
    for (let n = 0; n < 200; n++) {
      const way = colOf(h.x) < col - 0.2 ? 'right' : colOf(h.x) > col + 0.2 ? 'left' : ''
      run([way, n < 40 ? 'jump' : ''].filter(Boolean).join('+'), 1)
      if (n > 40 && h.ground) break
    }
    run('', 12)
    assert.ok(h.y < from - 40, 'to column ' + col + ': ' + where(world))
  }
  run('left', 100, () => colOf(h.x) < 18.7)
  for (const col of [15.5, 10.5, 14, 10, 15, 11.5, 13]) hop(col)
  assert.equal(Math.round(rowOf(h.y)), 45)
})

test('The stump closes round her, and from its floor she runs up to the belfry before it leaves', () => {
  const world = open('still', at(43.4, 66, 40))
  const { h, land, run } = world
  assert.ok(sitTo(world, 0), where(world))
  let hops = 0
  while (rowOf(h.y) > 24.5 && land.kept.t < 10.4 && hops < 40) {
    hops++
    run('jump', 24)
    run('', 80, () => h.ground)
  }
  assert.ok(rowOf(h.y) < 24.5, where(world) + ' after ' + hops)
  assert.equal(hops, 14)
  assert.ok(land.kept.t < 9, where(world))
})

test('On the mountain she rises to the ceiling, sits down on it and is taken home', () => {
  const world = open('still', at(34, 24, 9))
  const { h, w, land, run, thing } = world
  const mountain = thing('mountain')
  Object.assign(h, { x: mountain.x, y: mountain.y - 81, vx: 0, vy: 0, ground: null })
  run('', 60)
  assert.equal(h.ground?.name, 'mountain', where(world))
  assert.notEqual(w.target(h)?.label, prompts.sitOnIt)
  assert.ok(sitTo(world, 2.5), where(world))
  run('', 30)
  assert.equal(w.target(h)?.label, prompts.sitOnIt)
  run('use', 1)
  assert.ok(h.ride)
  run('', 10)
  assert.equal(mountain.empty, true)
  assert.ok(run('', 6000, () => thing('big').done))
  assert.ok(w.on(land, 'road/home-still'))
  assert.ok(Math.abs(thing('big').x - 8195) < 2 && Math.abs(thing('big').y + 360) < 2)
  assert.equal(mountain.empty, true)
})

test('In a dent she stops the stone that belongs there, and with it everything', () => {
  for (let j = 0; j < 9; j++) {
    const world = open('still', at(54 + 4 * j, 67, 18))
    const { land, w, run, h } = world
    run('', 30)
    assert.equal(advance(land, w, 40), false)
    assert.equal(land.state.stuck.it.name, 'stone-' + j)
    const landing = 20 + 1.4 * j
    assert.ok(land.kept.t < landing && land.kept.t > landing - 1.7, `${j}: ${land.kept.t}`)
    assert.ok(Math.abs(rowOf(h.y) - 67) < 0.1)
    // The other direction stays free.
    assert.ok(sitTo(world, 10), where(world))
  }
})

test('The belfry comes to rest on her headphones, wherever its floor is over her', () => {
  for (const col of [95, 98, 101, 117]) {
    const { land, w, run, h, thing } = open('still', at(col, 66, 30))
    run('', 30)
    assert.equal(advance(land, w, 40), false, 'column ' + col)
    assert.equal(land.state.stuck.it.name, 'belfry')
    assert.ok(land.kept.t > 33 && land.kept.t < 34.5, String(land.kept.t))
    assert.ok(h.ground)
    // The sign that says why is where she is, or nobody would paint it.
    run('', 1)
    assert.ok(Math.hypot(thing('held').x - h.x, thing('held').y - h.y) < 4)
  }
  // Under the hole the mountain left and under the boards it only comes down around her.
  for (const col of [105, 111]) {
    const { land, w, run } = open('still', at(col, 66, 30))
    run('', 30)
    assert.ok(advance(land, w, 40), 'column ' + col)
  }
})

test('No wall comes back where she stands, and the mountain does not come down on her', () => {
  const inside = open('still', at(50, 66, 23))
  inside.run('', 30)
  assert.equal(advance(inside.land, inside.w, 0), false)
  assert.equal(inside.land.state.stuck.it.name, 'breach')
  assert.ok(advance(inside.land, inside.w, 40))

  const below = open('still', at(37, 77, 20.5))
  below.run('', 30)
  assert.equal(advance(below.land, below.w, 40), false)
  assert.equal(below.land.state.stuck.it.name, 'mountain')
  assert.equal(advance(below.land, below.w, 40), false)
  assert.ok(sitTo(below, 0), where(below))
})

// ---- where she can get to while T stands still

/** The land with its time held at one value. */
const frozen = (t) => ({ ...def, fresh: { ...def.fresh, t }, step() {} })
const roomsFrom = (t, x, y) => {
  const found = explore(frozen(t), { from: [x, y] })
  return {
    found,
    been: new Set(found.rooms.filter(({ been }) => been).map(({ room }) => room.name)),
    missed: found.missed,
  }
}
// These rooms of the solid side lie behind the time or the ear.
const above = ['The Lip', 'Under the Hole', 'Before the Lip', 'The Stop']

playtest('At the end she gets from the Porch to everything below the Lip, and back', () => {
  const { found, been, missed } = roomsFrom(40, 9560, 2340)
  for (const { room, all } of found.rooms)
    assert.equal(been.has(room.name), all > 0 && !above.includes(room.name), room.name)
  // What she misses lies up at the Lip and the tram, in the attic, in the wine room, or is gone at that time.
  const gone = ['belfry-roof', 'steward', 'keeper', 'held']
  const closed = ({ x, y }) => rowOf(y) < 40 || (rowOf(y) > 70 && colOf(x) < 23)
  const others = missed.filter((it) => !it.name.startsWith('at/') && !closed(it))
  assert.deepEqual(
    others.map((it) => it.name).filter((name) => !gone.includes(name)),
    [],
  )
  assert.ok(found.lost.length < 3, found.lost.map((one) => colOf(one.x) + ',' + rowOf(one.y)).join(' '))
})
