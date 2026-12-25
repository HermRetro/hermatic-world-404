import assert from 'node:assert/strict'
import test from 'node:test'
import canopy from '../../src/lands/canopy/index.js'
import { windAt } from '../../src/lands/kit/parts/currents/winds.js'
import { open } from '../helpers/land.mjs'

const x = (col) => canopy.at[0] + 16 * col + 8
const y = (floor) => canopy.at[1] + 16 * floor
const col = (h) => (h.x - canopy.at[0]) / 16
const row = (h) => (h.y - canopy.at[1]) / 16
/** She stands on the floor with this row, or is let go right over a bough. */
function enter(c, floor, more = {}) {
  const place = { x: x(c), y: y(floor) - 4 }
  const all = open(canopy, { ...place, ...more })
  all.run('', 2)
  Object.assign(all.h, place, { ground: null, vy: 0 })
  all.run('', 60)
  return all
}
const at = ({ h }) => '[' + [col(h), row(h)].map((n) => n.toFixed(1)).join(', ') + ']'
/** Goes sideways until she is past a column, with `keys` besides. */
function walk(all, to, keys = '', most = 900) {
  const way = to > col(all.h) ? 'right' : 'left'
  const there = () => (way === 'right' ? col(all.h) >= to : col(all.h) <= to)
  assert.ok(all.run([way, keys].filter(Boolean).join('+'), most, there), 'to ' + to + ', but ' + at(all))
}
const names = (w) => [...w.found]

test('1. The Boot: jumping off sends it up to its nail, walking back leaves it, and next time it lies there again', () => {
  const all = enter(180, 50)
  const { h, w, run, thing } = all
  const [boot, nail] = [thing('boot'), thing('nail')]
  walk(all, 178.6)
  run('', 80)
  assert.ok(thing('boot-bough').sunk > 2, 'both weigh on it')
  walk(all, 184)
  run('', 60)
  assert.ok(boot.under === thing('boot-bough'), 'walking back does nothing')
  walk(all, 178.4)
  run('', 80)
  run('left+jump', 60)
  run('', 120)
  assert.ok(nail.has === boot && nail.flown === 1, 'it hangs on the nail')
  assert.ok(w.found.has('canopy/nail'))
  assert.ok(row(h) > 54, 'she stands below and has seen it')
  // She goes through the flap and comes back another day.
  const { x: hx, y: hy } = h
  Object.assign(h, { x: -1980, y: -302 })
  run('', 30)
  assert.ok(!nail.has, 'let go of when she left')
  Object.assign(h, { x: hx, y: hy })
  run('', 240)
  assert.ok(boot.under === thing('boot-bough'), 'on the tip again: ' + [boot.x, boot.y])
})

test('The wind: it stands still behind a crown that is let down, in every lane', () => {
  const all = enter(148, 36)
  const { w, thing, run } = all
  const air = (c, r) => Math.abs(windAt(w, x(c), y(r) + 8))
  run('', 120)
  assert.ok(air(121, 34) > 90, 'it blows at the washing')
  assert.ok(air(150, 34) === 0, 'and not east of the Fork')
  thing('draught').extra = 2
  run('', 200)
  for (const r of [31, 32, 33, 34, 35]) assert.ok(air(121, r) < 2, 'row ' + r + ': ' + air(121, r))
  thing('draught').extra = 0
  run('', 200)
  assert.ok(air(121, 34) > 90, 'and again')
})

/** From the moss up onto the bough E and out to its tip. */
function toStone(all) {
  walk(all, 147.6)
  all.run('', 20)
  jumpUp(all, '', 53)
  all.run('jump', 90)
  assert.ok(all.h.ground === all.thing('first'), 'on the bough ' + at(all))
  walk(all, 154)
  all.run('', 60)
}

test('2. First Weights: throwing the stone from the tip sends her to the ledge, and a lamp stays lit there', () => {
  const all = enter(151, 57)
  const { h, w, run, thing } = all
  toStone(all)
  run('use')
  const lies = thing('weight')
  assert.ok(w.carried === lies, 'lifted ' + at(all) + [col(lies), row(lies), thing('first').sunk])
  run('left', 14)
  run('right', 6)
  run('right+use')
  run('right', 200, () => h.ground && row(h) < 46)
  assert.ok(Math.abs(row(h) - 45) < 0.1, 'on the ledge ' + at(all))
  run('', 5)
  assert.ok(w.found.has('on:canopy/ledge'))
})

