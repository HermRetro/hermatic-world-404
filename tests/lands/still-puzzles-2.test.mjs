import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/still/index.js'

// The second half of the riddles, 7 to 11, played with her keys. Columns and rows are those of the land, a row that of
// the floor she stands on.
const [left, top] = def.at
const spot = (col, row, t, more = {}) => ({
  x: left + 16 * col + 8,
  y: top + 16 * row,
  kept: { t },
  ...more,
})

function start(col, row, t, more) {
  const world = open('still', spot(col, row, t, more))
  const { h, w, land, run, thing } = world
  const col0 = (it) => (it.x - left) / 16
  const row0 = (it) => (it.y - top) / 16
  const all = {
    ...world,
    colOf: col0,
    rowOf: row0,
    t: () => land.kept.t,
    where: () => `${col0(h).toFixed(1)},${row0(h).toFixed(1)} at ${land.kept.t.toFixed(2)}`,
    /** Runs to a column, `more` keys held as well. */
    to(goal, most = 900, more = '') {
      const way = col0(h) < goal ? 'right' : 'left'
      const there = () => (way === 'right' ? col0(h) >= goal : col0(h) <= goal)
      const came = run(more ? way + '+' + more : way, most, there)
      run('', 4)
      return came
    },
    /** Runs to a column as somebody does who knows the way: over whatever is in it. */
    over(goal, most = 1500) {
      const way = col0(h) < goal ? 1 : -1
      const key = way > 0 ? 'right' : 'left'
      for (let n = 0; n < most && (goal - col0(h)) * way > 0; n += 8) {
        const { x } = h
        run(key, 8)
        if (Math.abs(h.x - x) < 1 && h.ground) run(key + '+jump', 34)
      }
      run('', 4)
      return (goal - col0(h)) * way <= 0
    },
    /** Lets herself fall through the boards she stands on, and lands. */
    drop() {
      run('', 60, () => h.ground)
      run('', 4)
      run('down+jump', 4)
      run('', 160, () => h.ground)
      run('', 4)
    },
    /** Jumps, steers to a column and lands. */
    hop(goal) {
      for (let n = 0; n < 220; n++) {
        const way = col0(h) < goal - 0.2 ? 'right' : col0(h) > goal + 0.2 ? 'left' : ''
        run([way, n < 40 ? 'jump' : ''].filter(Boolean).join('+'), 1)
        if (n > 20 && h.ground) break
      }
      run('', 8)
    },
    sitTo(goal, most = 6000) {
      run('', 20)
      const came = run('down', most, () => land.kept.t <= goal)
      run('', 10)
      return came
    },
    /** Walks to and fro on the spot until T is there or nothing goes any more. */
    pace(goal, most = 160) {
      for (let n = 0; n < most && land.kept.t < goal && !land.state.stuck; n++)
        run(n % 2 ? 'left' : 'right', 20, () => land.kept.t >= goal)
      run('', 8)
      return land.kept.t >= goal
    },
    put(name, col, row) {
      const it = thing(name)
      Object.assign(it, { x: left + 16 * (col + 0.5), y: top + 16 * row - 1, vx: 0, vy: 0, under: null })
      run('', 40)
      return it
    },
    press() {
      run('use', 2)
      run('', 30)
    },
    label: () => w.target(h)?.label,
    signal: (name) => !!w.on(land, name),
    /** Sets her down on something that hangs: with the feet a little over a floor of the land. */
    onto(col, row) {
      Object.assign(h, { x: left + 16 * col, y: top + 16 * row - 2, vx: 0, vy: 0, ground: null })
      run('', 40)
      return h.ground
    },
    /** Onto the roof of the belfry, where its rod is. */
    onTheRoof(aside = 40) {
      const belfry = thing('belfry')
      Object.assign(h, { x: belfry.x + aside, y: belfry.y - 210, vx: 0, vy: 0, ground: null })
      run('', 20)
      assert.equal(h.ground?.name, 'belfry', all.where())
    },
  }
  run('', 10)
  return all
}
const reload = ({ w, land }) => {
  w.restore([...w.found], structuredClone({ still: land.kept }))
}

// ---- 7, the 4:04

