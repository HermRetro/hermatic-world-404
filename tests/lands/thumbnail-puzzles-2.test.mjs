import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import { respawn } from '../../src/game/index.js'
import { lands } from '../../src/stream/rules.js'
import { release } from '../../src/lands/kit/parts/loads/load.js'
import { ropeway } from '../../src/lands/kit/parts/rides/ropeway.js'
import { mothsOn } from '../../src/lands/thumbnail/parts/moths.js'
import { people } from '../../src/lands/thumbnail/texts.js'

const [left, top] = [-9680, -1916]
const at = (col, row) => ({ x: left + 16 * col + 8, y: top + 16 * row })
const colOf = (x) => Math.floor((x - left) / 16)
const rowOf = (y) => Math.round((y - top) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y)

/** She stands there and the lamps have been lit. */
function stand(col, row, more) {
  const world = open('thumbnail', { ...at(col, row), ...more })
  world.run('', 60)
  const { h, run } = world
  /** Walks until her middle is within three pixels of the middle of a column. */
  world.to = (col, seconds = 8) => {
    const x = at(col, 0).x
    const way = x < h.x ? 'left' : 'right'
    const there = run(way, seconds * 120, () => Math.abs(h.x - x) < 3)
    run('', 12)
    return there
  }
  world.press = (keys = 'use', wait = 20) => {
    run(keys)
    run('', wait)
  }
  return world
}

/** Somebody has brought this lantern as far as where she stands, and she lifts it. */
function given(world, name) {
  const { h, w, run, press, thing } = world
  const lantern = thing(name)
  release(w, lantern)
  Object.assign(lantern, { x: h.x, y: h.y, home: false })
  run('', 4)
  press()
  assert.ok(w.carried === lantern, 'she carries ' + w.carried?.name)
  return lantern
}

/** The same world as somebody finds it who loads the save. */
const reopened = (world, col, row, more = {}) =>
  stand(col, row, { found: [...world.w.found], kept: { ...world.land.kept }, ...more })

// ---- 9, the lantern nobody may see

test('In the dark the great square goes up to the narrow place, jams and comes down again', () => {
  const { h, w, run, thing, land, press } = stand(102, 70)
  const big = thing('big')
  const foot = big.y
  assert.ok(!w.on(land, 'flue'))
  press()
  assert.ok(h.ride)
  let highest = foot
  run('', 1400, () => ((highest = Math.min(highest, big.y)), !h.ride))
  assert.equal(rowOf(highest), 35)
  assert.equal(big.y, foot)
  assert.equal(colOf(h.x), 99)
  run('', 60)
  assert.ok(h.ground && Math.abs(h.y - (foot - 80)) < 3)
  // Again, and pressing everything on the way does not break it.
  press()
  for (let n = 0; n < 60 && h.ride; n++) run(['jump', 'use', 'left+down', 'right+up'][n % 4], 25)
  run('', 200)
  assert.ok(!h.ride && big.y === foot)
})

test('Whoever goes back to her fire on the way up finds the great square where it lay', () => {
  const { g, run, thing, press } = stand(102, 70)
  const big = thing('big')
  const foot = big.y
  press()
  run('', 240)
  assert.ok(big.y < foot - 100)
  respawn(g)
  run('', 5)
  lands().visit(g, { land: 'thumbnail', ...at(102, 70) })
  run('', 5)
  assert.ok(!big.trip)
  assert.equal(big.y, foot)
})

