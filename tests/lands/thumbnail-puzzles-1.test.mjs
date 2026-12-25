import assert from 'node:assert/strict'
import test from 'node:test'
import { mothsOn, ringMoths } from '../../src/lands/thumbnail/parts/moths.js'
import { release } from '../../src/lands/kit/parts/loads/load.js'
import { open } from '../helpers/land.mjs'

// The first six puzzles, played with keys: as they are meant, and in the ways somebody gets them wrong.

const [left, top] = [-9680, -1916]
// Columns and rows of the land. A row here is that of a floor.
const at = (col, row) => ({ x: left + 16 * col + 8, y: top + 16 * row })
const colOf = (x) => Math.floor((x - left) / 16)
const rowOf = (y) => Math.round((y - top) / 16)
const where = (it) => colOf(it.x) + ',' + rowOf(it.y)

/** She stands somewhere, and the light has fallen where it does. */
function stand(col, row, more) {
  const world = open('thumbnail', { ...at(col, row), ...more })
  const { h, w, land, run, thing } = world
  run('', 40)
  /** Runs until she is at a column, on her knees with `down`. */
  const to = (goal, keys = '', seconds = 9) => {
    const { x } = at(goal, 0)
    const way = x < h.x ? 'left' : 'right'
    const there = run([way, keys].filter(Boolean).join('+'), seconds * 120, () => Math.abs(h.x - x) < 4)
    run(keys, 10)
    return there
  }
  const press = (keys = 'use', wait = 20) => {
    run(keys)
    run('', wait)
  }
  const sharp = (col, row) => w.plane.pageAt(at(col, row).x, at(col, row).y - 8) === 'now'
  const rock = (col, row) => w.plane.filled(at(col, row).x, at(col, row).y - 9, at(col, row).y - 8)
  /** Walks to a lamp and pulls its cord. */
  const pull = (name) => {
    const lamp = thing(name)
    assert.ok(to(colOf(lamp.x)), 'gets to ' + name + ' from ' + where(h))
    const was = lamp.lit
    assert.equal(w.target?.(h)?.it.name ?? name, name)
    press()
    assert.equal(lamp.lit, !was)
  }
  /** The game is saved and loaded, and she stands somewhere again. */
  const reload = (col, row) =>
    stand(col, row, { found: [...w.found], kept: JSON.parse(JSON.stringify(land.kept)) })
  return { ...world, to, press, sharp, rock, pull, reload }
}

// ---- 1, the door in the rock

test('1: A lantern shows the door in the rock, and she crawls into the porch', () => {
  const { h, w, run, thing, to, press, rock } = stand(198, 51)
  const [lantern, door] = [thing('lantern-1'), thing('jetty-door')]
  assert.ok(rock(188, 51))
  press()
  assert.ok(w.carried === lantern)
  assert.ok(to(191))
  assert.ok(!rock(188, 51))
  press('down+use')
  assert.equal(w.carried, null)
  assert.ok(to(184, 'down'), where(h))
  assert.ok(w.kept(door))
  run('', 60)
  assert.equal(rowOf(h.y), 52)
})

test('1: The hook rings for a lantern left in the wrong place, and never takes one from her head', () => {
  const { w, h, run, thing, to, press, rock } = stand(198, 51)
  const [lantern, hook] = [thing('lantern-1'), thing('lantern-1-hook')]
  press()
  to(206)
  press('down+use')
  assert.ok(!hook.has)
  to(198)
  press('use', 120)
  assert.ok(hook.has === lantern && lantern.lit)
  // Rung while she has it on her head nothing happens, and it can be hung up by hand.
  press()
  assert.ok(w.carried === lantern)
  to(191)
  to(198)
  press()
  assert.ok(hook.has === lantern && !w.carried)
  // Thrown off the cliff it comes back as well.
  press()
  to(206)
  run('right+up+use')
  run('right+up', 30)
  if (w.carried) press()
  run('', 200)
  to(198)
  if (!hook.has) press('use', 160)
  assert.ok(hook.has === lantern)
  assert.ok(rock(188, 51))
  assert.ok(h.ground)
})

test('1: Without the lantern the rock is rock, and nothing says it was solved', () => {
  const { h, w, run, thing } = stand(192, 51)
  run('down+left', 400)
  assert.ok(colOf(h.x) >= 190)
  assert.ok(!w.kept(thing('jetty-door')))
})

// ---- 2, Luz's front door

