import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/harbour/index.js'
import { check } from '../../tools/lands/check.mjs'
import { loadAll } from '../../tools/lands/read.mjs'

// Columns and rows of the land, as in its plan. A row here is that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y)

test('Its maps have no faults', async () => {
  const all = await loadAll()
  const { def: _, ...read } = all.find((one) => one.def.id === def.id)
  // Read together with its code: what the puzzles set stands there and not on the things.
  const left = check(def, { ...read, others: all.filter((one) => one.def.id !== def.id) })
    .filter((one) => one.grave)
    .map((one) => one.text)
  assert.deepEqual(left, [])
})

// Where the puzzles, people and finds will stand: a floor, and room for her above it.
const kept = {
  'the first string, below': [73, 56],
  'the first string, above': [73, 50],
  'the wheel of the walk': [8, 56],
  'the end of the walk': [13, 37],
  'the bench of West End': [21, 33],
  'the mast of West End': [24, 33],
  'the mast by the bunks': [66, 37],
  'the stump on the Lee': [91, 56],
  "Ada's stand": [101, 18],
  "Bram's stand": [160, 22],
  'the mast of the Scales': [170, 40],
  'the lid under the pile': [174, 40],
  "Marmalade's pan": [254, 33],
  'beside the lid of Bell Rock': [128, 56],
  'the stand in the pit': [245, 59],
  'the frames of the sky': [214, 12],
  'the winch': [220, 12],
  'the chairs of the Quay': [232, 52],
  'the crates by square 1': [53, 37],
  'square 2 on the Lamp Rock': [266, 22],
  'square 3 among the kites': [232, 33],
  'square 4 on the hats': [88, 73],
  'the lantern stair': [47, 47],
  'the Drawer': [101, 27],
  "the cat's ledge": [7, 46],
  'the wind shelf': [205, 24],
  'the chapel': [83, 73],
  'the eggs': [256, 67],
  "the loft's table": [85, 37],
  'the gallery': [84, 27],
  "Ada's upper floor": [89, 12],
}
test('Every place that is kept for later has its floor, and room to stand', () => {
  for (const [name, [col, row]] of Object.entries(kept)) {
    const { h, run } = open('harbour', at(col, row))
    run('', 30)
    assert.ok(h.ground && !h.low, `${name}: ${where(h)}`)
    assert.ok(Math.abs(rowOf(h.y) - row) <= 1, `${name}: ${where(h)}`)
  }
})

test('The basket takes her from the Bell Tower to the jetty', () => {
  const { w, h, run, thing } = open('harbour', at(61, 56))
  const { line } = thing('basket')
  Object.assign(h, { x: line.xs[0], y: line.ys[0], vx: 0, vy: 0, ground: null, trail: [] })
  run('', 60)
  assert.equal(w.target(h)?.label, 'Climb in')
  run('use', 1)
  assert.ok(run('up', 6000, () => !h.ride))
  run('', 60)
  assert.equal(rowOf(h.y), 56, where(h))
})

test('A net throws whoever falls into it, once, and over its hole there is nothing to hold her', () => {
  for (const col of [118, 147]) {
    const { h, run, thing } = open('harbour', at(col, 50))
    const net = thing(col < 126 ? 'westnet' : 'eastnet')
    let throws = 0
    for (let n = 0; n < 900; n++) {
      const before = h.vy
      run('', 1)
      if (before >= 0 && h.vy < -100) throws++
    }
    assert.equal(throws, 1, where(h))
    assert.ok(h.ground === net, where(h))
  }
  const { h, run } = open('harbour', at(113, 50))
  assert.ok(run('', 1500, () => h.ground))
  assert.ok(h.y > def.at[1] + 80 * 16)
})

test('Down the chute and through both shutters she comes to the shaft of the pails', () => {
  const { h, run } = open('harbour', at(206, 38))
  run('', 30)
  run('use', 1)
  assert.ok(run('', 900, () => !h.ride))
  assert.equal(rowOf(h.y), 56, where(h))
  for (const col of [199, 172]) {
    assert.ok(
      run('left+down', 1500, () => h.against === -1 && colOf(h.x) === col),
      where(h),
    )
    run('', 30)
    assert.ok(!h.low, where(h))
    run('use', 1)
    run('', 60)
  }
  assert.ok(
    run('left+down', 500, () => colOf(h.x) <= 165),
    where(h),
  )
})

test('The hook of the zip hangs at Bram’s until somebody brings it', () => {
  const ada = open('harbour', at(111, 18))
  ada.run('', 20)
  assert.equal(ada.w.target(ada.h)?.label, 'Tug')
  const { w, h, run } = open('harbour', at(150, 22))
  run('', 20)
  assert.equal(w.target(h)?.label, 'Grab')
  run('use', 1)
  assert.ok(run('', 1500, () => h.ground && !h.ride))
  assert.equal(rowOf(h.y), 18, where(h))
})

test('The door of the arch opens from the west, the boards of the Lee from the east', () => {
  const arch = open('harbour', at(38, 37))
  arch.run('', 20)
  arch.run('use', 1)
  arch.run('', 40)
  arch.run('right', 60)
  assert.ok(colOf(arch.h.x) > 41, where(arch.h))
  const lee = open('harbour', at(86, 56))
  lee.run('left', 60)
  lee.run('', 10)
  lee.run('use', 1)
  lee.run('', 40)
  lee.run('left+down', 300)
  assert.ok(colOf(lee.h.x) < 77, where(lee.h))
})