test('2. First Weights, wrong: from the inner half she only hops, stepping off leaves her below, and the stone comes home', () => {
  const all = enter(151, 57)
  const { h, w, run, thing } = all
  toStone(all)
  run('use')
  walk(all, 149.5)
  run('', 30)
  run('right', 10)
  run('right+use')
  run('', 200)
  assert.ok(row(h) > 47, 'no launch from there ' + at(all))
  // The stone lies in the moss now, and she can take it up again by herself.
  walk(all, 157)
  run('', 60)
  const stone = thing('weight')
  walk(all, (stone.x - canopy.at[0]) / 16 - (stone.x > h.x ? 1 : -1))
  run('use')
  run('', 20)
  assert.ok(w.carried === stone, 'back on her head')
  walk(all, 147.6)
  run('', 20)
  jumpUp(all, '', 53)
  run('jump', 90)
  assert.ok(h.ground === thing('first'), 'up again with the stone ' + at(all))
  walk(all, 154.5)
  run('', 60)
  run('down', 30)
  run('down+use', 2)
  run('', 60)
  assert.ok(stone.under === thing('first'), 'laid down where it was')
  // She leaves it in the moss and goes away.
  run('use')
  walk(all, 157.5)
  run('', 80)
  run('use')
  walk(all, 100)
  run('', 400)
  assert.ok(stone.x === stone.homeX, 'home again')
})

test('3. The Bench: eight finches come to whoever sits still, and getting up throws her onto the balcony', () => {
  for (const up of ['', 'jump', 'down+jump']) {
    const all = enter(182, 29)
    const { h, w, run, thing } = all
    walk(all, 175)
    run('', 60)
    run('down', 760)
    assert.ok(thing('bench-finches').sits === 8, up + ' all of them sit: ' + thing('bench-finches').sits)
    assert.ok(thing('bench').sunk > 5.7, 'and it hangs low: ' + thing('bench').sunk)
    run(up, 6)
    run('left' + (up ? '+jump' : ''), 220, () => h.ground && row(h) < 26)
    assert.ok(Math.abs(row(h) - 25) < 0.1, '"' + up + '" on the balcony ' + at(all))
    run('', 4)
    assert.ok(w.found.has('canopy/balcony'))
  }
})

test('3. The Bench, wrong: nobody comes to somebody who walks, carries, or gets up too early', () => {
  const all = enter(182, 29)
  const { run, thing } = all
  walk(all, 174.5)
  walk(all, 181)
  assert.ok(thing('bench-finches').sits === 0)
  walk(all, 175)
  run('down', 170)
  run('', 200)
  assert.ok(thing('bench-finches').sits === 0 && all.h.ground === thing('bench'), 'nothing has happened')
  run('down', 760)
  assert.ok(thing('bench-finches').sits === 8, 'and they come all the same')
})

test('4. Taken for Lost: under the thread the Pair carry her up to the shelf', () => {
  const all = enter(80, 73)
  const { h, w, run, thing } = all
  run('down', 1000, () => row(h) < 28.3)
  run('', 20)
  assert.ok(Math.abs(row(h) - 28) < 0.3 && h.ground && !h.ride, 'on the shelf ' + at(all))
  assert.ok(w.found.has('canopy/high-perch'))
  run('', 300)
  assert.ok(thing('pair').mode === 'rest')
})

test('4. Taken for Lost, wrong: a jump lets go, elsewhere there is only a leaf, and a stone goes the same way', () => {
  const all = enter(80, 73)
  const { h, w, run, thing } = all
  run('down', 700, () => row(h) < 55)
  assert.ok(
    Math.hypot(thing('pair').x - h.x, thing('pair').y - h.y) < 30,
    'they are drawn where they fly',
  )
  run('jump', 10)
  assert.ok(!h.ride)
  run('', 260)
  assert.ok(h.ground && row(h) > 70, 'on the needles again ' + at(all))
  walk(all, 68)
  run('down', 700)
  assert.ok(!h.ride && row(h) > 69 && thing('pair').leaf, 'a leaf')
  run('', 200)
  run('down', 300)
  assert.ok(!h.ride)
  run('', 200)
  // She lays a stone under the perch and goes on.
  const stone = thing('street-stone')
  Object.assign(stone, { x: x(81), y: y(72) - 4, under: null, vy: 0, asleep: 0 })
  w.lifted.add(stone)
  run('', 1500)
  assert.ok(row(stone) < 28.1, 'it is on the shelf ' + [stone.x, row(stone), thing('pair').mode])
  // It is still there when she comes, and does not go home.
  Object.assign(h, { x: x(148), y: y(36), ground: null })
  run('', 500)
  Object.assign(h, { x: x(80), y: y(28) - 4, ground: null })
  run('', 200)
  assert.ok(row(stone) < 28.1 && Math.abs(col(stone) - 80.5) < 1.5, 'still ' + [col(stone), row(stone)])
})