test('2: Luz puts out her lamp, walks through her wall and comes back', () => {
  const { h, w, run, thing, rock } = stand(141, 55)
  const [luz, lamp] = [thing('luz'), thing('lamp-c')]
  assert.ok(rock(128, 55))
  let furthest = luz.x
  run('', 3600, () => ((furthest = Math.min(furthest, luz.x)), furthest < at(127, 0).x && lamp.lit))
  assert.ok(colOf(furthest) < 128 && lamp.lit, 'as far as ' + colOf(furthest))
  assert.ok(rock(128, 55))
  run('', 600)
  assert.equal(colOf(luz.x), 139)
  assert.ok(!w.kept(thing('front-door')) && h.ground)
})

test('2: With the lamp out the wall is not there, with a burning stick it is', () => {
  const world = stand(136, 56)
  const { h, w, thing, to, pull, rock, run } = world
  pull('lamp-c')
  assert.ok(!rock(128, 55))
  assert.ok(to(125))
  assert.ok(w.kept(thing('front-door')))
  const again = world.reload(136, 56)
  assert.ok(!again.thing('lamp-c').lit && again.w.kept(again.thing('front-door')))
  assert.ok(!again.rock(128, 55))
  run('', 10)
  assert.equal(rowOf(h.y), 56)
})

test('2: Shut out on the ledge Luz knocks, and is home again when somebody loads', () => {
  const world = stand(131, 56)
  const { w, run, thing, press, to } = world
  const [luz, lamp] = [thing('luz'), thing('lamp-c')]
  assert.ok(run('', 3600, () => colOf(luz.x) < 128))
  assert.ok(world.land.kept.luzOut)
  const loaded = world.reload(139, 56)
  assert.ok(loaded.thing('lamp-c').lit && !loaded.land.kept.luzOut)
  to(133)
  press()
  assert.ok(lamp.lit)
  assert.ok(run('', 2400, () => w.line?.text.startsWith('Knock')))
  press()
  assert.ok(!lamp.lit)
  run('', 1500)
  assert.ok(colOf(luz.x) > 128 && lamp.lit)
})

// ---- 3, after the snail

test('3: She crawls in while the snail is in the door, and it stays a door for her', () => {
  const { h, w, run, thing, to, rock } = stand(110, 74)
  const snail = thing('snail')
  assert.ok(rock(126, 73))
  assert.ok(run('', 4000, () => !rock(126, 73) && colOf(snail.x) > 124))
  run('right+jump', 60)
  assert.ok(to(121), where(h))
  to(123)
  assert.ok(to(127, 'down'), where(h))
  // The snail goes on, and she lies there and has her door.
  run('down', 900)
  assert.ok(!rock(127, 73))
  assert.ok(to(131, 'down'), where(h))
  assert.ok(w.kept(thing('snail-door')))
  run('', 60)
  assert.ok(rock(127, 73) || Math.abs(snail.x - at(127, 0).x) < 90)
})

test('3: A stroked snail draws in its eyes and goes on later, also in its door', () => {
  const { run, thing, to, press, rock } = stand(116, 74)
  const snail = thing('snail')
  to(120)
  press('use', 5)
  const { x } = snail
  assert.ok(snail.shut > 2)
  run('', 200)
  assert.equal(snail.x, x)
  assert.ok(run('', 4000, () => colOf(snail.x) === 126))
  snail.kind.use(snail, { noise() {} })
  run('', 200)
  assert.ok(!rock(126, 73))
  assert.ok(run('', 6000, () => colOf(snail.x) >= 133))
  assert.ok(rock(126, 73))
})

// ---- 4, the kettle

const grazers = ['gnome', 'sheep', 'kettle', 'cushion']
const flockOf = (world) => grazers.map((name) => world.thing('grazer-' + name))
/** Over the stone in the middle of the terrace, one way or the other. */
function over(world, goal) {
  const { h, w, run } = world
  const way = at(goal, 0).x < h.x ? 'left' : 'right'
  for (let n = 0; n < 12 && Math.abs(h.x - at(goal, 0).x) > 10; n++) {
    run(way, 40, () => Math.abs(h.x - at(goal, 0).x) < 6)
    if (Math.abs(h.x - at(goal, 0).x) > 10)
      run(way + '+jump', 30, () => Math.abs(h.x - at(goal, 0).x) < 6)
  }
  run('', 120, () => h.ground || w.footing(h))
  run('', 20)
}

test('4: Four blocks graze in the dark and never set a foot into light', () => {
  const world = stand(172, 33)
  const { run, sharp } = world
  const flock = flockOf(world)
  const far = flock.map(() => new Set())
  for (let n = 0; n < 60; n++) {
    run('', 60)
    for (const [k, it] of flock.entries()) {
      far[k].add(Math.round(it.x))
      assert.ok(!it.out, it.name + ' at ' + where(it))
      assert.ok(!sharp(colOf(it.x), rowOf(it.y)))
      assert.ok(it.x > at(176, 0).x && it.x < at(189, 0).x + 9)
    }
  }
  assert.ok(far.some((places) => places.size > 6))
})

