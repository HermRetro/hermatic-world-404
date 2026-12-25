import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/overflow/index.js'
import { check } from '../../tools/lands/check.mjs'
import { explore } from '../../tools/lands/explore.mjs'

// Columns and rows of the land, as in its plan. A row here is that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y)

// Until the puzzles are there, three signals have nobody who sets them.
const later = ['free', 'map', 'nobody']

test('Its maps have no faults but the signals its puzzles will set', () => {
  const faults = check(def).filter((one) => one.level === 'error')
  const left = faults.filter((one) => !later.some((name) => one.text.includes(`signal ${name},`)))
  assert.deepEqual(
    left.map((one) => one.text),
    [],
  )
})

// A piece of the land above, with the hole in its floor.
const row = '#'.repeat(16) + '......' + '#'.repeat(18)
const above = {
  id: 'above',
  at: [def.at[0] + 80 * 16, def.at[1] - 640],
  rooms: [{ at: [0, 0], map: '\n' + Array(20).fill(row).join('\n') + '\n' }],
}

/** She comes falling out of the burrows with these keys held until she stands somewhere. */
function arrive(keys) {
  const world = open('overflow', at(99, 53))
  const { w, h, run } = world
  w.raise(above)
  Object.assign(h, { x: -1056, y: 2100, vx: 0, vy: 0, ground: null, lastFloor: 2100 })
  h.trail = []
  run(keys, 90)
  assert.ok(h.ride, 'the way through the rock has not taken her')
  let spent = 90
  assert.ok(run(keys, 1200, () => (spent++, h.ground)))
  return { ...world, spent }
}

test('However she falls she arrives on her feet, and to the left there is a shelf', () => {
  for (const [keys, from, to, floors] of [
    ['', 95, 102, [53, 54, 55]],
    ['down', 95, 102, [53, 54, 55]],
    ['left', 80, 93, [17]],
    ['right', 103, 121, [52, 53, 55, 56, 58]],
  ]) {
    const { h, spent } = arrive(keys)
    const [col, floor] = [colOf(h.x), rowOf(h.y)]
    assert.ok(col >= from && col <= to && floors.includes(floor), `${keys || 'no key'}: ${where(h)}`)
    assert.ok(spent < 720, `${keys || 'no key'} takes ${spent / 120} s`)
    assert.ok(!h.rewound)
  }
})

test('The button takes her up from the first minute on, and shelf b lies on the way', () => {
  const { w, h, run, thing } = open('overflow', at(104, 56))
  const post = thing('top')
  run('', 20)
  assert.equal(w.target(h)?.label, 'Ride')
  run('use', 1)
  assert.ok(run('', 900, () => post.s > post.halts[0].s - 60))
  run('jump', 1)
  run('', 60)
  assert.equal(where(h), '110,13')
  assert.ok(run('', 1200, () => post.s > post.line.length - 1))
  run('use', 1)
  assert.ok(run('', 1200, () => post.bound === null && Math.abs(post.s - post.halts[0].s) < 1))
  run('use', 1)
  assert.ok(run('', 1500, () => !h.ride))
  assert.ok(h.y < 2130, 'she is in the burrows')
})

test('Landing on the button is as good as a hand, walking over it is nothing', () => {
  const { h, run, thing } = open('overflow', at(101, 54))
  run('right', 240, () => colOf(h.x) >= 104)
  run('', 60)
  assert.ok(!h.ride)
  run('jump', 1)
  assert.ok(run('', 200, () => h.ride))
  assert.ok(run('', 600, () => thing('top').s > 100))
})

test('The paddles stand still until the works let their water go, then they reach the plughole', () => {
  const { w, h, run, thing } = open('overflow', at(110, 75))
  run('right', 20)
  assert.notEqual(w.target(h)?.label, 'Climb')
  w.set(null, 'waterworks/drain', true, true)
  run('', 2000)
  assert.ok(thing('basin').deep > 100 && h.swimming)
  Object.assign(h, { x: -846 })
  run('', 60)
  assert.equal(w.target(h)?.label, 'Climb')
  run('use', 1)
  const { line } = thing('drain')
  assert.deepEqual([line.xs[0], line.ys[0]], [-848, 3652])
  assert.deepEqual([line.xs.at(-1), line.ys.at(-1)], [1040, 2148])
  // Where she waits for the works to arrive she is past the valley's roof.
  run('', 1200)
  assert.ok(h.ride && h.y < def.at[1])
})

test('The hatch opens from above and from below', () => {
  const over = open('overflow', at(33, 36))
  over.run('', 10)
  over.run('right', 14)
  over.run('use', 1)
  over.run('right', 40)
  over.run('', 240)
  assert.ok(rowOf(over.h.y) > 36, where(over.h))

  const under = open('overflow', at(37, 40))
  under.run('', 20)
  assert.equal(under.w.target(under.h)?.label, 'Open')
  under.run('use', 1)
  under.run('', 60)
  under.run('left+up', 50)
  under.run('up', 240)
  under.run('up+right+jump', 50)
  under.run('right', 60)
  assert.equal(rowOf(under.h.y), 36, where(under.h))
})

