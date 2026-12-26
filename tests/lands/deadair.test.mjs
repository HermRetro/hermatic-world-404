import assert from 'node:assert/strict'
import test from 'node:test'
import { playtest } from '../helpers/playtest.mjs'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/deadair/index.js'
import { behind } from '../../src/lands/deadair/behind.js'
import { channelOf, developed, leaving, slip, stands, tune } from '../../src/lands/deadair/channels.js'
import { cut, noise } from '../../src/lands/deadair/look/screen.js'
import { calmAt } from '../../src/lands/deadair/places.js'
import { check } from '../../tools/lands/check.mjs'
import { explore } from '../../tools/lands/explore.mjs'

// Columns and rows of the land, as in its plan. A row here is that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y)
const programmes = ['now', 'serial', 'nature', 'quiz', 'fifth']

// These are set by the code of a part, where this check does not look.
const inCode = ['sun-gone', 'answer', 'dot', 'knock', 'cage', 'carrier', 'rail', 'fifth', 'colour']

test('Its maps have no faults', () => {
  const faults = check(def).filter((one) => one.grave)
  const left = faults.filter((one) => !inCode.some((name) => one.text.includes(`signal ${name},`)))
  assert.deepEqual(
    left.map((one) => one.text),
    [],
  )
})

test('A knob turns the whole land one channel on, not faster than a hand, and nobody remembers it', () => {
  const { w, land, h, run } = open('deadair', at(110, 94))
  run('', 60)
  assert.equal(land.state.shown, 'now')
  for (const shown of ['serial', 'nature', 'quiz', 'now']) {
    assert.ok(tune(land, w))
    assert.equal(land.state.shown, shown)
    assert.equal(tune(land, w), false)
    run('', 60)
  }
  w.set(land, 'fifth', true)
  tune(land, w, 4)
  run('', 60)
  tune(land, w)
  assert.equal(land.state.shown, 'fifth')
  Object.assign(h, { x: 1000, y: 100 })
  run('', 2)
  assert.equal(land.state.knob, 1)
})

test('While the birds are up the next channel is on, and a knob turns the one underneath', () => {
  const { w, land, run } = open('deadair', at(110, 94))
  run('', 60)
  tune(land, w, 4)
  slip(land, w, true)
  assert.equal(channelOf(land.state), 1)
  run('', 60)
  tune(land, w)
  assert.equal(channelOf(land.state), 2)
  slip(land, w, false)
  assert.equal(channelOf(land.state), 1)
})

test('Whoever stands where a hill comes is lifted onto it', () => {
  const { w, h, land, run } = open('deadair', at(74, 76))
  run('', 60)
  tune(land, w, 3)
  run('', 120)
  assert.equal(rowOf(h.y), 76, where(h))
  tune(land, w, 1)
  run('', 120)
  assert.equal(land.state.shown, 'now')
  assert.ok(h.ground && rowOf(h.y) < 68, where(h))
})

test('Whoever saved in the green room wakes up there, and not in the hill of the Weather', () => {
  const { w, h, land, run } = open('deadair', at(67, 76))
  run('', 1)
  assert.equal(w.plane.filled(h.x, h.y - 14, h.y - 2), false)
  assert.equal(where(h), '67,76')
  assert.notEqual(channelOf(land.state), 1)
  run('right', 30)
  assert.ok(h.x > at(68, 76).x, where(h))
})

test('She is seen to stand only after a moment, and where she came down stays to be seen', () => {
  const { w, h, land, run } = open('deadair', at(97, 94))
  run('right', 40)
  assert.ok(!stands(land, w))
  run('', 90)
  assert.ok(stands(land, w))
  const { heights } = land.state.foot
  assert.ok(
    heights.every((y) => Math.abs(y - h.y) <= 1),
    heights.join() + ' under ' + h.y,
  )
})

test('Whoever goes on standing sees the far picture come up, and one step lets it go', () => {
  const { w, land, run } = open('deadair', at(97, 94))
  run('right', 40)
  assert.ok(!developed(land, w))
  assert.equal(land.state.tuned, 0)
  run('', 60)
  assert.ok(stands(land, w) && !developed(land, w), 'the ground goes first')
  run('', 340)
  assert.ok(developed(land, w))
  assert.equal(land.state.tuned, 1)
  run('left', 60)
  assert.ok(!developed(land, w))
  assert.equal(land.state.tuned, 0)
})