test('7: the light stays in her cable, and the tram wakes, goes while she walks, and goes back while she sits', () => {
  const roof = start(107.5, 31, 27, { gear: ['cable'] })
  const { w, t, press, signal, pace } = roof
  // On the roof beside the rod, before anything is to be seen there.
  roof.onTheRoof()
  assert.ok(pace(27.3) && t() < 28, roof.where())
  assert.equal(roof.label(), 'Plug in', roof.where())
  press()
  assert.ok(signal('spark'))
  assert.ok(!signal('tram'))
  // It keeps it, long after the light is gone, and in the save.
  press()
  reload(roof)
  assert.ok(signal('spark'))
  assert.ok(w.found.size)

  const stop = start(128.6, 11, 34, { gear: ['cable'], found: [...w.found] })
  assert.equal(stop.label(), 'Plug in')
  stop.press()
  assert.ok(stop.signal('tram'))
  stop.press()
  const cab = stop.thing('cab')
  assert.ok(stop.over(121.5), stop.where())
  assert.equal(stop.h.ground?.name, 'cab', stop.where())
  // Standing, it stands.
  stop.to(122)
  stop.run('', 60)
  const x = cab.x
  stop.run('', 240)
  assert.equal(cab.x, x)
  for (let n = 0; n < 8; n++) stop.run(n % 2 ? 'right' : 'left', 40)
  assert.ok(cab.x < x - 200, 'it has gone ' + (x - cab.x))
  // Sitting down she is taken back to where she got in.
  stop.run('', 20)
  stop.run('down', 1500, () => cab.s < 1)
  assert.ok(cab.s < 1)
  for (let n = 0; n < 60 && cab.s < cab.far - 1; n++) stop.run(n % 2 ? 'right' : 'left', 40)
  assert.ok(Math.abs(cab.s - cab.far) < 1, 'it stands at ' + cab.s)
  assert.ok(stop.h.ground, stop.where())
  stop.run('', 60)
  stop.to(7.5, 400)
  assert.ok(stop.colOf(stop.h) < 8.5, stop.where())
})

test('7: a plug that sat there too early catches it all the same, one that came too late has nothing', () => {
  const early = start(107.5, 30, 26.4, { gear: ['cable'] })
  early.onTheRoof()
  early.press()
  assert.ok(!early.signal('spark'))
  early.pace(27.4)
  early.run('', 10)
  assert.ok(early.signal('spark'))

  const late = start(107.5, 33, 28.3, { gear: ['cable'] })
  late.onTheRoof()
  late.press()
  late.run('', 60)
  assert.ok(!late.signal('spark'))
  // But what is over can be had again: she sits, and it comes back.
  late.run('down', 400, () => late.signal('spark'))
  assert.ok(late.signal('spark'))
})

test('7: the empty tram keeps to her side of the cave and lets nobody fall out of it', () => {
  const world = start(9.5, 24, 34, { found: ['on:still/tram'] })
  const { h, run, thing } = world
  const cab = thing('cab')
  assert.ok(world.signal('tram'))
  for (let n = 0; n < 80 && cab.s < cab.far - 1; n++) run(n % 2 ? 'left' : 'right', 24)
  assert.ok(Math.abs(cab.s - cab.far) < 1, 'it stands at ' + cab.s)
  // In the middle of nowhere both of its grilles are down.
  const ride = start(121, 10, 34, { found: ['on:still/tram'] })
  for (let n = 0; n < 8; n++) ride.run(n % 2 ? 'right' : 'left', 40)
  ride.run('left', 200)
  ride.run('right', 200)
  assert.equal(ride.h.ground?.name, 'cab', ride.where())
  assert.ok(h.ground)
})

// ---- 9, a chair under the mountain

