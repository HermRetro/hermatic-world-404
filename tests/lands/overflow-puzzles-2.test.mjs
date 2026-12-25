import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/overflow/index.js'
import { feel, longer } from '../../src/lands/overflow/parts/address.js'
import { chair } from '../../src/lands/kit/parts/loads/chair.js'
import { dot } from '../../src/lands/overflow/parts/dot.js'
import { places } from '../../src/lands/overflow/parts/site-map.js'
import { squares } from '../../src/lands/kit/parts/squares/list.js'

// Puzzles 6 to 10. Columns and rows are the land's, a row is that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y)
const start = (col, row, { kept = {}, ...more } = {}) => {
  const world = open('overflow', { ...at(col, row), kept: { ...def.fresh, ...kept }, ...more })
  world.run('', 30)
  return world
}
/** The same game, saved and loaded, with her somewhere else. */
const again = ({ w, land }, col, row) =>
  start(col, row, { kept: structuredClone(land.kept), found: [...w.found] })
const goTo = ({ h, run }, x) => run(h.x < x ? 'right' : 'left', 600, () => Math.abs(h.x - x) < 3)
const hop = ({ h, run }, way) => {
  run(way + '+jump', 40)
  run(way, 60, () => h.ground)
}

// ---- 6, A room to let

const third = (land) => land.things.find((one) => one.art === 'overflow-3')

test('6: on its shelf nobody gets in, and the Arrow takes the whole house to the cliff', () => {
  const world = start(150, 36, { kept: { crumb: 6, sock: 3 } })
  const { w, h, run, land, thing } = world
  const [house, one] = [thing('window'), thing('arrow')]
  assert.equal(colOf(house.x) + ',' + rowOf(house.y), '155,30')
  run('down', 200)
  assert.equal(third(land).mode, 'wait', 'the square does not come through the wall')
  assert.ok(run('', 600, () => one.held === house))
  assert.ok(run('', 3000, () => land.kept.window === 3))
  assert.equal(colOf(house.x) + ',' + rowOf(house.y), '46,36')
  run('', 200)

  // In at the door that was against the rock.
  const next = again(world, 53, 39)
  const [her, room] = [next.h, next.thing('window')]
  assert.equal(colOf(room.x), 46, 'loaded again it stands where it was put down')
  hop(next, 'left')
  hop(next, 'left')
  goTo(next, room.x + 10)
  next.run('', 20)
  assert.equal(rowOf(her.y), 35, where(her))
  next.run('down', 900, () => next.w.found.has('square:overflow-3'))
  assert.ok(next.w.found.has('square:overflow-3'))
  next.run('', 30)

  // The pane opens from inside, and for good.
  next.run('left', 200)
  assert.ok(her.x > room.x - 48, 'it is shut')
  assert.equal(next.w.target(her)?.label, 'Open')
  next.run('use', 60)
  next.run('left', 200, () => her.x < room.x - 60)
  assert.ok(her.x < room.x - 60, where(her))
  assert.ok(w.found && h && again(next, 44, 34).thing('window-pane').up === 1)
})

test('6: from outside the pane only answers, and beside the house stays the hatch', () => {
  const world = start(41, 36, { kept: { window: 3 } })
  const { w, h, run, thing } = world
  run('right', 60)
  assert.ok(h.x < thing('window').x - 56)
  assert.equal(w.target(h)?.label, 'Knock')
  run('use', 60)
  assert.equal(thing('window-pane').up, 0)
  goTo(world, at(35, 0).x)
  assert.equal(w.target(h)?.it, thing('hatch'))
})