test('With the umbrella she flies from the terrace over the arch to West End, and without it falls short', () => {
  const flight = (gear) => {
    const { h, run } = open('harbour', { ...at(78, 18), gear })
    run('', 30)
    run('left', 20)
    run('left+jump', 45)
    run('left', 3)
    run('left+jump', 2400, () => !!h.ground)
    // On from the roof of the bunks.
    for (let n = 0; n < 7 && colOf(h.x) > 24; n++) {
      run('left', 30)
      run('left+jump', 44)
      run('left', 3)
      run('left+jump', 1200, () => !!h.ground)
    }
    return [colOf(h.x), rowOf(h.y)]
  }
  const [col, row] = flight(['umbrella'])
  assert.ok(col < 35 && row <= 40, `${col},${row}`)
  assert.ok(flight([])[1] > 50, 'she falls to the road below')
})

test('On the old page she walks over the boats to Bell Rock and back, and over the pontoon without a jump', () => {
  for (const [from, key, to] of [
    [103, 'right', 128],
    // Beside the bell E would ring it.
    [125, 'left', 102],
  ]) {
    const { h, run } = open('harbour', { ...at(from, 62), gear: ['handheld'] })
    run('use', 90)
    assert.ok(
      run('use+' + key, 900, () => colOf(h.x) === to),
      where(h),
    )
    assert.equal(rowOf(h.y), 62, where(h))
  }
  const { h, run } = open('harbour', { ...at(57, 56), gear: ['handheld'] })
  run('use', 90)
  assert.ok(
    run('use+right', 900, () => colOf(h.x) === 72),
    where(h),
  )
  assert.equal(rowOf(h.y), 56, where(h))
})

test('The pails carry her from the foot of their shaft up into the Scales', () => {
  const { h, run } = open('harbour', at(163, 72))
  run('left', 20)
  run('jump', 30)
  assert.ok(run('', 4000, () => h.ground && rowOf(h.y) <= 44))
  run('right+jump', 60)
  run('', 30)
  assert.ok(rowOf(h.y) <= 43 && colOf(h.x) >= 164, where(h))
})

test('Once it is open, the lid in the head of the needle lets her out again', () => {
  const { w, h, run, land } = open('harbour', at(208, 18))
  w.set(land, 'lid', true, true)
  run('', 120)
  run('left+jump', 60)
  run('', 30)
  assert.equal(rowOf(h.y), 15, where(h))
  run('jump', 24)
  run('left+jump', 40)
  assert.equal(rowOf(h.y), 12, where(h))
})

test('She walks through the great rooms without having to jump, and sees every way on', () => {
  for (const [name, from, key, to] of [
    // Once the pile is lashed to the roof and the goose has her in its book.
    ['the Scales', [168, 40], 'right', [196, 40]],
    ['the Scales, back', [195, 40], 'left', [167, 40]],
    ['under the needle', [209, 36], 'right', [240, 33]],
    ['back under the needle', [236, 33], 'left', [209, 36]],
    ['the platform', [243, 33], 'right', [274, 33]],
    ['back from the coach', [274, 33], 'left', [243, 33]],
    ['the Quay', [204, 56], 'right', [234, 52]],
    ['the Lee', [86, 56], 'right', [103, 56]],
    ['the Rope Walk', [4, 56], 'right', [56, 56]],
  ]) {
    const { w, h, run, thing } = open('harbour', at(...from))
    for (const id of ['pile', 'customs']) w.keep(thing(id))
    run('', 300)
    assert.ok(
      run(key, 1200, () => colOf(h.x) === to[0]),
      `${name}: ${where(h)}`,
    )
    assert.ok(Math.abs(rowOf(h.y) - to[1]) <= 1, `${name}: ${where(h)}`)
  }
})

test('One jump takes her over the hole between shore and jetty, and whoever walks on lies in the net', () => {
  for (const [from, key, to] of [
    [56, 'right', 63],
    [63, 'left', 57],
  ]) {
    const { h, run } = open('harbour', at(from, 56))
    run('', 20)
    run(key, 12)
    run(key + '+jump', 40)
    run(key, 200, () => !!h.ground && (h.x - (def.at[0] + 16 * to)) * (key === 'right' ? 1 : -1) >= 0)
    assert.equal(rowOf(h.y), 56, where(h))
  }
  const { h, run, thing } = open('harbour', at(56, 56))
  run('', 20)
  run('right', 45)
  assert.ok(
    run('', 1200, () => h.ground === thing('baynet')),
    where(h),
  )
})

test('The great balance leans towards her', () => {
  for (const [col, way] of [
    [167, -1],
    [181, 1],
  ]) {
    const { run, thing } = open('harbour', at(col, 40))
    run('', 400)
    assert.ok(thing('balance').tilt * way > 5, col + ': ' + thing('balance').tilt)
  }
})

test('She can tug at the washing in the loft from the floor she stands on', () => {
  for (const [name, col] of [
    // A little aside: right under them Nell's page on the sewing table and the small boots come first.
    ['fish', 82],
    ['cake', 89],
    ['spectacles', 96],
  ]) {
    const { h, run, thing } = open('harbour', at(col, 37))
    run('', 30)
    run('use', 4)
    assert.ok(Math.abs(thing(name).sway) > 1, `${name}: ${thing(name).sway} ${where(h)}`)
  }
})