test('4. The Pair put back what has only been pushed aside on the bough of the pile, until its door is open', () => {
  for (const open of [false, true]) {
    const all = enter(39, 10, { found: open ? ['on:canopy/curtain'] : [] })
    const { run, thing } = all
    const [crate, bough] = [thing('pile-crate'), thing('curtain')]
    run('', 120)
    const aside = { x: x(41), y: bough.homeY - 2, under: null, vy: 0 }
    Object.assign(crate, aside)
    Object.assign(all.h, { x: x(46), y: y(29), ground: null })
    run('', 1300)
    if (!open) assert.ok(['stone', 'crate', 'anvil'].every((n) => thing('pile-' + n).under === bough))
    assert.ok(col(crate) < 37 === !open, open + ' ' + [col(crate), row(crate), thing('pair').mode])
  }
})

/** The stone from the Street on the tip of A or B, with her walking back to the trunk. */
function layStone(all, bough, out, back) {
  const { h, w, run, thing } = all
  walk(all, out)
  run('', 60)
  run('down', 30)
  run('down+use', 2)
  run('', 60)
  assert.ok(thing('street-stone').under === thing(bough), 'it lies on ' + bough + ' ' + at(all))
  walk(all, back)
  run('', 90)
  assert.ok(!w.carried && thing(bough).sunk > 3.5, 'it stays down: ' + thing(bough).sunk)
  return h
}
const lift = (all, name) => {
  const { h, w, run, thing } = all
  const it = thing(name)
  walk(all, col(it) + (it.x > h.x ? -1 : 1))
  run('', 10)
  run('use')
  run('', 20)
  assert.ok(
    w.carried === it,
    'she has ' +
      name +
      ' ' +
      at(all) +
      ' it is at ' +
      [col(it), row(it)] +
      ', E took ' +
      all.events.at(-1),
  )
}
const jumpUp = (all, keys, floor) => {
  all.run(keys + 'jump', 70, () => all.h.ground && Math.abs(row(all.h) - floor) < 0.1)
  all.run('', 20)
  assert.ok(Math.abs(row(all.h) - floor) < 0.2, 'up to ' + floor + ', but ' + at(all))
}
/** With the stone up the inside of the Fork and out onto the sill. */
function upTheFork(all) {
  const { run } = all
  walk(all, 141.5)
  jumpUp(all, '', 33)
  walk(all, 140.6)
  jumpUp(all, 'left+', 30)
  walk(all, 135.6)
  walk(all, 134.7, 'jump')
  run('', 60)
  assert.ok(Math.abs(row(all.h) - 29) < 0.1, 'on the sill ' + at(all))
}