test('Whoever pushes against a wall in the snow goes on seeing it', () => {
  const { w, h, land, run } = open('deadair', at(114, 76))
  run('right', 400)
  const { x } = h
  run('right', 120)
  assert.ok(Math.abs(h.x - x) < 1, 'the barred door holds her: ' + where(h))
  assert.ok(!stands(land, w))
  run('', 60)
  assert.ok(stands(land, w))
})

test('Nothing behind a programme is painted so light that the snow would take it for ground', () => {
  const light = (hex) =>
    [0.299, 0.587, 0.114].reduce((sum, part, i) => {
      return sum + (part * parseInt(hex.slice(1 + 2 * i, 3 + 2 * i), 16)) / 255
    }, 0)
  // Layers without a strip hold only figures of living grain, which the snow knows.
  for (const { name, art } of behind.layers.filter((layer) => layer.art)) {
    const inks = new Set([art.over, art.under].filter(Boolean))
    const d = (ink) => inks.add(ink)
    for (const _ of art.paint({ d, disk: d, line: d }));
    for (const ink of inks) assert.ok(light(ink) < cut, name + ' ' + ink)
  }
})

test('The hatch holds her until there are two, and then lets her down to the hidden room', () => {
  const { w, h, land, run, thing } = open('deadair', at(103, 94))
  const middle = at(101, 94).x - 8
  run('', 10)
  run('left', 30, () => h.x < middle + 10)
  run('', 60)
  assert.equal(rowOf(h.y), 94)
  w.set(land, 'two', true, true)
  thing('prints').on = true
  run('', 120)
  assert.equal(rowOf(h.y), 97, 'on the cushion: ' + where(h))
  run('left', 40)
  assert.equal(rowOf(h.y), 98, where(h))
  run('right', 90, () => Math.abs(h.x - middle) < 4)
  assert.equal(rowOf(h.y), 97, where(h))
  run('right+jump', 50)
  run('', 40)
  assert.equal(rowOf(h.y), 94, 'and out again: ' + where(h))
})

test('The cage comes to a bell and takes her to every floor of the mast', () => {
  const { w, h, land, run, thing } = open('deadair', at(135, 96))
  w.set(land, 'cage', true)
  run('', 10)
  const lift = thing('cage')
  run('right', 400, () => Math.abs(h.x - lift.x) < 8)
  run('', 20)
  assert.equal(w.target(h)?.label, 'Ride')
  run('use', 1)
  for (const floor of [72, 56, 36, 28, 16]) {
    run('up', 5)
    assert.ok(
      run('', 1200, () => lift.v === 0 && lift.y === lift.goal),
      'floor ' + floor,
    )
    assert.equal(rowOf(h.y), floor)
  }
  run('right', 60)
  assert.ok(!h.ride && h.ground, where(h))
  Object.assign(h, { ...at(134, 56), vx: 0, vy: 0 })
  run('', 30)
  assert.equal(w.target(h)?.label, 'Call')
  run('use', 1)
  assert.ok(run('', 1500, () => rowOf(lift.y) === 56 && lift.v === 0))
})

test('She can carry the crooked pot out of Interval and leave it with Sol', () => {
  const { w, h, run, thing } = open('deadair', {
    ...at(144, 52),
    found: ['on:deadair/cage', 'on:deadair/carrier'],
  })
  const walk = (col) => {
    assert.ok(run(h.x < at(col, 0).x ? 'right' : 'left', 500, () => Math.abs(h.x - at(col, 0).x) < 5))
    run('', 10)
  }
  const lift = thing('cage')
  const wait = () => assert.ok(run('', 1500, () => lift.v === 0 && lift.y === lift.goal))
  run('', 50)
  run('use')
  run('', 20)
  assert.equal(w.carried, thing('pot'))
  run('down', 5)
  run('', 40)
  walk(134)
  run('use')
  wait()
  walk(139.5)
  run('use')
  for (const floor of [36, 28, 16]) {
    run('up', 5)
    wait()
    assert.equal(rowOf(h.y), floor)
  }
  run('right', 60)
  walk(151)
  assert.equal(w.carried, thing('pot'))
  run('down+use', 2)
  run('', 70)
  assert.ok(!w.carried)
  assert.ok(thing('pot'))
  assert.ok(!w.found.has('deadair/flowers'))
  walk(129)
  assert.ok(w.found.has('deadair/flowers'))
  assert.ok(!thing('pot'))
  const next = open('deadair', { ...at(144, 52), found: [...w.found] })
  next.run('', 60)
  assert.ok(!next.thing('pot'))
  assert.ok(next.w.kept(next.thing('flowers')))
})