test('6: she stays inside while it flies back, and nothing in it is lost', () => {
  const world = start(46, 34, { kept: { crumb: 3, sock: 6, window: 3 } })
  const { h, run, land, thing } = world
  const house = thing('window')
  // Set down in its floor she needs a moment to come out on top of it.
  run('', 30)
  assert.equal(rowOf(h.y), 35, where(h))
  assert.ok(run('', 4000, () => land.kept.window === 6))
  assert.ok(!h.rewound)
  assert.ok(Math.abs(h.x - house.x) < 56 && rowOf(h.y) === 29, where(h))
  assert.ok(Math.abs(third(land).x - house.x) < 40 && third(land).mode !== 'home')
  // Its door is against the rock again, so the pane is the way out.
  run('left', 200)
  run('use', 60)
  run('left', 300, () => h.x < house.x - 70)
  run('', 200, () => h.ground)
  assert.ok(h.x < house.x - 60 && !h.rewound, where(h))
})

test('6: it does not come down on the lake, and the lake not on it', () => {
  for (const [crumb, sock, window] of [
    [6, 1, 6],
    [1, 3, 3],
  ]) {
    const { run, land, thing } = start(100, 53, { kept: { crumb, sock, window } })
    assert.ok(run('', 4000, () => thing('mouse').mood === 'no'))
    assert.ok(run('', 4000, () => thing('mouse').mood === 'pause'))
    assert.equal(land.kept.window, window)
    assert.ok(!thing('arrow').held)
  }
})

test('6: with the lake gone it fits into the dip and out again', () => {
  const kept = { crumb: 6, sock: 1 }
  const world = start(100, 53, { kept, found: ['on:overflow/free'] })
  const { run, land, thing } = world
  assert.ok(run('', 4000, () => land.kept.window === 1))
  const { x, y } = thing('window')
  assert.equal(rowOf(y), 58)
  assert.equal(x, at(118, 0).x)
  const next = again(world, 100, 53)
  Object.assign(next.land.kept, { crumb: 1, sock: 6 })
  const back = again(next, 100, 53)
  assert.ok(back.run('', 4000, () => back.land.kept.window === 6))
})

// ---- 7, Not quite the end

test('7: the bar always ends on a notch, and with nothing in the track the hole stays covered', () => {
  const world = start(207, 31)
  const { h, run, thing } = world
  const bar = thing('bar')
  Object.assign(h, at(233, 26))
  assert.ok(run('', 200, () => h.ground === bar))
  for (const wait of [3, 20, 45]) {
    run('', wait)
    run('jump', 30)
    run('', 200, () => h.ground === bar)
  }
  assert.ok(run('', 1200, () => bar.s === 22 * 16))
  assert.equal(thing('hillside').y0 - thing('hillside').y, 44 * 16)
  // The rock with the pump is in front of the hole in rows 39 and 40.
  const covers = (row) => {
    const { x, y } = at(208, row)
    return world.w.boxes.some((b) => b.left <= x && b.right > x && b.top <= y - 8 && b.bottom >= y)
  }
  assert.ok(covers(40) && covers(41))
  // From the arrow it runs back up,.
  Object.assign(h, at(206, 56))
  run('', 30)
  run('use', 1)
  assert.ok(bar.rising)
  assert.ok(run('', 1200, () => bar.s === 0))
})

test('7: with the crate in the track it ends one square early, and she crawls in', () => {
  const world = start(207, 31)
  const { h, w, run, land, thing } = world
  const [bar, crate] = [thing('bar'), thing('hill-crate')]
  const col = () => (h.x - def.at[0]) / 16
  run('right+jump', 40)
  run('right', 120, () => col() > 216.6)
  run('', 40)
  run('use', 1)
  assert.ok(w.carried === crate)
  run('', 30)
  run('right+jump', 40)
  run('right', 100, () => h.ground)
  run('right', 400, () => col() > 229.5)
  run('right', 60, () => col() > 230.8)
  run('', 200)
  for (let n = 0; n < 9 && h.y < at(0, 56).y - 4; n++) {
    run('down', 6)
    run('', 60)
  }
  run('right', 6)
  run('', 10)
  run('down+use', 2)
  run('', 60)
  assert.ok(!w.carried && rowOf(crate.y) === 56)
  for (let n = 0; n < 14 && h.y > at(0, 29).y + 4; n++) {
    run('jump', 40)
    run('', 40)
  }
  run('right+jump', 40)
  run('right', 60, () => col() > 233)
  run('', 900)
  assert.equal(Math.round(bar.s), 21 * 16, 'one square early')
  run('left', 200, () => col() < 222.5)
  for (const wait of [60, 40, 60]) {
    run('left+jump', 30)
    run('left', wait)
  }
  run('left', 200, () => col() < 208.6)
  assert.ok(
    run('down+left', 600, () => col() < 204),
    where(h),
  )
  assert.equal(rowOf(h.y), 41)
  // Sitting there she does not lose the hill, and the word is hers.
  run('', 1400)
  assert.equal(Math.round(bar.s), 21 * 16)
  goTo(world, thing('word-moon').x)
  run('use', 2)
  assert.equal(land.kept.word, 'moon')
  assert.ok(run('right+down', 900, () => col() > 209))
})