test('9: she carries the chair to the table, and time stands still before the workshop goes', () => {
  const world = start(141, 66, 40)
  const { h, w, land, run, thing, to, press, sitTo, where, t } = world
  to(145.6)
  press()
  assert.equal(w.carried, thing('chair'), where())
  assert.ok(world.over(110), where())
  run('', 30)
  assert.equal(h.ground?.name, 'belfry', where())
  assert.ok(sitTo(0), where())
  assert.equal(w.carried, thing('chair'))
  // Down through the boards and onto the rug.
  to(43)
  for (let n = 0; n < 4 && world.rowOf(h) < 34.5; n++) {
    run('down+jump', 4)
    run('', 120, () => h.ground)
    run('', 6)
  }
  assert.equal(Math.round(world.rowOf(h)), 35, where())
  assert.ok(t() < 7, where())
  to(38.4)
  h.dir = -1
  run('down+use', 2)
  run('', 40)
  assert.equal(w.carried, null)
  const chair = thing('chair')
  assert.ok(world.colOf(chair) > 35.5 && world.colOf(chair) < 39.5, String(world.colOf(chair)))
  // Now she only has to wait elsewhere until it comes down.
  to(42)
  world.pace(10.4)
  assert.ok(t() > 9.7 && t() < 10, where())
  assert.equal(land.state.stuck.by, chair)
  // Downstairs she winds it, and it does not cost her anything.
  for (let n = 0; n < 6 && world.rowOf(h) < 44.5; n++) {
    run('down+jump', 4)
    run('', 160, () => h.ground)
    run('', 6)
  }
  assert.equal(Math.round(world.rowOf(h)), 45, where())
  to(33.5)
  assert.equal(world.label(), 'Wind', where())
  const before = t()
  run('use', 1200)
  run('', 10)
  assert.ok(Math.abs(t() - before) < 0.05)
  assert.ok(world.signal('carillon'), 'turns: ' + land.kept.turns)
  reload(world)
  assert.ok(world.signal('carillon'))
  assert.ok(Math.abs(t() - before) < 0.05)
  assert.ok(Math.abs(world.colOf(thing('chair')) - world.colOf(chair)) < 0.1)
})

test('9: without that there is never enough time, and what time takes back unwinds', () => {
  const world = start(33.5, 45, 0.2)
  const { land, run, t } = world
  assert.equal(world.label(), 'Wind')
  run('use', 600)
  run('', 10)
  assert.ok(land.kept.turns > 4.5 && land.kept.turns < 5.5, String(land.kept.turns))
  assert.ok(t() > 4.5)
  world.sitTo(2)
  assert.ok(land.kept.turns < 3)
  world.sitTo(0)
  assert.ok(land.kept.turns < 0.5)
  run('use', 1500)
  assert.ok(!world.signal('carillon'))

  // The floor went, and she with it.
  run('', 200)
  assert.equal(land.kept.turns, 0)
  assert.ok(world.rowOf(world.h) > 45.9)
})

test('9: half wound, saved and loaded it is still half wound, and the chair is where it was', () => {
  const world = start(33.5, 45, 7)
  const { land, run } = world
  world.put('chair', 37, 35)
  run('use', 5 * 120)
  run('', 20)
  const { turns, t } = land.kept
  assert.ok(turns > 4 && turns < 9)
  reload(world)
  run('', 60)
  assert.equal(land.kept.turns, turns)
  assert.equal(land.kept.t, t)
  assert.ok(Math.abs(world.colOf(world.thing('chair')) - 37.5) < 0.1)
  run('use', 900)
  assert.ok(world.signal('carillon'))
})

// ---- 10, the stone that stops the storm

test('10: anything of hers in the seventh dent keeps the lightning, in every other it does not', () => {
  for (const name of ['chair', 'barrel', 'hatbox'])
    for (let j = 0; j < 9; j++) {
      const world = start(110, 66, 18)
      world.put(name, 55 + 4 * j - 0.5 + 0.5, 67)
      world.run('', 20)
      world.pace(33, 400)
      const t = world.t()
      assert.ok(t < 32, `${name} in ${j} holds nothing`)
      const there = t >= 27.2 && t < 28
      assert.equal(there, j === 6, `${name} in ${j} stops it at ${t}`)
    }
})

test('10: up the light that stands she gets into the attic, and there sets seven towers upright', () => {
  const world = start(107, 31, 26.6)
  const { h, w, land, run, thing } = world
  world.put('chair', 78, 67)
  world.onTheRoof(34)
  world.pace(29)
  assert.ok(land.state.stuck, world.where())
  const rod = world.colOf(thing('lightning'))
  world.to(rod)
  run('up', 700, () => world.rowOf(h) < 5.2)
  assert.ok(world.rowOf(h) < 5.5, world.where())
  run('left+jump', 60)
  run('left', 20)
  run('', 60)
  assert.ok(Math.abs(world.rowOf(h) - 5) < 0.3, world.where())
  world.to(102)
  assert.equal(world.label(), 'Set up', world.where())
  world.press()
  assert.ok(land.state.whole > 9)
  assert.ok(w.kept(thing('model')))
  run('', 1300)
  assert.equal(land.state.whole, 0)
  // Out again: she sits, the light goes, and she falls softly.
  world.sitTo(20)
  world.to(106.5)
  run('', 400)
  assert.ok(h.ground && world.rowOf(h) > 5, world.where())
})