test('Nobody walks up the ramp by standing on it: it carries her into the dip', () => {
  const { h, run } = open('overflow', at(141, 39))
  run('left', 40)
  run('', 420)
  assert.ok(h.ground)
  assert.ok(colOf(h.x) >= 119 && colOf(h.x) <= 122, where(h))
})

test('Under the hanging stairs and through the hollow of the hall she can simply walk, both ways', () => {
  for (const [from, to, keys] of [
    [123, 226, 'right'],
    [226, 123, 'left'],
  ]) {
    const { h, run } = open('overflow', at(from, 56))
    assert.ok(
      run(keys, 1300, () => colOf(h.x) === to),
      `${keys}: ${where(h)}`,
    )
  }
})

test('Out of the standing sea one falls on every side', () => {
  for (const [keys, side] of [
    ['left', (col) => col < 92],
    ['right', (col) => col > 103],
  ]) {
    const { h, run } = open('overflow', at(98, 70))
    run('', 30)
    assert.ok(h.swimming)
    assert.ok(run(keys, 600, () => h.ground && !h.swimming))
    assert.ok(side(colOf(h.x)), where(h))
  }
})

test('From the far side of the basin she gets back to the counter, dry or full', () => {
  for (const full of [false, true]) {
    const { w, h, run } = open('overflow', at(112, 75))
    if (full) w.set(null, 'waterworks/drain', true, true)
    run('', full ? 2000 : 20)
    for (let n = 0; n < 40 && colOf(h.x) > 79; n++) {
      run(full ? 'left+up' : 'left', 50)
      run('left+jump', 50)
    }
    assert.ok(colOf(h.x) <= 79, `${full ? 'full' : 'dry'}: ${where(h)}`)
  }
})

// What she cannot come to before the puzzles are there, and what it takes. Squares are above their floor.
const guarded = {
  'shelf a': [85, 16, 'falling to the left'],
  'shelf b': [115, 12, 'the button, halfway'],
  'the First Six': [130, 13, 'the Arrow asleep, or the umbrella from shelf b'],
  'the hanging step': [78, 25, 'the Arrow, or the address'],
  'the Site Map': [30, 25, 'the address'],
  'the shelf of the Window': [155, 29, 'the Arrow, or the pile of dictionaries'],
  'the ledge of the second field': [196, 30, 'a word'],
  'the Reading Room': [203, 40, 'the hillside'],
  "Nobody's Room": [33, 75, 'the counter at nought'],
}
const openly = {
  'the Heap': [98, 53],
  'the dip': [120, 57],
  'the pocket under the hundred': [77, 56],
  'the cliff top': [45, 35],
  'the Margin': [20, 35],
  'the counter': [75, 66],
  'the cellar': [55, 75],
  'the ledge beside the sea': [106, 61],
  'the sea': [98, 70],
  'the high ledge': [155, 35],
  'the hall of the boxes': [165, 55],
  'the second fire': [197, 55],
  'the foot of the hillside': [220, 55],
}
const been = ({ land, reached }, [col, row]) => reached[row * land.sheet.cols + col] === 1
const from = (col, row) => [at(col, row).x, at(col, row).y - 2]
const all = ['umbrella', 'cable', 'handheld']

for (const gear of [[], ['umbrella'], ['cable'], ['handheld'], all])
  test(`With ${gear.join(', ') || 'nothing'} she reaches what is open and can leave it again`, () => {
    const result = explore(def, { from: from(97, 54), gear })
    for (const [name, square] of Object.entries(openly)) assert.ok(been(result, square), name)
    for (const [name, square] of Object.entries(guarded)) assert.ok(!been(result, square), name)
    // The fall takes nobody up, the blue door waits for its sentence, and the grate is part of shelf b.
    const out = result.missed.map((it) => it.name).filter((name) => name !== view)
    assert.deepEqual(out.sort(), missed)
    assert.deepEqual(result.lost.map(where), [])
  })
// Only to look at. It hangs higher than a hand reaches.
const view = 'round-window'
const missed = ['fall', 'map-door', 'shelf-grate']

test('From every place that a puzzle, a ride or a fall leads to there is a way down to the button', () => {
  for (const name of Object.keys(guarded)) {
    // Its door stays open once it is.
    const on = { 'the Site Map': ['map'], "Nobody's Room": ['nobody'] }[name] ?? []
    const [col, row] = guarded[name]
    const result = explore(def, { from: from(col, row + 1), on })
    assert.ok(been(result, [104, 55]) || been(result, [105, 55]), name)
    assert.ok(been(result, openly['the counter']), name)
  }
})

test('Under the umbrella the First Six can be come to from shelf b', () => {
  const result = explore(def, { from: from(116, 13), gear: ['umbrella'] })
  assert.ok(been(result, guarded['the First Six']))
})
