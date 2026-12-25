import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/waterworks/index.js'
import { fresh, turn } from '../../src/lands/waterworks/waters.js'
import { check } from '../../tools/lands/check.mjs'
import { explore } from '../../tools/lands/explore.mjs'

// Columns and rows of the land, as in its plan. A row here is that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y)
/** The land as somebody left it who has moved the marks. */
const left = (b, n, w, t = 3, newt = 't') => ({ ...def, fresh: { ...fresh, b, n, w, t, newt } })

// Until the puzzles are there, nobody sets these.
const later = ['pumped', 'chute', 'lift', 'drain', 'cup']
// Here the lands lie that are not drawn yet: burrows twice, undercroft, underside.
const beyond = ['0,12', '0,68', '199,32', '136,79']

test('Its maps have no faults but signals its puzzles will set and neighbours still to come', () => {
  const faults = check(def).filter((one) => one.level === 'error')
  const rest = faults.filter(
    ({ kind, text }) =>
      !(kind === 'signal' && later.some((name) => text.includes(`signal ${name},`))) &&
      !(kind === 'edge' && beyond.some((square) => text.includes(`(${square})`))),
  )
  assert.deepEqual(
    rest.map((one) => one.text),
    [],
  )
})

// ---- where she gets to

// Always, with nothing in her hands and however the first eight states stand.
const always = {
  'the way in from the burrows': [1, 16],
  "the toad's tubs": [20, 16],
  'the alcove of the chute': [6, 36],
  'the Plug': [70, 12],
  'the Landing': [112, 16],
  'the Table': [140, 14],
  'the glass bell': [172, 15],
  'the mouth of the flume': [165, 5],
  'the Screw': [50, 36],
  'the west ledge': [85, 36],
  'the hanging platform': [104, 24],
  'the loft of the organ': [119, 36],
  'the east ledge': [154, 36],
  'the way out to the undercroft': [198, 36],
  'the Pump': [172, 56],
  "the eel's pot": [163, 52],
  'the floor of the Well': [180, 74],
  "Ren's bell": [148, 67],
  'the rim of the Eye': [134, 74],
  'the seabed': [126, 75],
}
// Behind a puzzle, a ride or a tool.
const guarded = {
  "the toad's shelf": [28, 8, 'the toad'],
  'the Half Floor': [84, 22, 'the lift'],
  'the Listening Room': [130, 22, 'the organ'],
  'the niche of the gallery': [43, 6, 'the handheld'],
  'the Swallow Shelf': [98, 31, 'the umbrella or the newt'],
}
const low = {
  'the towels': [21, 69],
  'the crack': [2, 72],
  'the Tap': [56, 72],
  "the moles' stop": [74, 74],
  'the Crypt': [97, 74],
}
const been = ({ land, reached }, [col, row]) => {
  const n = (row - 1) * land.sheet.cols + col
  // Under water she is in the square above her feet or in one of the next.
  return [n, n - land.sheet.cols, n - 2 * land.sheet.cols].some((i) => reached[i] === 1)
}
const from = (col, row) => [at(col, row).x, at(col, row).y - 2]
const open3 = (result, places, yes, but = []) => {
  for (const [name, square] of Object.entries(places))
    if (!but.includes(name)) assert.equal(been(result, square), yes, name)
}
// The Eye pushes whoever is in it out again, which explore.mjs does not know. A test below shows it.
const caught = ({ lost }) =>
  lost.map(where).filter((square) => !/^13[6-9],7[4-9]$|^14[01],7[4-9]$/.test(square))

for (const gear of [[], ['umbrella'], ['cable'], ['handheld'], ['umbrella', 'cable', 'handheld']])
  test(`With ${gear.join(', ') || 'nothing'} she reaches what is open and can leave it again`, () => {
    const result = explore(def, { from: from(1, 16), gear })
    open3(result, always, true)
    // Her way under the platform with the umbrella is too narrow for the explorer. It has its own test.
    open3(result, guarded, false, gear.includes('handheld') ? ['the niche of the gallery'] : [])
    open3(result, low, false)
    assert.deepEqual(caught(result), [])
    assert.deepEqual(names(result), atFirst)
  })
const names = (result) =>
  result.missed
    .map((it) => it.name)
    .filter((name) => !name.startsWith('at/'))
    .sort()
// What lies behind the first state: the Half Room wants one mark in the pool, the rest is the low road.
const atFirst = ['fire-3', 'half', 'peg', 'plug', 'tank-chain', 'tank-hatch']

// The other seven states that Plug, Sluice and Pump lead to, and whether the low road lies open in them.
for (const [b, n, w] of [
  [0, 1, 2],
  [0, 3, 0],
  [1, 0, 2],
  [1, 1, 1],
  [1, 2, 0],
  [2, 0, 1],
  [2, 1, 0],
])
  test(`At ${b}${n}${w}3 there is a way out of every place she can come to`, () => {
    const result = explore(left(b, n, w), { from: from(1, 16) })
    open3(result, always, true)
    open3(result, guarded, false)
    // Through the hatch in the floor of the dry Nave, or through Ren's back door.
    open3(result, low, n === 0 || w === 0)
    assert.equal(been(result, [77, 16]), b === 1, 'the Half Room')
    assert.deepEqual(caught(result), [])
  })