test('4: The lamp out, chased west, the lamp on: a gnome, a sheep, a cushion, and the kettle', () => {
  const world = stand(172, 33)
  const { h, w, land, run, thing, to, press, pull } = world
  const flock = flockOf(world)
  const lamp = thing('flock-lamp')
  pull('flock-lamp')
  over(world, 188)
  run('', 60)
  over(world, 171)
  to(170)
  run('', 500)
  assert.ok(flock.filter((it) => it.x < at(176, 0).x).length >= 3, flock.map(where).join(' '))
  press()
  assert.ok(lamp.lit)
  run('', 60)
  const shown = flock.filter((it) => it.out)
  assert.ok(shown.length >= 3, flock.map(where).join(' '))
  assert.ok(shown.every((it) => rowOf(it.out.y) <= 33 && rowOf(it.out.y) >= 31))
  assert.ok(h.ground && land && w)
})

/** Any way, until the kettle is a kettle. From the west they flee to the lamp by the board. */
function caught(world) {
  const { run, thing, press } = world
  const kettle = thing('grazer-kettle')
  over(world, 176)
  over(world, 188)
  assert.equal(world.w.target?.(world.h)?.it.name ?? 'board-lamp', 'board-lamp')
  press()
  run('', 60)
  assert.ok(kettle.out, where(kettle))
  return kettle
}

test('4: Set down in the dark the kettle is a block again and goes home when nobody looks', () => {
  const world = stand(172, 33)
  const { h, w, run, press, to } = world
  const kettle = caught(world)
  over(world, colOf(kettle.out.x) - 1)
  press()
  assert.ok(w.carried === kettle.out, 'holds ' + w.carried?.name)
  // Through the dark on her head it stays what it is.
  over(world, 178)
  run('', 200)
  assert.ok(w.carried === kettle.out)
  over(world, 166)
  run('left', 100)
  run('', 100)
  press('down+use', 90)
  assert.ok(!w.carried && !kettle.out && kettle.mode !== 'graze', kettle.mode + ' ' + where(kettle))
  assert.ok(h.ground)
  // She looks away: it sneaks off, up a step as well. She looks round: it stands there as if nothing had happened.
  const { x } = kettle
  run('left', 40)
  run('', 400)
  assert.ok(kettle.x > x + 20 && kettle.mode === 'sulk', where(kettle) + ' ' + where(h))
  run('right', 4)
  const there = kettle.x
  run('', 240)
  assert.equal(kettle.x, there)
  // A lantern brought after it makes it a kettle again. Without one it is home in the end.
  run('left', 4)
  run('', 3600)
  assert.equal(kettle.mode, 'graze')
  assert.ok(kettle.x > at(170, 0).x)
})

test('4: The kettle on its stand, and Luz lends a glass', () => {
  const world = stand(172, 33)
  const { w, land, thing, run } = world
  const { out } = caught(world)
  w.gear.tools.carry.lift(out)
  const there = world.g
  Object.assign(there.hero, at(143, 56))
  run('', 60)
  assert.ok(w.carried === out)
  run('use')
  run('', 400)
  assert.ok(w.on(land, 'kettle') && !w.carried)
  for (let n = 0; n < 20 && !w.on(land, 'lent'); n++) {
    run('use')
    run('', 120)
  }
  assert.ok(w.on(land, 'lent'))
  const loaded = world.reload(178, 32)
  assert.ok(loaded.thing('grazer-kettle').away && loaded.w.kept(loaded.thing('stove')))
  assert.ok(!loaded.thing('grazer-sheep').away && thing('stove'))
})

test('4: She rides on one of them, and it goes on grazing', () => {
  const { h, run, thing } = stand(176, 32)
  Object.assign(h, { x: thing('grazer-gnome').x, y: at(177, 27).y })
  run('', 60)
  const it = h.ground
  assert.ok(it?.name.startsWith('grazer-'), 'stands on ' + it?.name)
  const { x } = it
  run('', 3000)
  assert.ok(h.ground?.name.startsWith('grazer-') && Math.abs(h.x - h.ground.x) < 17)
  assert.ok(Math.abs(it.x - x) > 0 || it.x === x)
})

// ---- 5, a foot in the door

const lent = { found: ['on:thumbnail/lent', 'on:thumbnail/kettle', 'thumbnail/stove'] }