test('A lantern in the arm, the lens in its ring, and the crank: the chimney is sharp and the square flies', () => {
  const world = stand(107, 22, { found: ['on:thumbnail/lent'] })
  const { h, w, run, thing, land, to, press } = world
  const lantern = given(world, 'lantern-2')
  to(109)
  press()
  assert.ok(thing('cradle').has === lantern, 'it lies in the cradle')
  press()
  assert.ok(thing('summit-ring').glass)
  run('', 30)
  assert.ok(!w.on(land, 'flue'))
  to(104)
  press()
  run('', 400)
  assert.ok(!h.hold && thing('arm').turn === 1)
  assert.ok(w.on(land, 'flue'))
  // Down the chimney on to the square, and home.
  run('left', 200, () => colOf(h.x) <= 100)
  run('', 300)
  assert.equal(rowOf(h.y), 68)
  press()
  assert.ok(h.ride?.phase)
  assert.ok(run('', 2400, () => !h.ride))
  run('', 60)
  assert.ok(w.found.has('on:road/home-thumbnail') || w.on(land, 'road/home-thumbnail'))

  assert.ok(Math.abs(thing('big').x - at(99, 0).x) > 9000)

  // Later everything stands as it was left, and the arm has a lantern of its own.
  const later = reopened(world, 103, 22)
  later.run('', 200)
  assert.ok(later.w.on(later.land, 'flue') && later.thing('arm').done)
  assert.ok(!later.thing('cradle').has)
  assert.ok(Math.abs(later.thing('big').x - at(99, 0).x) > 9000)
  assert.ok(rowOf(later.thing('lantern-2').y) > 60, 'hers hangs in the hall again')
  assert.equal(later.w.target(later.h)?.it.name ?? 'nothing', 'arm-plate')
  // Whatever way it went home, the chimney is lit from now on.
  const bare = stand(94, 22, { found: ['on:road/home-thumbnail', 'on:thumbnail/flue'] })
  bare.run('', 200)
  assert.ok(bare.thing('summit-ring').shaft.level > 0.9)
  assert.equal(bare.w.plane.pageAt(at(97, 0).x, at(0, 27).y), 'now')
})

test('A loaded game finds the lantern in the cradle, and she may take it out again', () => {
  const world = stand(109, 22)
  const { thing, press } = world
  given(world, 'lantern-1')
  press()
  assert.ok(thing('cradle').has)
  const later = reopened(world, 109, 22)
  assert.ok(later.thing('cradle').has === later.thing('lantern-1'))
  later.press()
  assert.ok(later.w.carried === later.thing('lantern-1'))
})

// ---- 8, stand in the wall

/** Up on the footing of the first wall, in the middle of where the wall belongs. */
function intoTheWall({ h, run }) {
  run('right+jump', 24)
  run('right', 200, () => h.x >= at(137, 0).x - 4)
  run('', 40)
}

test('She pulls the chain from the floor and is on the wrong side, twice', () => {
  const world = stand(130, 42)
  const { h, run, land, press, thing, to } = world
  to(135)
  press()
  assert.equal(land.state.shift, 1)
  run('right+jump', 40)
  run('right', 200)
  assert.ok(colOf(h.x) < 137, where(h))
  // Twenty seconds later the first wall is gone and the second is back.
  assert.ok(run('', 2600, () => land.state.shift === 0))
  run('left', 30)
  run('right+jump', 40)
  run('right', 100)
  run('right+jump', 30)
  run('right', 200)
  assert.ok(colOf(h.x) >= 140 && colOf(h.x) < 144, where(h))
  assert.ok(!thing('plate').left)
})

test('Standing in the wall she pulls the chain, and the way is open to the last chamber', () => {
  const world = stand(132, 42)
  const { h, w, run, land, press, thing } = world
  intoTheWall(world)
  press()
  assert.ok(thing('plate').left > 19)
  run('right', 90)
  run('right+jump', 40)
  assert.ok(
    run('right', 300, () => colOf(h.x) >= 147),
    where(h),
  )
  run('', 60)
  assert.equal(land.state.shift, 1, 'the lines moved once she had left the wall')
  assert.ok(w.kept(thing('plate')))
  assert.ok(run('', 2600, () => !land.state.shift))
  // The door out is barred on this side.
  run('right', 100)
  press()
  assert.ok(
    run('right', 300, () => colOf(h.x) >= 156),
    where(h),
  )
})

test('The chair keeps the wall away as well, and is back in its place later', () => {
  const world = stand(141, 42)
  const { h, run, press, thing, w } = world
  const chair = thing('album-chair')
  press()
  assert.ok(w.carried === chair)
  run('left+jump', 26)
  run('left', 200, () => colOf(h.x) <= 138)
  run('', 20)
  press('down+use', 30)
  assert.ok([137, 138].includes(colOf(chair.x)))
  run('left', 60)
  run('', 10)
  run('right', 60, () => colOf(h.x) >= 136)
  run('', 10)
  press()
  assert.ok(thing('plate').left > 0, where(h) + ' ' + w.target(h)?.it.name)
  run('', 60)
  // Over the chair, which stands where the wall would be.
  for (let n = 0; n < 6 && colOf(h.x) < 147; n++) {
    run('right+jump', 40)
    run('right', 60)
  }
  assert.ok(colOf(h.x) >= 145, where(h))
})