test('5. The Move: one stone, two boughs, and the bees live in Old Hollow', () => {
  const all = enter(144, 36)
  const { h, w, run, thing } = all
  lift(all, 'street-stone')
  upTheFork(all)
  layStone(all, 'draught', 127, 133.5)
  // Down through the Fork again and to the box.
  walk(all, 136.8)
  run('', 10)
  run('down', 3)
  run('', 90)
  assert.ok(Math.abs(row(h) - 36) < 0.1, 'on the Street ' + at(all))
  lift(all, 'queen')
  walk(all, 117.6)
  run('left+jump', 90)
  assert.ok(Math.abs(row(h) - 36) < 0.1 && w.carried, 'over the gap with it ' + at(all))
  walk(all, 103.4)
  run('', 100)
  run('use')
  run('', 200)
  const box = thing('queen')
  assert.ok(row(box) > 35.9 && col(box) < 104 && thing('move').mode === 'follow', 'at the fire')
  assert.ok(w.keptOf('canopy').queen, 'written down')
  // The stone comes after. What the wind does now no longer matters.
  walk(all, 109)
  run('right', 200, () => col(h) > 112.6)
  run('right+jump', 90)
  upTheFork(all)
  walk(all, 132.6)
  walk(all, 127.8)
  run('use')
  run('', 20)
  assert.ok(w.carried === thing('street-stone'), 'taken back ' + at(all))
  walk(all, 133.5)
  walk(all, 136.8)
  run('', 10)
  run('down', 3)
  run('', 90)
  walk(all, 117.8)
  run('left+jump', 90)
  assert.ok(Math.abs(row(h) - 36) < 0.1, 'over the gap with the stone ' + at(all))
  walk(all, 103)
  jumpUp(all, 'left+', 33)
  walk(all, 100.2)
  jumpUp(all, 'left+', 30)
  walk(all, 95.6)
  walk(all, 94.7, 'jump')
  run('', 60)
  layStone(all, 'draught-2', 86, 93.5)
  walk(all, 96.5)
  walk(all, 99.4)
  run('', 90)
  lift(all, 'queen')
  assert.ok(box.x !== box.homeX && col(box) > 90, 'it has waited')
  walk(all, 80)
  walk(all, 79.4)
  run('left+jump', 90)
  assert.ok(row(h) < 38.2 && w.carried === box, 'over the bridge ' + at(all))
  walk(all, 62)
  run('', 30)
  run('use')
  run('', 500)
  assert.ok(w.found.has('on:canopy/bees') && w.found.has('canopy/move'), 'they have moved')
  // The comb keeps the bough down, with the stone and without.
  thing('street-stone').under = null
  Object.assign(thing('street-stone'), { x: x(70), y: y(30) })
  run('', 300)
  assert.ok(thing('draught-2').sunk > 3.9)
  assert.ok(windAt(w, x(70), y(33)) === 0)
})

/** The game is written down and loaded again, she standing where she stood. */
function reload({ w, h, run }) {
  const { x: hx, y: hy } = h
  w.restore([...w.found], structuredClone(w.memories().kept))
  Object.assign(h, { x: hx, y: hy, vx: 0, vy: 0, ride: null, hold: null })
  run('', 5)
}
/** Puts the stone of the Street on a bough, where she would have laid it. */
function laid(all, bough, c) {
  const [stone, on] = [all.thing('street-stone'), all.thing(bough)]
  const { x: hx, y: hy } = all.h
  if (Math.abs(hx - stone.x) > 300) {
    // Things far away sleep, and wake up where they belong.
    stand(all, Math.floor(col(stone)) + 1, Math.round(row(stone)))
    // The bough she stood on has come up without her meanwhile.
    Object.assign(all.h, { x: hx, y: hy - 34, vy: 0, ground: null })
  }
  all.w.lifted.add(stone)
  Object.assign(stone, { x: x(c), y: on.homeY - 4, vx: 0, vy: 0, under: null })
  all.run('', 260)
  assert.ok(stone.under === on && on.sunk > 3.4, bough + ' is down: ' + on.sunk)
}
const stand = (all, c, floor) => {
  Object.assign(all.h, { x: x(c), y: y(floor) - 3, vx: 0, vy: 0, ground: null })
  all.run('', 40)
}
/** With the box on her head from where it stands. */
function takeBox(all) {
  const box = all.thing('queen')
  stand(all, Math.floor(col(box)) + 1, Math.round(row(box)))
  lift(all, 'queen')
  return box
}

test('5. The Move, wrong: in the wind the bees take the box home, and off her head as well', () => {
  const all = enter(144, 36)
  const { w, run, thing } = all
  const box = takeBox(all)
  walk(all, 117.6)
  run('', 900, () => !w.carried)
  assert.ok(!w.carried && thing('move').mode === 'fetch', 'taken ' + at(all))
  run('', 900)
  assert.ok(Math.abs(box.x - box.homeX) < 20 && thing('move').mode === 'home', 'home: ' + col(box))
  // Thrown ahead over the gap it does not get there either.
  takeBox(all)
  walk(all, 124)
  run('use')
  run('', 1400)
  assert.ok(
    Math.abs(box.x - box.homeX) < 20,
    'again ' + [col(box), row(box), thing('move').mode, at(all)],
  )
})

test('5. The Move, wrong: who takes the stone away too early finds the box where it last had peace', () => {
  const all = enter(144, 36)
  const { w, run, thing } = all
  laid(all, 'draught', 127)
  const box = takeBox(all)
  walk(all, 122)
  run('use')
  run('', 300)
  assert.ok(col(box) < 123 && thing('move').mode === 'follow', 'at rest in the lee')
  Object.assign(thing('street-stone'), { x: x(136), y: y(36), under: null })
  run('', 1500)
  assert.ok(Math.abs(box.x - box.homeX) < 20, 'no peace there any more: ' + [col(box), row(box)])
  assert.ok(!w.found.has('on:canopy/bees'))
})