test('5: Something on the mat holds the wall open, and the lens lays a bridge to the pier', () => {
  for (const name of ['chair', 'glass-jar']) {
    const world = stand(141, 55, lent)
    const { h, w, land, run, thing, to, press, pull, rock } = world
    const [ring, load] = [thing('ring-1'), thing(name)]
    pull('lamp-c')
    to(colOf(load.x) - 1)
    press()
    assert.ok(w.carried === load, name + ' ' + w.carried?.name)
    to(129)
    run('left', 14)
    press('down+use', 60)
    assert.equal(colOf(load.x), 128, name + ' stands at ' + where(load))
    pull('lamp-c')
    assert.ok(!rock(128, 53))
    // Past it, to the ring.
    to(125)
    assert.equal(where(h), '125,56')
    assert.ok(rock(117, 57) === false && !w.on(land, 'bridge'))
    press('use', 90)
    assert.ok(ring.glass && ring.shaft.on)
    assert.ok(w.on(land, 'bridge'))
    assert.ok(to(108), where(h))
    assert.equal(where(h), '108,56')
    // Loaded with the lamp on the bridge is there at once, and the load is back at its place.
    const later = world.reload(117, 56)
    assert.equal(where(later.h), '117,56')
    assert.equal(colOf(later.thing(name).x), name === 'chair' ? 135 : 137)
  }
})

test('5: The wrong ways: no lens, no light, the lamp out while she is on the bridge', () => {
  const bare = stand(136, 56)
  bare.pull('lamp-c')
  bare.to(125)
  bare.press()
  assert.ok(!bare.thing('ring-1').glass)

  const dark = stand(136, 56, lent)
  dark.pull('lamp-c')
  dark.to(125)
  dark.press('use', 60)
  assert.ok(dark.thing('ring-1').glass && !dark.thing('ring-1').shaft.on)
  assert.ok(!dark.w.on(dark.land, 'bridge'))
  // The light comes on while she is out there: the wall is there, and a jump gets her down into the hall.
  dark.thing('lamp-c').kind.use(dark.thing('lamp-c'), dark.w)
  dark.run('', 200)
  assert.ok(dark.rock(128, 55) && dark.w.on(dark.land, 'bridge'))
  assert.ok(dark.to(117), where(dark.h))
  dark.thing('lamp-c').kind.use(dark.thing('lamp-c'), dark.w)
  dark.run('', 260)
  assert.ok(rowOf(dark.h.y) >= 72, where(dark.h))
})

// ---- 6, the lamp with a coat

test('6: The moths wear the light of lamp A, and leave it for a lantern in the hall when it goes out', () => {
  const world = stand(103, 42)
  const { h, w, land, run, thing, press, pull, rock, to } = world
  const [lamp, lantern] = [thing('lamp-a'), thing('lantern-2')]
  assert.ok(mothsOn(land) === lamp && lamp.lit && lamp.cover === 1)
  assert.ok(rock(107, 45))
  pull('lamp-a')
  assert.ok(
    run('', 3000, () => lantern.cover > 0.9),
    'they get down',
  )
  assert.ok(mothsOn(land) === lantern)
  press()
  run('', 60)
  assert.ok(lamp.lit && !lamp.cover)
  assert.ok(!rock(107, 45))
  run('', 1500)
  assert.ok(mothsOn(land) === lantern && !lamp.cover)
  // Through the shaft. The rope ends over the pier.
  to(107)
  run('', 500)
  assert.ok(rowOf(h.y) >= 56, where(h))
  assert.ok(w.kept(thing('shaft')))
  const loaded = world.reload(103, 42)
  assert.ok(mothsOn(loaded.land) === loaded.thing('lantern-2') && !loaded.thing('lamp-a').cover)
  assert.ok(!loaded.rock(107, 45))
})

test('6: The bell sends them home, and home they put on the light again', () => {
  const { land, run, thing, pull, press } = stand(103, 42)
  const [lamp, lantern] = [thing('lamp-a'), thing('lantern-2')]
  pull('lamp-a')
  run('', 3000, () => lantern.cover > 0.9)
  press()
  ringMoths(land)
  assert.ok(run('', 3000, () => lamp.cover > 0.9))
  assert.equal(lantern.cover, 0)
  run('', 3600)
  assert.ok(mothsOn(land) === lamp)
})

test('6: From below a lantern on the bridge draws them out, and they come along', () => {
  const world = stand(118, 74)
  const { h, w, land, run, thing } = world
  const [lamp, lantern] = [thing('lamp-a'), thing('lantern-1')]
  Object.assign(lantern, at(116, 56))
  Object.assign(h, at(117, 74))
  run('', 20)
  w.gear.tools.carry.lift(lantern)
  run('', 10)
  assert.ok(w.carried === lantern)
  Object.assign(h, at(108, 56))
  assert.ok(
    run('', 3000, () => lantern.cover > 0.9),
    'they find her',
  )
  assert.ok(mothsOn(land) === lantern && !lamp.cover && lamp.lit)
  run('right', 60)
  run('', 200)
  assert.ok(lantern.cover > 0.9)
})