test('Whatever the clock does while she is between the walls, there is always a way', () => {
  for (const [col, floor] of [
    [137, 40],
    [138, 40],
    [139, 40],
    [141, 42],
    [144, 40],
    [145, 40],
    [149, 42],
  ]) {
    // prettier-ignore
    const world = stand(col, floor)
    const { h, run, thing, land } = world
    thing('plate').left = 0.5
    run('', 240)
    assert.equal(land.state.shift, 0)
    for (let n = 0; n < 8; n++) {
      run('left+jump', 40)
      run('left', 60)
    }
    const out = colOf(h.x) < 136 || colOf(h.x) >= 146
    assert.ok(out, `from ${col} she ends at ${where(h)}`)
  }
})

// ---- 11, five stamps

const count = (land) => land.kept.stamps.length

test('Whoever sits where she sits on a stamp, and in the same dark, has her picture taken', () => {
  // The bench is a lump one gets up on; the fire does not reach it.
  const world = stand(221, 52)
  const { h, run, land } = world
  run('right+jump', 24)
  run('right', 60, () => colOf(h.x) >= 224)
  run('', 60)
  assert.equal(rowOf(h.y), 51, where(h))
  run('down', 100)
  assert.equal(count(land), 0)
  run('down', 200)
  assert.equal(land.kept.stamps, 'j')
  run('', 30)
  run('down', 600)
  assert.equal(count(land), 1, 'each only once')
})

test('Beside a lamp the corners stop half way, and go on once it is dark', () => {
  const world = stand(136, 74)
  const { run, land, thing, press } = world
  const lamp = thing('cellar-lamp')
  // The lamp is off at first, so she pulls it on.
  world.to(131)
  if (!lamp.lit) press()
  assert.ok(lamp.lit)
  world.to(136)
  run('down', 700)
  assert.equal(count(land), 0)
  assert.ok(thing('stamp-wall').frame.open)
  run('', 10)
  world.to(131)
  press()
  assert.ok(!lamp.lit)
  world.to(136)
  run('down', 300)
  assert.equal(land.kept.stamps, 'c')
})

test('The chair on the lawn and the great square', () => {
  const lawn = stand(46, 54)
  lawn.run('left', 90, () => lawn.h.x < at(45, 0).x)
  lawn.run('left+jump', 26)
  lawn.run('left', 40, () => colOf(lawn.h.x) <= 43)
  lawn.run('', 30)
  lawn.run('down', 300)
  assert.equal(lawn.land.kept.stamps, 'l', where(lawn.h))
  const hall = stand(102, 70)
  hall.run('left+jump', 30)
  hall.run('left', 40, () => colOf(hall.h.x) < 100)
  hall.run('', 60)
  hall.run('down', 300)
  assert.equal(hall.land.kept.stamps, 'h', where(hall.h))
  // When it has gone home, on the floor where it stood.
  const found = ['on:road/home-thumbnail', 'thumbnail/big', 'on:thumbnail/flue']
  const later = stand(99, 74, { found })
  later.run('down', 300)
  assert.equal(later.land.kept.stamps, 'h', where(later.h))
})