test('From every other way in she gets on: the undercroft, the wharf, the crack and the moles', () => {
  for (const square of [
    [198, 36],
    [97, 16],
  ])
    open3(explore(def, { from: from(...square) }), always, true)
  // Who comes from below pulls the peg and climbs the chute.
  for (const square of [low['the crack'], low["the moles' stop"]]) {
    const result = explore(def, { from: from(...square) })
    open3(result, { ...low, ...always }, true)
    assert.deepEqual(caught(result), [])
  }
})

test('Behind every guarded place there is a way back', () => {
  for (const [name, [col, row]] of Object.entries(guarded)) {
    // The lift is there when she is, and out of the Listening Room the pipe leads down again.
    if (name === 'the Half Floor' || name === 'the Listening Room') continue
    assert.ok(been(explore(def, { from: from(col, row) }), always['the Landing']), name)
  }
})

test('The Tank opens with the Throat at two marks each, and from below when it is dry', () => {
  const swum = explore(left(0, 2, 2, 2), { from: from(1, 16) })
  assert.ok(been(swum, [30, 46]))
  assert.deepEqual(caught(swum), [])
  const dry = explore(left(1, 3, 2, 0, 'n'), { from: from(56, 72) })
  assert.ok(been(dry, [30, 60]) && been(dry, [16, 56]))
  assert.deepEqual(caught(dry), [])
})

// ---- the same with real keys

/** She stands at a square of the land as `left` would leave it, once the water is still. */
function put(kept, square) {
  const world = open('waterworks', at(1, 16))
  Object.assign(world.land.kept, kept)
  world.run('', 400)
  Object.assign(world.h, { ...square, vx: 0, vy: 0, ground: null, lastFloor: square.y })
  world.run('', 20)
  return world
}

test('The Long Chain takes her from the floor of the Well to the Rain Room at every level', () => {
  for (const [b, n, w] of [
    [1, 2, 0],
    [0, 2, 1],
    [0, 1, 2],
  ]) {
    const { h, run } = put({ b, n, w }, at(190, 73))
    // On the dry floor she has to jump onto a pail, in the water one lifts her out.
    for (let n = 0; n < 12 && rowOf(h.y) > 66; n++) run('jump', 60)
    assert.ok(
      run('', 3600, () => h.ground && rowOf(h.y) <= 14),
      `with ${w} marks in the Well: ${where(h)}`,
    )
  }
})

test('The coat hanger carries her to the east ledge, and let go over the organ she lands on it', () => {
  const over = open('waterworks', at(104, 24))
  over.run('', 20)
  over.run('use', 1)
  assert.ok(over.run('', 900, () => over.h.ride === null && over.h.ground))
  assert.equal(where(over.h), '155,36')

  for (const col of [113, 116, 119]) {
    const { h, run } = open('waterworks', at(104, 24))
    run('', 20)
    run('use', 1)
    run('', 900, () => colOf(h.x) >= col)
    run('right+jump', 1)
    run(col < 116 ? 'right' : '', 60)
    run('', 140)
    assert.ok(colOf(h.x) >= 116 && colOf(h.x) <= 123 && rowOf(h.y) === 36, `${col}: ${where(h)}`)
  }
})

test('Only under the umbrella does she get from the edge of the platform to the swallows', () => {
  const fall = (gear) => {
    const { h, run } = open('waterworks', { ...at(106, 24), gear })
    run('right', 28)
    run('left', 20)
    run('left+jump', 220)
    return h
  }
  const h = fall(['umbrella'])
  assert.ok(colOf(h.x) <= 101 && rowOf(h.y) <= 31, where(h))
  assert.ok(rowOf(fall([]).y) > 33)
})

test('The Eye lifts out whoever dives into it, unless something heavy holds her down', () => {
  for (const heavy of [false, true]) {
    const { h, run } = put({ b: 1, n: 2, w: 0 }, at(138, 74))
    if (heavy) h.wears = 'boots'
    run('down', 240)
    assert.equal(rowOf(h.y) > 76, heavy, where(h))
    if (heavy) continue
    run('right+jump', 60)
    run('right', 60)
    assert.ok(h.ground && rowOf(h.y) === 74, where(h))
  }
})

test('An eye door does not close on her, and it does when she is through', () => {
  const { h, land, run, thing } = put({ b: 1, n: 1, w: 1 }, at(68, 19))
  const door = thing('half-room')
  run('right', 400, () => colOf(h.x) >= 70)
  assert.ok(!door.solid && colOf(h.x) === 70, where(h))
  Object.assign(land.kept, turn(land.kept, 'plug'))
  run('', 200)
  assert.ok(!door.solid, 'it waits')
  run('right', 200)
  run('', 60)
  assert.ok(door.solid && colOf(h.x) >= 72, where(h))
})

test('Out of the water she gets to the ledge over it at every mark of the Nave', () => {
  for (const [n, keys, ledge] of [
    [1, 'left', 52],
    [1, 'right', 52],
    [2, 'right', 44],
    [3, 'left', 36],
    [3, 'right', 36],
  ]) {
    const { h, run } = put({ b: 0, n, w: 3 - n }, at(keys === 'left' ? 94 : 146, [60, 53, 45, 37][n]))
    run('', 200)
    run(keys + '+jump', 40)
    run(keys, 20)
    run(keys + '+jump', 60)
    run('', 60)
    assert.ok(h.ground && rowOf(h.y) === ledge, `${n} ${keys}: ${where(h)}`)
  }
})