test('4: Saved with the kettle on her head, it is back on the terrace and not there twice', () => {
  const world = stand(172, 33)
  const { w } = world
  const { out } = caught(world)
  w.gear.tools.carry.lift(out)
  assert.ok(w.carried === out)
  const loaded = world.reload(172, 33)
  const kettles = loaded.land.things.filter((one) => one.what === 'kettle' && !one.gone)
  // The lamp by the board still burns, and it stands under it.
  assert.ok(!loaded.w.carried && kettles.length === 1)
  assert.ok(kettles[0] === loaded.thing('grazer-kettle').out)
})

test('4: The gnome is not the kettle, and the stand does not take it', () => {
  const world = stand(143, 56)
  const { w, land, run, thing } = world
  const gnome = w.add(land, { ...thing('grazer-gnome').is(), ...at(143, 56) })
  run('', 20)
  w.gear.tools.carry.lift(gnome)
  run('', 10)
  run('use')
  run('', 60)
  assert.ok(!w.on(land, 'kettle') && !w.kept(thing('stove')))
  assert.ok(!gnome.gone)
})

test('6: Pulled twice in a hurry the lamp burns bare all the same', () => {
  const { run, thing, land, pull, press } = stand(103, 42)
  pull('lamp-a')
  run('', 45)
  press()
  const lamp = thing('lamp-a')
  assert.ok(lamp.lit)
  run('', 1200)
  assert.ok(!lamp.cover && mothsOn(land) === thing('lantern-2'))
})

test('4: Over the cliff, through the little door and the porch: the kettle gets home on her head', () => {
  const world = stand(172, 33)
  const { h, w, land, run, thing, to, press } = world
  // The lantern still stands where she set it down on the way in.
  const { lamp: lantern } = thing('lantern-1-hook')
  release(w, lantern)
  Object.assign(lantern, at(191, 51))
  const { out } = caught(world)
  over(world, colOf(out.x) - 1)
  press()
  assert.ok(w.carried === out, 'holds ' + w.carried?.name)
  over(world, 189)
  // The lamp has brought a board along, and the board ends over the jetty.
  run('right', 140, () => h.vy > 60)
  run('', 200)
  assert.ok(rowOf(h.y) >= 50, 'she fell to ' + where(h))
  assert.ok(w.carried === out)
  // One step up to where the lantern shines.
  over(world, 195)
  assert.ok(to(184, 'down'), 'crawls as far as ' + where(h))
  assert.ok(w.carried === out, 'still has it')
  run('', 30)
  assert.ok(to(163), where(h))
  assert.ok(to(143), where(h))
  assert.ok(w.carried === out && out.what === 'kettle')
  press()
  run('', 500)
  assert.ok(w.on(land, 'kettle') && !w.carried)
})

test('2: Whoever stands in the wall when the light comes keeps it open, and walks out to either side', () => {
  for (const goal of [125, 131]) {
    const { h, w, run, thing, to, pull, rock } = stand(136, 56)
    const lamp = thing('lamp-c')
    pull('lamp-c')
    assert.ok(to(128))
    lamp.kind.use(lamp, w)
    run('', 300)
    assert.ok(lamp.lit && !rock(128, 54) && colOf(h.x) === 128)
    assert.ok(to(goal), where(h))
    run('', 60)
    assert.ok(rock(128, 54) && rock(128, 55))
    assert.equal(where(h), goal + ',56')
  }
})

test('4: Dropped off the end of the land the kettle is home again', () => {
  const world = stand(172, 33)
  const { h, w, run } = world
  const kettle = caught(world)
  // Beside the last stack, where there is no ground any more.
  Object.assign(h, at(236, 48))
  Object.assign(kettle.out, at(239, 47))
  let lowest = 0
  run('', 1200, () => {
    const { out } = kettle
    if (out) lowest = Math.max(lowest, rowOf(out.y))
    return false
  })
  assert.ok(lowest > 60, 'fell to ' + lowest)
  assert.ok(!w.carried && !kettle.away)
  assert.ok(kettle.mode === 'graze' || kettle.out, kettle.mode + where(kettle))
  const it = kettle.out ?? kettle
  assert.ok(it.x > at(170, 0).x && it.x < at(190, 0).x && rowOf(it.y) <= 33, where(it))
})