test('With all five the last frame fills and the block lets her down', () => {
  const world = stand(180, 32, { kept: { stamps: 'jlhc' } })
  const { h, w, run, land, thing, press } = world
  assert.ok(!w.on(land, 'stamps'))
  run('right', 200)
  assert.ok(colOf(h.x) < 182, where(h))
  // Whatever grazes there may stand between them for a moment.
  assert.ok(run('', 1200, () => w.target(h)?.it === thing('stone-block')))
  press()
  assert.ok(w.time - thing('stone-block').knocked < 1)
  // The last one was taken somewhere else, and she comes back.
  const later = reopened(world, 180, 32, { kept: { stamps: 'jlhcs' }, found: ['on:thumbnail/stamps'] })
  later.run('', 300)
  assert.ok(later.w.kept(later.thing('stone-block')))
  later.to(182)
  later.press()
  later.run('down', 120)
  later.run('', 200)
  assert.ok(rowOf(later.h.y) > 36, where(later.h))
  // And out again, by the rope that hangs in the hole.
  later.to(183)
  later.run('up', 300)
  later.run('left+jump', 60)
  later.run('', 60)
  // A passing member of the flock can carry her for the last two squares.
  const onSheep = later.h.ground?.name?.startsWith('grazer-')
  assert.equal(rowOf(later.h.y), onSheep ? 30 : 32, where(later.h))
  assert.ok(colOf(later.h.x) < 182 && later.h.ground)
  const album = reopened(later, 148, 42, { kept: { stamps: 'jlhcs' } })
  album.run('', 60)
  assert.ok(album.w.kept(album.thing('stamp-wall')))
  album.press()
  assert.ok(album.w.paper.leaves.length > 0)
})

test('Half way along the cable the basket goes slowly for whoever sits, and there is the picture of the sky', () => {
  const { h, w, run, land } = stand(230, 52)
  // The canopy builds the ropeway; here only its other end stands somewhere.
  const floor = Array.from({ length: 20 }, (_, row) => (row > 17 ? '#' : '.').repeat(40))
  const far = w.raise({
    id: 'pylons',
    at: [-4640, -1804],
    rooms: [{ at: [0, 0], map: floor }],
    things: [],
  })
  const from = { x: -4552, y: -1516 }
  const to = [
    { x: -5872, y: -1190 },
    { x: -5992, y: -1084 },
  ]
  w.add(far, { ...ropeway({ to }), ...from, homeX: from.x, homeY: from.y })
  run('', 30)
  run('use')
  assert.ok(run('', 3600, () => w.target(h)?.label === 'Climb in'))
  run('', 30)
  run('use')
  run('', 30, () => h.ride)
  assert.ok(h.ride)
  while (h.ride && h.x < -5500) run('', 10)
  assert.equal(count(land), 0)
  while (h.ride && !count(land)) run('down', 10)
  assert.equal(land.kept.stamps, 's')
  assert.ok(Math.abs(h.x + 5272) < 170)
  assert.ok(
    run('', 3600, () => !h.ride),
    'and it goes on',
  )
})

// ---- 12, the sparrow

const both = ['item:sparrow', 'item:key']

test('Without the bird or without the key nothing happens to it that could not happen again', () => {
  const none = stand(151, 56)
  assert.ok(none.w.target(none.h)?.it !== none.thing('sparrow'))
  const world = stand(151, 56, { found: ['item:sparrow'] })
  const { w, h, run, thing, press, land } = world
  press()
  assert.ok(w.on(land, 'perched'))
  for (let n = 0; n < 3; n++) press()
  assert.ok(!thing('sparrow').does && !h.hold)
  run('', 60)
  // It sits there when she is back with the key.
  const later = reopened(world, 151, 56, { found: [...w.found, 'item:key'] })
  assert.equal(later.w.target(later.h)?.label, 'Wind')
})

test('Too short, too long, jumped away: it runs down. Let go when it looks: it sings, and the lens is hers', () => {
  const world = stand(151, 56, { found: both })
  const { w, h, run, thing, press, land } = world
  press()
  const it = thing('sparrow')
  const ended = () => !it.does
  run('use', 60)
  run('', 10)
  assert.equal(it.does, 'down')
  assert.ok(run('', 400, ended))
  // She hears it tick and goes on.
  run('use', 900, () => it.does === 'ticks')
  assert.equal(it.does, 'ticks')
  run('', 10)
  assert.ok(!h.hold)
  assert.ok(run('', 600, ended))
  run('use', 60)
  run('use+jump', 5)
  assert.equal(it.does, 'down')
  assert.ok(run('', 400, ended))
  assert.ok(!w.found.has('item:lens'))
  run('', 60)
  // Now she lets go as it looks at her, a third of a second late like everybody.
  run('use', 900, () => it.head === 2)
  run('use', 40)
  run('', 10)
  assert.equal(it.does, 'hops')
  assert.ok(run('', 1200, ended))
  assert.ok(w.kept(it) && w.found.has('item:lens') && land)
  // It can be wound again for the pleasure of it.
  run('', 60)
  run('use', 900, () => it.head === 2)
  run('', 1300)
  assert.ok(w.kept(it) && !it.does)
})