test('Until its rails are free the piece of the moon lies behind the last wall', () => {
  const { w, land, run, thing } = open('deadair', at(124, 16))
  run('', 5)
  const it = thing('big')
  assert.equal(colOf(it.x), 113)
  w.set(land, 'rail', true)
  run('', 5)
  assert.deepEqual(
    [it.x, it.y],
    [4480 + 8, -3516 + 15 * 16].map((v, i) => (i ? it.y : it.x)),
  )
  assert.equal(it.x, it.homeX)
})

// ---- the ways. The explorer knows one page at a time, so every programme is a land of its own here, and at
// every set she has come to she can go on in all four.

const showing = (n) => ({
  ...def,
  page: undefined,
  step: undefined,
  start: undefined,
  ground(land) {
    def.ground(land)
    Object.assign(land.state, { knob: n + 1, shown: programmes[n], turned: Infinity })
  },
  rooms: def.rooms.map(({ pages, then, ...room }) => ({
    ...room,
    map: pages?.[programmes[n]]?.[0].map ?? room.map,
  })),
})
const sets = def.things
  .flat(Infinity)
  .filter((it) => it.id?.startsWith('set-'))
  .map((it) => it.square)

/** Everywhere she gets to from a place: a set of `column,row` for every programme. */
function ways([col, row], { first = [0], gear = [], on = [] } = {}) {
  const been = programmes.slice(0, 4).map(() => new Set())
  const missed = []
  const turned = new Set()
  function go(n, c, r) {
    const { x, y } = at(c, r)
    const { land, reached, missed: out } = explore(showing(n), { from: [x, y - 2], gear, on })
    const { cols } = land.sheet
    for (const [i, yes] of reached.entries())
      if (yes) been[n].add((i % cols) + sheetLeft(land) + ',' + Math.floor(i / cols))
    missed.push(new Set(out.map((it) => it.name)))
  }
  const sheetLeft = (land) => land.col0 - Math.floor(def.at[0] / 16)
  for (const n of first) go(n, col, row)
  for (let more = true; more;) {
    more = false
    for (const [c, r] of sets) {
      const square = c + ',' + r
      if (turned.has(square) || !been.some((one) => one.has(square))) continue
      turned.add(square)
      more = true
      // Where she has walked to on a channel, everything beyond it has been seen on that channel too.
      for (const n of been.keys()) if (!been[n].has(square)) go(n, c, r + 1)
    }
  }
  const everywhere = new Set(been.flatMap((one) => [...one]))
  const never = [...missed[0]].filter((name) => missed.every((one) => one.has(name))).sort()
  return { been, never, has: ([c, r]) => everywhere.has(c + ',' + r) }
}

const entrance = [130, 96]
const openly = {
  'the first set': [89, 91],
  'the floor over the hidden room': [104, 93],
  // A kitchen chair at the far end of the prints weighs as much as a dog.
  'the hidden room': [99, 97],
  'the left cave of the hall': [50, 75],
  'the ledge': [50, 59],
  'the foot of the hall at the right': [114, 75],
  'the attic of the house': [80, 59],
  'the kitchen': [80, 67],
  'the stage of the weather man': [80, 53],
  'the stage of the quiz': [70, 73],
  'the round black room': [106, 35],
  'the left floor of the aerials': [126, 35],
  'the right floor of the aerials': [152, 35],
  'the balcony': [113, 55],
  'the second fire': [149, 55],
  'the crawl behind the sets': [126, 71],
  'the nine monitors': [150, 71],
  'the first fire': [149, 95],
}
// What she cannot come to before the puzzles are there, and what it takes. Squares are above their floor.
const guarded = {
  'the high sill': [[140, 27], 'the birds: from a step of the Quiz to one of the Weather'],
  'the deck': [[126, 15], 'the birds: a step of the Quiz, a step of the Weather, a step of the Quiz'],
  'the room of Sol': [[150, 15], 'the deck'],
  'the store': [[110, 15], 'the signal carrier'],
  'the alcove': [[50, 49], 'the stars of the fifth channel'],
  'cloud nine': [[97, 45], 'the birds, while she is on the gangway'],
}
const all = ['umbrella', 'cable', 'handheld']