test('7: half-way down the house comes level, its board lifts, and what is under it is hers', () => {
  const world = start(206, 31, { kept: { thumb: 10 } })
  const { run, thing, land, w } = world
  const board = thing('loose-board')
  assert.equal(thing('bar').s, 160)
  assert.ok(!w.on(land, 'board'))
  Object.assign(world.h, { x: board.x + 10, y: board.y - 1, vy: 0 })
  run('', 30)
  assert.equal(w.target(world.h)?.label, 'Lift')
  run('use', 60)
  assert.ok(w.on(land, 'board'))
  assert.ok(run('down', 900, () => w.found.has('square:overflow-5')))
})

/** She has fetched the crate and lays it down where she stands, at a column and a row. */
function lays(world, col, row) {
  const { w, h, run, thing } = world
  const crate = thing('hill-crate')
  w.gear.tools.carry.lift(crate)
  Object.assign(h, { ...at(col, row), vx: 0, vy: 0 })
  run('', 60)
  run('down+use', 2)
  run('', 60)
  assert.ok(!w.carried)
  return crate
}

test('7: the crate left on the hill, in the frame, on the bar or carried off is there again', () => {
  for (const [col, row] of [
    [222, 34],
    [212, 31],
    [230, 56],
    [212, 56],
    [198, 56],
  ]) {
    const world = start(207, 31)
    const { h, run, thing } = world
    lays(world, col, row)
    Object.assign(h, { ...at(200, 56), vx: 0, vy: 0 })
    run('', 1500)
    run('left', 1500, () => colOf(h.x) < 150)
    run('', 300)
    assert.ok(thing('bar').s % 32 < 1, 'the bar stands on a notch')
    const later = again(world, 207, 31)
    const found = later.thing('hill-crate')
    assert.ok(found.aboard === later.thing('hillside') && !found.gone, `${col},${row}`)
    assert.equal(rowOf(found.y), 29)
  }
})

test('7: with the crate for a weight the bar goes to its end, and from the arrow it comes back', () => {
  const world = start(207, 31)
  const { h, run, thing } = world
  const bar = thing('bar')
  const crate = lays(world, 233, 28)
  Object.assign(h, { ...at(200, 56), vx: 0, vy: 0 })
  assert.ok(
    run('', 1500, () => bar.s === 22 * 16),
    `${bar.s / 16}, the crate at ${where(crate)}`,
  )
  goTo(world, thing('arrow-below').x)
  run('use', 2)
  assert.ok(run('', 1500, () => bar.s < 20 * 16))
})

test('7: saved while the hill is on its way, the hill is where she has seen it', () => {
  const world = start(207, 56, { kept: { thumb: 20 } })
  const { run, thing, land } = world
  goTo(world, thing('arrow-below').x)
  run('use', 2)
  const bar = thing('bar')
  assert.ok(run('', 900, () => bar.s < 12.5 * 16 && bar.s % 16 > 4))
  const later = again(world, 207, 56)
  const other = later.thing('bar')
  assert.ok(Math.abs(land.kept.thumb * 16 - bar.s) < 1 && Math.abs(other.s - bar.s) < 32)
  later.run('', 120)
  assert.equal(other.s % 32, 0, 'and it ends on a notch')
})