// ---- 7, lantern 1 goes indoors

/** She stands on the jetty with lantern 1 and sets it down before the cliff, so that the small door stays. */
function atTheCliff() {
  const world = stand(198, 52)
  const { h, w, run, press, thing } = world
  press()
  assert.ok(w.carried === thing('lantern-1'))
  run('left', 400, () => colOf(h.x) <= 191)
  run('', 10)
  press('down+use', 60)
  assert.ok(!w.carried)
  return world
}

test('A lantern never gets past the paper wall, however she holds it', () => {
  const { h, run, press, thing, w } = atTheCliff()
  press()
  run('down+left', 700, () => colOf(h.x) < 184)
  run('', 30)
  assert.ok(w.carried === thing('lantern-1'), where(h))
  run('left', 400)
  assert.equal(colOf(h.x), 173, where(h))
  // Thrown against it as well.
  press()
  run('', 200)
  assert.ok(thing('lantern-1').x > at(172, 0).x)
  assert.ok(!w.kept(thing('paper-wall')))
})

test('With a boot in the place of the wall she carries the lantern into the house', () => {
  const world = atTheCliff()
  const { h, run, press, thing, w } = world
  run('down+left', 400, () => colOf(h.x) < 184)
  run('', 30)
  run('left', 600, () => colOf(h.x) <= 166)
  run('', 20)
  press()
  assert.ok(w.carried === thing('boot'), w.carried?.name)
  world.to(172)
  press('down+use', 40)
  assert.equal(colOf(thing('boot').x), 172)
  run('right', 300, () => colOf(h.x) >= 184)
  // Its sill is as high as a step.
  run('right+jump', 20)
  run('down+right', 400, () => colOf(h.x) >= 191)
  run('', 30)
  press()
  assert.ok(w.carried === thing('lantern-1'), where(h))
  run('down+left', 700, () => colOf(h.x) < 184)
  run('', 20)
  assert.ok(
    run('left', 700, () => colOf(h.x) <= 160),
    where(h),
  )
  assert.ok(w.kept(thing('paper-wall')))
  // The boot may go now. What stands behind her in the light stands there for good.
  run('', 60)
  const later = reopened(world, 155, 56)
  assert.ok(later.w.kept(later.thing('paper-wall')))
})

// ---- 10, the contrary door

/** She lifts a lantern that somebody has already brought as far as the cellar. */
function inTheCellar() {
  const world = stand(144, 73)
  given(world, 'lantern-2')
  return world
}
/** Up the steps of the cellar as far as she gets. */
function east({ h, run }, col) {
  for (let n = 0; n < 8 && colOf(h.x) < col; n++) {
    run('right', 60, () => colOf(h.x) >= col)
    if (colOf(h.x) < col) run('right+jump', 24, () => colOf(h.x) >= col)
  }
  run('', 40)
}

test('With the lantern a wall, without it only rock: neither alone leads to the nook', () => {
  const lit = inTheCellar()
  east(lit, 158)
  assert.equal(colOf(lit.h.x), 155, where(lit.h))
  const dark = stand(148, 70)
  east(dark, 170)
  assert.ok(colOf(dark.h.x) < 162, where(dark.h))
  dark.run('down+right', 200)
  assert.ok(colOf(dark.h.x) < 162, where(dark.h))
})