test('5. The Move, wrong: down on the needles or under the Street nobody loses the box', () => {
  for (const [c, floor] of [
    [75, 71],
    [90, 74],
    [115, 55],
    [150, 56],
  ]) {
    const all = enter(140, 36)
    const { w, h, run, thing } = all
    const box = takeBox(all)
    Object.assign(h, { x: x(c), y: y(floor) - 3, ground: null })
    run('', 120)
    if (w.carried) run('down+use', 2)
    run('', 2200)
    assert.ok(
      Math.abs(box.x - box.homeX) < 20 && thing('move').mode === 'home',
      [c, floor] + ' ' + [col(box), row(box), thing('move').mode],
    )
  }
})

test('5. The Move: a save in the middle keeps stone, box and bees where they were', () => {
  const all = enter(144, 36)
  const { w, run, thing } = all
  laid(all, 'draught', 127)
  const box = takeBox(all)
  walk(all, 117.6)
  run('left+jump', 90)
  walk(all, 103.4)
  run('', 60)
  run('use')
  run('', 500)
  const [bx, sx] = [box.x, thing('street-stone').x]
  reload(all)
  run('', 200)
  assert.ok(
    Math.abs(thing('queen').x - bx) < 3 && Math.abs(row(thing('queen')) - 36) < 0.2,
    'box ' + col(thing('queen')),
  )
  assert.ok(Math.abs(thing('street-stone').x - sx) < 12 && thing('draught').sunk > 3.4, 'stone')
  // And from there on as if nothing had been.
  laid(all, 'draught-2', 86)
  takeBox(all)
  walk(all, 79.4)
  run('left+jump', 90)
  walk(all, 62)
  run('use')
  run('', 600)
  assert.ok(w.found.has('on:canopy/bees'))
  reload(all)
  run('', 400)
  assert.ok(thing('draught-2').sunk > 3.9 && windAt(w, x(70), y(33)) === 0, 'for good')
})

test('6. Finches of the Eye: nobody can land in the wind; behind the crown they come, and she flies to the shelf', () => {
  const all = enter(66, 31)
  const { h, w, run, thing } = all
  walk(all, 70)
  run('', 60)
  let tried = false
  run('down', 900, () => {
    tried ||= all.land.things.some((one) => one.on === 'eye' && one.tried > 0.5)
    return false
  })
  assert.ok(tried && thing('eye-finches').sits === 0, 'one tries, nobody stays')
  run('', 20)
  laid(all, 'draught-2', 86)
  run('down', 900)
  assert.ok(thing('eye-finches').sits === 8, 'now they do: ' + thing('eye-finches').sits)
  assert.ok(thing('eye').sunk > 5.5)
  run('', 6)
  run('right', 260, () => h.ground && row(h) < 28.5)
  assert.ok(Math.abs(row(h) - 28) < 0.3 && col(h) > 78.5, 'on the shelf ' + at(all))
  run('', 10)
  assert.ok(w.found.has('on:canopy/shelf'))
  reload(all)
  run('', 60)
  assert.ok(w.found.has('on:canopy/shelf') && h.ground, 'and stays')
})

test('The wind is a bother and no wall: every gap of the Street is jumped against it, box or stone on her head', () => {
  for (const load of ['', 'street-stone', 'queen']) {
    for (const [from, to, floor] of [
      [71.6, 82, 38],
      [112.4, 118, 36],
    ]) {
      // Over the old bridge the stone only has to go with the wind.
      if (load === 'street-stone' && from < 80) continue
      const all = enter(142, 36)
      const { h, w, run, thing } = all
      if (load) lift(all, load)
      Object.assign(h, { x: x(from - 4), y: y(floor) - 40, ground: null })
      run('', 60)
      walk(all, from)
      run('right+jump', 90)
      walk(all, to)
      assert.ok(row(h) < 38.5, (load || 'nothing') + ' from ' + from + ' ' + at(all))
      assert.ok(load !== 'street-stone' || w.carried === thing(load))
    }
  }
})

test('3. The Bench, wrong: with something on her head she is no company', () => {
  const all = enter(146, 36)
  const { h, run, thing } = all
  lift(all, 'street-stone')
  stand(all, 175, 29)
  run('down', 900)
  assert.ok(thing('bench-finches').sits === 0 && h.ground === thing('bench'))
})