test('7: whoever is loaded in the Reading Room gets out again', () => {
  const world = start(203, 41, { kept: { thumb: 21 } })
  const { h, run, thing } = world
  run('', 1500)
  assert.equal(thing('bar').s, 21 * 16)
  assert.ok(
    run('right+down', 900, () => colOf(h.x) > 209),
    where(h),
  )
})

// ---- 8, Taken along

test('8: taken up to the hanging step she lets down the rope, and it is a way up for good', () => {
  const world = start(83, 50, { kept: { crumb: 5, sock: 4 } })
  const { h, run, thing, w } = world
  assert.ok(run('down', 3000, () => h.ground && rowOf(h.y) === 26))
  run('', 40)
  goTo(world, at(81, 0).x + 4)
  assert.equal(w.target(h)?.label, 'Let down')
  run('use', 90)
  assert.ok(w.kept(thing('step-cord')))

  const next = again(world, 83, 51)
  const { x } = at(82, 0)
  goTo(next, x)
  next.run('', 20)
  assert.ok(
    next.run('up', 1500, () => rowOf(next.h.y) <= 26 && !next.h.hold) || next.h.hold,
    where(next.h),
  )
  next.run('left+jump', 30)
  next.run('left', 60, () => next.h.ground)
  assert.equal(where(next.h).split(',')[1], '26', where(next.h))
})

test('8: whoever gets up on the way comes down on her feet', () => {
  const world = start(83, 50, { kept: { crumb: 5, sock: 4 } })
  const { h, run, thing } = world
  const one = thing('arrow')
  assert.ok(run('down', 1200, () => one.held === h))
  run('down', 200)
  run('jump', 20)
  assert.ok(run('', 600, () => h.ground))
  assert.ok(!h.rewound && !one.held)
  assert.equal(rowOf(h.y), 51, where(h))
})

test('8: a chair that stands there is taken instead of her, and comes to no harm', () => {
  const world = start(86, 52, { kept: { crumb: 5, sock: 4 } })
  const { w, land, run, thing } = world
  const seat = w.add(land, { ...chair(), id: 'tried', ...at(83, 51) })
  assert.ok(run('down', 2400, () => thing('arrow').held === seat))
  assert.ok(!world.h.hold)
  assert.ok(run('', 3000, () => !thing('arrow').held))
  run('', 200)
  assert.equal(colOf(seat.x) + ',' + rowOf(seat.y), '78,26')
})

test('8: whoever is carried past the rope in the roof can change to it, on the lake or under the tip', () => {
  const kept = { crumb: 5, sock: 6 }
  const world = start(83, 50, { kept })
  const { h, run, thing } = world
  const rope = at(126, 0).x
  assert.ok(run('down', 3000, () => h.x > rope - 4 && thing('arrow').held === h))
  run('up+jump', 3)
  assert.ok(run('up', 400, () => rowOf(h.y) < 13 && h.hold?.kind === 'rope'))
  run('right+jump', 30)
  run('right', 200, () => h.ground)
  assert.equal(rowOf(h.y), 14, where(h))

  const lake = start(123, 56)
  const big = lake.thing('big')
  assert.ok(lake.run('', 6000, () => !lake.thing('arrow').held && Math.abs(big.y - at(0, 58).y) < 14))
  Object.assign(lake.h, { x: big.x, y: big.y - big.h - 2, vy: 0 })
  assert.ok(lake.run('', 4000, () => Math.abs(lake.h.x - rope) < 8 && lake.h.y < at(0, 30).y))
  assert.ok(lake.run('up', 400, () => rowOf(lake.h.y) < 13))
  // And down again to its end, and off.
  lake.run('down', 300)
  lake.run('left+jump', 30)
  assert.ok(
    lake.run('', 600, () => lake.h.ground),
    where(lake.h),
  )
  assert.ok(!lake.h.rewound)
})