test('The bottle in the thin wall, the lantern before the way, and the nook is found', () => {
  const world = stand(146, 70)
  const { h, w, run, press, thing } = world
  world.to(148)
  press()
  const bottle = thing('wicker-bottle')
  assert.ok(w.carried === bottle, w.carried?.name)
  // Nothing else there answers E while her hands are full. It is set down one square before her.
  world.to(155)
  press('use', 40)
  assert.equal(colOf(bottle.x), 156)
  world.to(150)
  const lantern = given(world, 'lantern-2')
  run('right', 400, () => colOf(h.x) >= 159)
  assert.ok(colOf(h.x) >= 159, where(h))
  run('', 10)
  press('down+use', 40)
  assert.ok(!w.carried)
  run('right', 60)
  run('right+jump', 24)
  run('down+right', 500, () => colOf(h.x) >= 167)
  assert.ok(colOf(h.x) >= 167, where(h))
  run('', 40)
  assert.ok(w.kept(thing('contrary-door')))

  // The lantern goes home behind her back. The lamp in the nook has a chain, and lets her out.
  release(w, lantern)
  Object.assign(lantern, at(104, 72))
  run('', 60)
  run('down+left', 200)
  assert.ok(colOf(h.x) > 165, where(h))
  world.to(168)
  press()
  assert.ok(thing('nook-lamp').lit)
  run('', 30)
  assert.ok(
    run('down+left', 600, () => colOf(h.x) < 161),
    where(h),
  )
  // Loaded in there she gets out as well.
  const later = reopened(world, 170, 70)
  later.run('left', 200)
  assert.ok(
    later.run('down+left', 600, () => colOf(later.h.x) < 161),
    where(later.h),
  )
})

// ---- 9 once more, all of it on foot

/** Along with leaps until she is there, as somebody does who holds the key down. */
function leap({ h, run }, way, col, seconds = 30) {
  const there = () => (way === 'right' ? h.x >= at(col, 0).x : h.x <= at(col, 0).x)
  for (let n = 0; n < seconds * 2.4 && !there(); n++) {
    run(way + '+jump', 36, there)
    run(way, 14, there)
  }
  run('', 70)
  return there()
}

/** The moths have gone down into the hall, and she stands before the lantern they sit on. */
function furry(world) {
  const { h, run, press, thing, land } = world
  world.to(105)
  press()
  assert.ok(!thing('lamp-a').lit)
  assert.ok(run('', 1800, () => mothsOn(land) === thing('lantern-2') && thing('lantern-2').cover > 0.9))
  press()
  assert.ok(thing('lamp-a').lit)
  run('left', 200, () => colOf(h.x) <= 99)
  run('', 260)
  assert.ok(rowOf(h.y) >= 68, where(h))
  world.to(104)
}

test('In its coat of moths the lantern comes up the glass, and at the bell it burns', () => {
  const world = stand(103, 42, { found: ['on:thumbnail/lent'] })
  const { h, w, run, thing, land, press } = world
  furry(world)
  press()
  const lantern = thing('lantern-2')
  assert.ok(w.carried === lantern)
  leap(world, 'left', 88)
  assert.ok(leap(world, 'left', 54), where(h))
  assert.ok(leap(world, 'left', 46), where(h))
  run('', 60)
  assert.ok(w.carried === lantern && lantern.cover > 0.9)
  // Over the mouth of the tunnel.
  run('right', 200, () => h.x >= at(49, 0).x)
  run('right+jump', 60)
  run('right', 40, () => h.ground)
  assert.equal(rowOf(h.y), 54, where(h))
  assert.ok(leap(world, 'right', 80), where(h))
  assert.equal(rowOf(h.y), 32, where(h))
  world.to(81)
  assert.ok(leap(world, 'right', 95), where(h))
  assert.equal(rowOf(h.y), 22, where(h))
  // Over the hole, and up to the arm.
  world.to(94)
  run('right', 60, () => h.x >= at(95, 0).x)
  run('right+jump', 60)
  run('right', 60, () => colOf(h.x) >= 104)
  run('', 20)
  assert.equal(rowOf(h.y), 22, where(h))
  world.to(109)
  press()
  assert.ok(thing('cradle').has === lantern)
  press()
  assert.ok(thing('summit-ring').glass)
  world.to(104)
  press()
  run('', 400)
  assert.ok(!w.on(land, 'flue'), 'it wears its coat')
  world.to(107)
  press()
  assert.ok(run('', 1200, () => w.on(land, 'flue')))
  assert.ok(run('', 1800, () => mothsOn(land) === thing('lamp-a')))
  // They stay at home, so there is all the time she wants.
  run('', 3000)
  assert.ok(w.on(land, 'flue'))
})

