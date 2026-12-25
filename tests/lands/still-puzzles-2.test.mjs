import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import { prompts } from '../../src/lands/words.js'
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
    /** Leaps to a column, with or without something on her head, steers there and stands. */
    leap(goal, hold = 50) {
      run('', 6)
      const way = col0(h) < goal ? 'right' : 'left'
      const back = way === 'right' ? 'left' : 'right'
      for (let n = 0; n < 260 && !(n > 15 && h.ground); n++) {
        const off = (goal - col0(h)) * (way === 'right' ? 1 : -1)
        run(
          [off > 0.3 ? way : off < -0.3 ? back : '', n < hold ? 'jump' : ''].filter(Boolean).join('+'),
          1,
        )
      }
      run('', 6)
    },
    /** Up from the hall to the belfry, where all the boards of all storeys meet. */
    climbStairs() {
      for (let n = 0; n < 30 && row0(h) > 24.5; n++) {
        for (let i = 0; i < 80 && Math.abs(col0(h) - 44) > 0.12; i++)
          run(col0(h) < 44 ? 'right' : 'left', 1)
        all.leap(44)
      }
      return row0(h) < 24.5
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
  // The socket spits the plug out, and she is free to get in.
  assert.ok(stop.w.gear.tools.cable.holds(stop.thing('tram-socket')))
  stop.run('', 90)
  assert.ok(!stop.w.gear.tools.cable.holds(stop.thing('tram-socket')))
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
  assert.ok(cab.x < x - 120, 'it has gone ' + (x - cab.x))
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

test('7: from the Lip she steps onto the passing roof, too late at first, and sits until the light is back', () => {
  const world = start(121, 34, 26, { gear: ['cable'] })
  const { h, run, t, thing, press, signal } = world
  world.pace(27)
  world.to(118.8)
  world.leap(114)
  assert.equal(h.ground?.name, 'belfry', world.where())
  world.to(world.colOf(thing('rod')) + 0.3)
  assert.equal(world.label(), 'Plug in', world.where())
  world.pace(28.3)
  press()
  run('', 30)
  assert.ok(!signal('spark'), world.where())
  assert.ok(
    run('down', 400, () => signal('spark')),
    world.where(),
  )
  assert.ok(t() < 28 && t() > 27.2)
  // She pulls it out again, and it is still in there when the storm is long over.
  run('', 20)
  press()
  assert.ok(!world.w.gear.tools.cable.holds(thing('rod')), world.where())
  world.pace(40)
  assert.ok(signal('spark') && !signal('tram'))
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

test('7: at its time it rings and lights up once, power or none, and stays where it is', () => {
  const world = start(128.6, 11, 34)
  const cab = world.thing('cab')
  world.run('', 60)
  assert.ok(cab.lit < 0.01)
  def.beat(world.w, world.land)
  world.run('', 120)
  assert.ok(cab.lit > 0.9)
  world.run('right', 60)
  world.run('', 500)
  assert.ok(cab.lit < 0.01)
  assert.equal(cab.s, 0)
})

// ---- 8, going home

test('8: with column four given away the way is free, from the pit up to the ceiling and home', () => {
  const world = start(33, 74, 30, { found: ['on:still/sheet', 'page:still-column-four'] })
  const { h, w, run, thing } = world
  run('right+jump', 60, () => world.colOf(h) > 37.5)
  run('', 80)
  assert.equal(h.ground?.name, 'mountain', world.where())
  assert.ok(world.sitTo(1), world.where())
  assert.equal(h.ground?.name, 'mountain', world.where())
  // Halfway home she gets up, looks around, sits down again.
  world.pace(4)
  assert.ok(world.sitTo(1), world.where())
  assert.equal(world.label(), prompts.sitOnIt)
  run('use', 1)
  assert.ok(run('', 6000, () => thing('big').done))
  assert.ok(w.on(world.land, 'road/home-still'))
})

test('8: with column four in her pocket she stops under his slippers, gives it to him, and goes home', () => {
  const world = start(33, 74, 30, { found: ['page:still-column-four'] })
  const { h, w, land, run, thing, t } = world
  world.leap(37.5)
  assert.equal(h.ground?.name, 'mountain', world.where())
  assert.ok(!world.sitTo(1, 3000))
  assert.equal(land.state.stuck?.it.name, 'otis')
  assert.ok(t() > 12.5, world.where())
  run('', 20)
  assert.equal(world.label(), 'Give')
  world.press()
  run('', 1500, () => w.paper)
  world.press()
  assert.ok(world.sitTo(1), world.where())
  world.press()
  assert.ok(run('', 6000, () => thing('big').done))
  // What falls from now on is an empty square, and it falls as before.
  assert.ok(thing('mountain').empty)
})

test('8: whatever of hers lies in the pit holds the mountain up, and can be had back', () => {
  const world = start(30, 74, 16)
  const { land, run, thing, t } = world
  const chair = world.put('chair', 37, 77)
  world.pace(26)
  assert.equal(land.state.stuck?.by, chair)
  assert.ok(t() < 24)
  world.sitTo(12)
  assert.ok(!land.state.stuck)
  assert.ok(Math.abs(world.colOf(thing('chair')) - 37.5) < 0.6)
  run('', 10)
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

test('10: from the cellar to the attic, all of it with her own hands and feet', () => {
  const world = start(47, 74, 24)
  const { h, w, land, run, thing, t, where } = world
  world.press()
  assert.equal(w.carried, thing('barrel'))
  // Over the mountain in its pit, up the boards, through the hall and out of the breach.
  world.over(41)
  world.leap(37)
  world.leap(33)
  world.to(29.2)
  world.leap(29)
  world.leap(31.4)
  world.leap(34.4)
  assert.ok(world.rowOf(h) < 66.1, where())
  world.leap(41.5)
  assert.ok(world.rowOf(h) < 66.1, where())
  assert.ok(world.over(57), where())
  world.sitTo(18.5)
  // In the seventh dent, while the stone for it is still far up.
  assert.ok(world.over(78.6), where())
  run('down+use', 2)
  run('', 40)
  assert.equal(w.carried, null)
  assert.ok(world.over(45), where())
  assert.ok(world.sitTo(0), where())
  assert.ok(world.climbStairs(), where())
  world.over(world.colOf(thing('crank')) - 0.5)
  run('use', 2000, () => t() >= 24)
  run('right', 400, () => world.colOf(h) > 114.6)
  run('right+jump', 50)
  run('', 60, () => h.ground)
  assert.ok(world.colOf(h) > 117, where())
  world.pace(29)
  assert.equal(land.state.stuck?.by, thing('barrel'), where())
  world.to(119)
  world.leap(114)
  assert.equal(h.ground?.name, 'belfry', where())
  world.to(world.colOf(thing('lightning')))
  run('up', 900, () => world.rowOf(h) < 5.2)
  run('left+jump', 60)
  run('left', 20)
  run('', 60)
  assert.ok(Math.abs(world.rowOf(h) - 5) < 0.3, where())
  world.to(102)
  assert.equal(world.label(), 'Set up')
  world.press()
  assert.ok(w.kept(thing('model')))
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
  run('up', 700, () => w.paper || world.rowOf(h) < 5.2)
  // On the way she catches the loose sheet, and reads it.
  if (w.paper) world.press()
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

test('11: she brings the chair over the rug, and whoever sits down right before it sits on it', () => {
  const world = start(42, 35, 1)
  const { h, w, run, thing, t } = world
  assert.equal(world.onto(41.5, 35)?.name, 'supper')
  w.gear.tools.carry.lift(thing('chair'))
  run('', 40)
  world.to(32)
  assert.equal(world.label(), 'Place', world.where())
  world.press()
  assert.ok(world.signal('chair'))
  assert.equal(h.ground?.name, 'supper')
  // Beside it she only sits on the floor.
  world.to(33.6)
  run('down', 700)
  assert.equal(t(), 0)
  run('', 10)
  world.to(32)
  run('down', 1500, () => t() < -7.99)
  assert.equal(h.ground?.name, 'sixth', world.where())
  assert.ok(t() < -7.98, world.where())
})

test('11: the steward finds the west door open and it is barred behind him, unless she stands in it', () => {
  const world = start(29, 66, -2)
  const { h, w, run, thing, t } = world
  const door = thing('west-door')
  assert.ok(door.shut)
  world.pace(-0.7)
  run('', 30)
  assert.ok(!door.shut, world.where())
  world.pace(0.2)
  run('', 60)
  assert.ok(door.shut && !w.kept(door), world.where())
  // Back again, and she goes through it herself.
  const other = start(27.8, 66, -0.5)
  other.run('', 10)
  other.to(26.6, 60)
  other.pace(0.3)
  assert.ok(!other.thing('west-door').shut, other.where())
  assert.ok(other.to(24, 200), other.where())
  other.run('', 60)
  assert.ok(other.thing('west-door').shut)
  assert.ok(t() > 0 && h.ground)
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
  assert.equal(world.label(), 'Knock')
  world.press()
  assert.ok(!world.w.on(land, 'cellar'))
  world.sitTo(0)
  run('down', 600)
  assert.equal(t(), 0)
  assert.ok(h.ground)
})

// ---- the crank, and what she has left lying about

test('The crank in the belfry turns the tower three seconds for every one, and stops at the end', () => {
  const world = start(45, 45, 3)
  const { run, t } = world
  world.onto(43, 24)
  world.to(world.colOf(world.thing('crank')) - 0.6, 200)
  assert.equal(world.label(), 'Turn', world.where())
  const before = t()
  run('use', 240)
  assert.ok(Math.abs(t() - before - 6) < 0.2, `${before} to ${t()}`)
  run('', 60)
  assert.ok(t() - before < 6.3)
  run('use', 2400)
  assert.equal(t(), 40)
  run('', 10)
  // It knocks against its stop and does not hold her.
  world.press()
  assert.equal(t(), 40)
  assert.equal(world.h.hold, null)
})

test('Wherever she drops the chair, and whatever T does with it, it stays in the land and comes home', () => {
  const spots = [
    [37, 24, 2],
    [37, 35, 2],
    [44, 35, 2],
    [33, 45, 2],
    [37, 56, 6],
    [30, 74, 6],
    [46, 77, 6],
    [90, 52, 2],
    [80, 66, 30],
    [105, 66, 30],
    [10, 45, 2],
    [2, 24, 2],
    [120, 11, 2],
    [118, 34, 24],
  ]
  for (const [col, row, at] of spots) {
    const world = start(119, 66, at)
    const { land, run, w } = world
    const chair = world.put('chair', col, row)
    const where = () => `${col},${row}: ${world.colOf(chair)},${world.rowOf(chair)} at ${world.t()}`
    // Falls while she walks up and down by the fire, and back.
    world.pace(40, 400)
    assert.ok(Number.isFinite(chair.x + chair.y) && !chair.gone, where())
    assert.ok(chair.x > land.left && chair.x < land.right && chair.y < land.bottom, where())
    assert.ok(!w.plane.filled(Math.round(chair.x), chair.y - 10, chair.y - 4), where() + ' in rock')
    world.to(122.3)
    run('', 20)
    assert.ok(
      run('down', 8000, () => Math.abs(chair.x - chair.homeX) < 1),
      where(),
    )
  }
})