// ---- 9, Before anyone came

const slab = (n) => at(47 + 3 * n, 0).x
const onSlab = (n, more) => {
  const world = start(72, 67, more)
  Object.assign(world.h, { x: slab(n), y: at(0, 67).y - 2 })
  world.run('', 30)
  return world
}
/** So many landings on the slab she stands on. */
const landings = ({ h, run }, many) => {
  for (let n = 0; n < many; n++) {
    run('jump', 30)
    run('', 200, () => h.ground || h.y > at(0, 70).y)
    run('', 30)
  }
}

test('9: without its corner the counter thinks better of it', () => {
  const world = start(72, 67)
  const { w, h, run, thing, land } = world
  goTo(world, slab(5))
  landings(world, 1)
  assert.equal(thing('great').digits, '000402')
  assert.ok(run('', 400, () => thing('great').digits === '000403'))
  assert.equal(rowOf(h.y), 67)
  assert.ok(!w.on(land, 'nobody'))
  assert.equal(land.kept.counts, false)
})

test('9: with the dot before the nought eight landings are enough, also after a save in the middle', () => {
  const world = start(72, 67, { found: ['home:overflow-1'] })
  const { w, run, thing, land } = world
  run('', 300)
  assert.equal(thing('great').digits, '000404', 'whole, it counts her as well')
  w.gear.tools.carry.lift(w.add(land, { ...dot(), x: world.h.x, y: world.h.y }))
  run('', 10)
  // Over the empty fifth one to the 4, and to the notch at its right side.
  goTo(world, slab(5) - 16)
  run('left+jump', 30)
  run('left', 8)
  run('', 60)
  assert.equal(colOf(world.h.x) > 54 && rowOf(world.h.y), 67, where(world.h))
  goTo(world, slab(3) + 24 - 10)
  assert.equal(w.target(world.h)?.label, 'Set in')
  run('use', 60)
  assert.equal(thing('great').dot, 3)
  assert.ok(!w.carried)
})

test('9: at nought the door in the cellar opens, and somebody comes', () => {
  const world = onSlab(5, { kept: { counter: '0004.02', counts: true }, found: ['home:overflow-1'] })
  const { w, h, run, land } = world
  landings(world, 2)
  assert.equal(land.kept.counter, '0004.00')
  assert.ok(
    run('', 400, () => h.ground && rowOf(h.y) === 76),
    'she falls through what she has emptied',
  )

  const next = onSlab(3, { kept: structuredClone(land.kept), found: [...w.found] })
  landings(next, 4)
  assert.equal(next.land.kept.counter, '0000.00')
  assert.ok(next.run('', 400, () => next.w.on(next.land, 'nobody')))
  assert.equal(next.land.kept.gold, false)
  next.run('', 300, () => next.h.ground)
  assert.ok(next.run('left', 600, () => colOf(next.h.x) < 34))
  assert.equal(rowOf(next.h.y), 76)
  next.run('down', 500)
  assert.ok(next.thing('vista').since < 0, 'five seconds are long')
  assert.ok(next.run('down', 1800, () => next.w.kept(next.thing('vista'))))
  next.run('', 60)
  assert.equal(next.land.kept.counter, '000001')
  assert.ok(w && !next.h.rewound)

  // Whoever comes from now on is counted.
  const later = again(next, 33, 75)
  assert.ok(later.w.on(later.land, 'nobody'))
  assert.ok(later.run('left', 300, () => colOf(later.h.x) < 40))
  assert.equal(later.thing('great').digits, '000001')
})

test('9: whoever comes down the hole is counted, whoever goes up is not', () => {
  const kept = { counter: '0004.04', counts: true }
  const { h, run, land, w } = start(100, 53, { kept, found: ['home:overflow-1'] })
  w.lands.get('overflow')
  Object.assign(h, { x: -1056, y: 2240, vx: 0, vy: 60, ground: null, lastFloor: 2240 })
  assert.ok(run('', 1200, () => h.ride))
  assert.ok(run('', 1200, () => !h.ride))
  run('', 60)
  assert.equal(land.kept.counter, '0004.05')
})