test('Without the coat the glass throws her off, and the hook has the lantern back', () => {
  const world = stand(56, 54)
  const { h, w, run, thing, press } = world
  const lantern = given(world, 'lantern-2')
  let highest = h.y
  for (let n = 0; n < 40; n++) {
    run('right+jump', 36)
    run('right', 14)
    highest = Math.min(highest, h.y)
  }
  assert.ok(rowOf(highest) > 46, 'row ' + rowOf(highest))
  // Thrown away on the glass, it slides down as well. Whoever goes on without it finds it on its hook.
  press()
  run('', 200)
  assert.ok(!w.carried)
  const hall = reopened(world, 104, 72)
  assert.ok(hall.w.target(hall.h)?.it === hall.thing('lantern-2'))
  assert.ok(lantern && thing('lantern-2-hook'))
})

test('With lamp A forgotten the bell still gives her time, and they come back when it is over', () => {
  const found = ['on:thumbnail/lent', 'on:thumbnail/summit-ring']
  const world = stand(109, 22, { found })
  const { h, w, run, thing, land, press } = world
  const lantern = given(world, 'lantern-2')
  press()
  if (!thing('summit-ring').glass) press()
  assert.ok(thing('cradle').has === lantern && thing('summit-ring').glass)
  // The lamp in the gallery is out, and all forty of them come up the chimney to the only light there is.
  w.operate(thing('lamp-a'))
  assert.ok(run('', 3000, () => mothsOn(land) === lantern && lantern.cover > 0.9))
  world.to(104)
  press()
  run('', 400)
  assert.ok(!w.on(land, 'flue'))

  // Saved like this and found again like this.
  const later = reopened(world, 107, 22)
  assert.ok(later.thing('cradle').has === later.thing('lantern-2'))
  if (!later.thing('arm').turn) {
    later.to(104)
    later.press()
    later.run('', 400)
  }
  assert.ok(!later.w.on(later.land, 'flue'))
  later.to(107)
  later.press()
  const since = later.w.time
  assert.ok(later.run('', 1200, () => later.w.on(later.land, 'flue')))
  assert.ok(later.run('', 4000, () => !later.w.on(later.land, 'flue')))
  assert.ok(later.w.time - since > 15, 'only ' + (later.w.time - since))
  // Once more, and this time she goes at once.
  later.press()
  assert.ok(later.run('', 1200, () => later.w.on(later.land, 'flue')))
  later.run('left', 300, () => colOf(later.h.x) <= 100)
  later.run('', 300)
  later.press()
  assert.ok(later.h.ride, where(later.h))
  assert.ok(later.run('', 3000, () => !later.h.ride))
  assert.ok(later.w.on(later.land, 'road/home-thumbnail'))
  assert.ok(h)
})

test('Luz has seen the splinters, and the chimney, and what is gone', () => {
  const world = stand(102, 70, {
    found: ['thumbnail/luz/met', 'on:thumbnail/lent', 'on:thumbnail/bridge'],
  })
  const { w, h, run, press, thing } = world
  press()
  run('', 1400, () => !h.ride)
  Object.assign(h, at(141, 55), { vx: 0, vy: 0, ground: null })
  run('', 60)
  const said = []
  for (let n = 0; n < 12; n++) {
    world.to(colOf(thing('luz').x))
    press()
    said.push(w.line?.text)
    run('', 500)
  }
  assert.ok(said.includes(people.luz.jam), said.join(' | '))
})

test('With the lamp in the porch lit the small door lets her out and in again, without any lantern', () => {
  const { h, w, run, press, thing } = stand(183, 52)
  press()
  assert.ok(thing('porch-lamp').lit)
  run('right+jump', 24)
  run('right', 40)
  assert.ok(
    run('down+right', 500, () => colOf(h.x) >= 191),
    where(h),
  )
  run('', 20)
  run('right+jump', 30)
  run('right', 60)
  assert.ok(colOf(h.x) >= 194, where(h))
  // The other way it is a hole in the rock again, and it is open.
  run('left', 200, () => colOf(h.x) <= 191)
  run('', 20)
  assert.ok(
    run('down+left', 700, () => colOf(h.x) <= 184),
    where(h),
  )
  assert.ok(!w.carried)
})