test('10: it cannot be climbed while it is only passing', () => {
  const world = start(107, 31, 27.1)
  const { h, run, thing } = world
  world.onTheRoof(34)
  world.pace(27.25)
  world.to(world.colOf(thing('lightning')), 40)
  run('up', 900)
  assert.ok(world.rowOf(h) > 12, world.where())
  run('', 300)
  assert.ok(h.ground)
})

test('10: what lies in the dent stays there while she is at the other end of the land', () => {
  const world = start(77, 67, 18)
  const { h, w, run, thing } = world
  const chair = world.put('chair', 78, 67)
  const { x, y } = chair
  Object.assign(h, { x: left + 16 * 12, y: top + 16 * 24, ground: null })
  run('', 900)
  assert.ok(Math.abs(chair.x - x) < 1 && Math.abs(chair.y - y) < 1)
  reload(world)
  run('', 30)
  assert.ok(Math.abs(thing('chair').x - x) < 1.1, 'loaded it lies at ' + world.colOf(thing('chair')))
  // Whoever gives it up sits by the fire until it is back.
  run('down', 1700)
  assert.ok(Math.abs(chair.x - chair.homeX) < 1)
  assert.ok(w.found.size)
})

// ---- 11, eight seconds before

/** At the table with the chair in its place. */
function seated(t = 4) {
  const world = start(33, 35, t)
  const { w, thing } = world
  assert.equal(world.onto(32.9, 35)?.name, 'supper')
  w.gear.tools.carry.lift(thing('chair'))
  world.run('', 40)
  world.h.dir = -1
  assert.equal(world.label(), 'Place', world.where())
  world.press()
  assert.equal(w.carried, null)
  assert.ok(world.signal('chair'))
  world.hop(31.5)
  assert.equal(world.h.ground?.name, 'sixth', world.where())
  return world
}

test('11: on the sixth chair the hand waits at the beginning and then goes on to eight before it', () => {
  const world = seated()
  const { land, run, t } = world
  world.sitTo(0)
  run('', 30)
  run('down', 240)
  assert.equal(t(), 0)
  run('down', 1200, () => t() < -7.99)
  assert.ok(t() < -7.98)
  run('down', 200)
  assert.ok(t() < -7.98)
  // It is hers for as long as it is before the beginning, and is kept.
  run('', 20)
  reload(world)
  assert.ok(land.kept.t < -7.98)
  run('', 60)
  assert.ok(t() < -7.98)
})

test('11: anywhere else the beginning is the beginning', () => {
  const world = start(33, 35, 1)
  world.onto(33, 35)
  world.run('down', 1500)
  assert.equal(world.t(), 0)
})

test('11: from the chair down to the wine door it can be done, and from inside it opens for good', () => {
  const world = seated()
  const { h, run, t, to, where } = world
  world.sitTo(0)
  run('down', 1500, () => t() < -7.99)
  run('', 10)
  to(41.5)
  for (let n = 0; n < 20 && world.rowOf(h) < 65.5; n++) {
    run('down+jump', 3)
    run('', 160, () => h.ground)
    if (Math.round(world.rowOf(h)) === 45 || Math.round(world.rowOf(h)) === 48) to(45)
  }
  const below = t()
  run('left', 900, () => world.colOf(h) < 31.8)
  world.drop()
  run('left', 500, () => world.colOf(h) < 20.5)
  assert.ok(world.colOf(h) < 21, where() + ', in the hall at ' + below)
  assert.ok(t() < -0.5, where())
  // Shut behind her, it lets her out.
  world.pace(3)
  world.to(20.5)
  assert.equal(world.label(), 'Open', where())
  world.press()
  assert.ok(world.signal('cellar'))
  to(26)
  assert.ok(world.colOf(h) > 25.9, where())
  reload(world)
  run('', 10)
  to(18)
  assert.ok(world.colOf(h) < 18.5, where())
  to(18.6)
})

test('11: nobody is shut in the door, and whoever gives up has lost nothing', () => {
  const world = start(21.8, 74, -1)
  const { h, run, t, land } = world
  world.pace(3)

  assert.ok(t() <= -0.5 && land.state.stuck, world.where())
  world.to(27)
  world.pace(3)
  assert.ok(t() > 0)
  // Too late: shut, no handle.
  world.to(24.6)
  assert.equal(world.label(), undefined)
  world.sitTo(0)
  run('down', 600)
  assert.equal(t(), 0)
  assert.ok(h.ground)
})