test('9: four hundred and four landings without a dot open the same door, in gold', () => {
  const world = onSlab(5, {
    kept: { counter: '000001', counts: true },
    found: ['home:overflow-1'],
  })
  const { w, run, land } = world
  landings(world, 1)
  assert.ok(run('', 400, () => w.on(land, 'nobody')))
  assert.equal(land.kept.gold, true)
})

test('9: a dot in the wrong notch, taken out again, dropped into the cellar: nothing is lost by it', () => {
  const world = start(72, 67, { found: ['home:overflow-1'] })
  const { w, h, run, thing, land } = world
  run('', 300)
  const great = thing('great')
  const ball = w.add(land, { ...dot(), x: h.x, y: h.y })
  w.gear.tools.carry.lift(ball)
  run('', 10)
  // Before the last digit: one landing on the 4 behind it, and that part is at three.
  Object.assign(h, { x: slab(5) - 24 + 10, y: at(0, 67).y })
  run('', 20)
  assert.equal(w.target(h)?.label, 'Set in')
  run('use', 60)
  assert.equal(great.dot, 4)
  assert.equal(land.kept.counter, '00040.4')
  Object.assign(h, { x: slab(5), y: at(0, 67).y })
  run('', 20)
  landings(world, 1)
  assert.equal(great.digits, '000403')
  // She thinks better of it. What has been landed stays.
  goTo(world, slab(5) - 24 + 10)
  assert.equal(w.target(h)?.label, 'Take')
  run('use', 20)
  assert.ok(great.dot === null && w.carried?.what === 'dot')
  assert.equal(land.kept.counter, '000403')
  // Laid down over the hole it is in the cellar, and there it is picked up again.
  run('left', 30)
  assert.ok(run('left', 400, () => h.ground && rowOf(h.y) === 76))
  run('down+use', 2)
  run('', 60)
  const down = land.things.find((one) => one.what === 'dot' && !one.gone)
  assert.ok(down && !w.carried && rowOf(down.y) === 76)
  goTo(world, down.x)
  run('use', 10)
  assert.ok(w.carried === down)
})

test('9: landings with the dot in the notch before the last three are the short way, and calm shows them too', () => {
  const world = onSlab(5, { kept: { counter: '0004.04', counts: true }, found: ['home:overflow-1'] })
  world.w.reduced = true
  landings(world, 4)
  assert.equal(world.land.kept.counter, '0004.00')
  assert.equal(world.thing('great').shown.join(''), '000400')
})

// ---- 10, Nobody is home

const words = ['hello', 'home', 'snail', 'moon', 'is', 'all', 'nowhere', 'nobody']

test('10: of all rows of the eight words exactly one fits the comb', () => {
  const fitting = []
  const grow = (text) => {
    for (const word of words) {
      const next = longer(text, word)
      if (!next) continue
      if (next.length === 14 && feel(next).fits === 14) fitting.push(next)
      grow(next)
    }
  }
  grow('')
  assert.deepEqual(fitting, ['nobody is home'])
})

const key = (world, name) => {
  goTo(world, world.thing('key-' + name).x)
  world.run('', 10)
  assert.equal(world.w.target(world.h)?.it, world.thing('key-' + name))
  world.run('use', 2)
}
const settled = ({ run, thing }) => run('', 1600, () => thing('address').phase === 'rest')