test('On her way home on the piece of the moon she sees the mountain and the sky over it', () => {
  const { h, land, w, run } = open('deadair', at(83, 16))
  w.set(land, 'rail', true)
  run('', 30)
  run('right', 10)
  run('use', 2)
  assert.ok(
    run('', 400, () => h.y < land.top - 30),
    'she never came out over the roof',
  )
  assert.ok(leaving(land, w))
  assert.equal(stands(land, w), false)
  assert.ok(
    run('', 300, () => land.state.away === 1),
    'the sky never came',
  )
  // From above the snow ends before the land does, and there is some of it on the mountain.
  const [snow] = noise({ land, w, ox: h.x - 320, oy: h.y - 180, W: 640, H: 360 })
  assert.ok(snow.clear.filter((one) => 'left' in one).length <= 8)
  assert.ok(snow.clear.some((one) => one.name === 'sky'))
})

playtest('With nothing in her hands she comes to what is open, and to nothing else', () => {
  const found = ways(entrance)
  for (const [name, square] of Object.entries(openly)) assert.ok(found.has(square), name)
  for (const [name, [square]] of Object.entries(guarded)) assert.ok(!found.has(square), name)
  // Below the sill she misses the high signs, the wardrobe on the old page, the flock and Sol's page.
  // The seat and chart beside the page are scenery, so the explorer does not count them.
  const { thing } = open('deadair', at(...entrance))
  assert.deepEqual(
    found.never.filter((name) => rowOf(thing(name).homeY) > 28),
    ['birds-left', 'deadair-wardrobe', 'if-it-hums', 'only-to-look', 'page:sol-1', 'stand-by'],
  )
  for (const name of ['bell-4', 'set-deck', 'store']) assert.ok(found.never.includes(name), name)
})

playtest(
  'On the Quiz the gangway ends at a wall: from the ledge no channel leads over to the balcony',
  () => {
    const { x, y } = at(51, 60)
    for (const n of [0, 2, 3]) {
      const { reached, land } = explore(showing(n), { from: [x, y - 2], gear: ['umbrella'] })
      const seen = ([c, r]) =>
        reached[r * land.sheet.cols + c - land.col0 + Math.floor(def.at[0] / 16)] === 1
      assert.ok(seen([52, 59]), programmes[n])
      if (n === 3) assert.ok(seen([98, 53]), 'the end of the gangway')
      assert.ok(!seen(openly['the balcony']), programmes[n])
    }
  },
)

/** What she sees of the sets and of the way out from one place, on one channel. */
function released(col, row, n, on = []) {
  const { x, y } = at(col, row)
  const { reached, land } = explore(showing(n), { from: [x, y - 2], on })
  const left = land.col0 - Math.floor(def.at[0] / 16)
  return [...sets, [130, 95]].some(([c, r]) => reached[r * land.sheet.cols + c - left] === 1)
}

// Bottoms and shelves from which a programme might not let her go again, with the channels that matter there.
// Her own ways lead to all but the last three.
const corners = [
  ['the cave behind the hill', [47, 76], [0, 3]],
  ['the lower right of the hall', [115, 76], [0, 3]],
  ['the mouth', [84, 94], [0, 1]],
  ['the left floor of the aerials', [124, 36], [0, 3]],
  ['the black room', [112, 36], [0]],
  ['the deck', [130, 16], [2]],
  ['the alcove', [50, 50], [0, 4]],
  ['cloud nine', [97, 46], [0]],
]
playtest('In no corner and on no channel is she caught', () => {
  for (const [name, [col, row], channels] of corners)
    for (const n of channels) assert.ok(released(col, row, n), `${name}, ${programmes[n]}`)
  assert.ok(released(99, 98, 0, ['two']), 'the hidden room')
})

playtest('With all her tools a signal still keeps shut what it keeps shut', () => {
  const { reached, land } = explore(showing(0), { from: Object.values(at(124, 16)), gear: all })
  const left = land.col0 - Math.floor(def.at[0] / 16)
  const [c, r] = guarded['the store'][0]
  assert.ok(!reached[r * land.sheet.cols + c - left])
})

test('Where the noise ends it is calm for good: the fires, Sol, the mast and the black room', () => {
  for (const [col, row] of [
    [149, 94],
    [149, 54],
    [150, 12],
    [140, 30],
    [106, 30],
    [126, 70],
  ])
    assert.ok(calmAt(at(col, row).x, at(col, row).y), col + ',' + row)
  for (const [col, row] of [
    [100, 90],
    [80, 60],
    [126, 30],
    [126, 12],
    [100, 12],
  ])
    assert.ok(!calmAt(at(col, row).x, at(col, row).y), col + ',' + row)
})
