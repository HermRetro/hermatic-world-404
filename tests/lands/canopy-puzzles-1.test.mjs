import assert from 'node:assert/strict'
import test from 'node:test'
import canopy from '../../src/lands/canopy/index.js'
import { windAt } from '../../src/lands/kit/parts/winds.js'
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