test('10: word by word it comes down, and at the end the sentence is a bridge to the blue door', () => {
  const world = start(78, 26, { kept: { word: 'nobody' } })
  const { w, h, run, land, thing } = world
  const comb = thing('address')
  const high = comb.lift
  key(world, 'enter')
  key(world, 'enter')
  assert.equal(land.kept.address, 'nobody', 'twice in a hurry is once')
  settled(world)
  assert.ok(comb.lift < high)
  assert.equal(comb.lit, 6)
  land.kept.word = 'is'
  key(world, 'enter')
  settled(world)

  const next = again(world, 78, 26)
  assert.equal(next.thing('address').lit, 9)
  next.land.kept.word = 'home'
  key(next, 'enter')
  assert.ok(next.run('', 1600, () => next.w.on(next.land, 'map')))
  settled(next)
  // Over the letters, and across both gaps.
  for (let n = 0; n < 60 && colOf(next.h.x) > 45; n++) {
    next.run('left+jump', 30)
    next.run('left', 20)
  }
  assert.equal(where(next.h).split(',')[1], '26', where(next.h))
  assert.ok(next.run('left', 900, () => colOf(next.h.x) < 32))
  assert.ok(w && h && run && !next.h.rewound)
  assert.equal(again(next, 78, 26).thing('address').shown, 14, 'and it stays')
})

test('10: a word that does not fit holds the comb up, and the other key takes it back', () => {
  const world = start(78, 26, { kept: { word: 'home', address: 'nobody' } })
  const { run, land, thing } = world
  const comb = thing('address')
  assert.equal(comb.lit, 6)
  key(world, 'enter')
  assert.ok(run('', 900, () => comb.phase === 'feel'))
  assert.ok(comb.lift > 0, 'a tall letter is in its way')
  settled(world)
  assert.equal(comb.lit, 6, 'what was right is still right')
  key(world, 'back')
  settled(world)
  assert.equal(land.kept.address, 'nobody')
  // Too long a word is not written at all, and nothing is there to be taken back for ever.
  land.kept.word = 'nowhere'
  key(world, 'enter')
  settled(world)
  key(world, 'enter')
  run('', 60)
  assert.equal(land.kept.address, 'nobody nowhere')
  for (let n = 0; n < 4; n++) {
    key(world, 'back')
    settled(world)
  }
  assert.equal(land.kept.address, '')
  assert.equal(comb.shown, 0)
})

test('10: every sentence of words that do not belong leaves the keys working, saved or not', () => {
  for (const row of [['hello'], ['nobody', 'all'], ['snail', 'is'], ['moon', 'is', 'home']]) {
    let world = start(78, 26)
    for (const word of row) {
      world.land.kept.word = word
      key(world, 'enter')
      settled(world)
    }
    const { address } = world.land.kept
    assert.equal(address, row.join(' '))
    world = again(world, 78, 26)
    assert.equal(world.thing('address').shown, address.length)
    assert.ok(!world.w.on(world.land, 'map'))
    for (let n = 0; n < row.length; n++) {
      key(world, 'back')
      settled(world)
    }
    assert.equal(world.land.kept.address, '')
  }
})

test('10: calm, the comb still says how far a word fits', () => {
  const world = start(78, 26, { kept: { word: 'nobody' } })
  world.w.reduced = true
  key(world, 'enter')
  settled(world)
  assert.equal(world.thing('address').lit, 6)
  assert.equal(world.thing('address').shown, 6)
})

test('10: whoever is on the letters when the land wakes up is not caught in them', () => {
  const world = start(50, 24, { kept: { address: 'nobody is' } })
  const { h, run } = world
  assert.ok(h.ground && !h.rewound, where(h))
  assert.ok(
    run('right', 600, () => rowOf(h.y) > 30),
    'where the words end she drops to the cliff',
  )
  assert.ok(run('', 400, () => h.ground))
  assert.ok(!h.rewound)
})

test('10: every loose square has its place on the wall behind the door', () => {
  assert.deepEqual(places.map(([id]) => id).sort(), Object.keys(squares).sort())
  for (const [id, x, y] of places) {
    assert.ok(x >= 0 && x <= 280 && y >= 0 && y <= 72, id)
    for (const [other, u, v] of places)
      if (other !== id) assert.ok(Math.abs(u - x) >= 8 || Math.abs(v - y) >= 8, id + ' on ' + other)
  }
})
