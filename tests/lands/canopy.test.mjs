import assert from 'node:assert/strict'
import test from 'node:test'
import { playtest } from '../helpers/playtest.mjs'
import canopy from '../../src/lands/canopy/index.js'
import { explore } from '../../tools/lands/explore.mjs'
import { open } from '../helpers/land.mjs'

const x = (col) => canopy.at[0] + 16 * col + 8
const y = (floor) => canopy.at[1] + 16 * floor
// The helper sets her down on the ground; a bough is nothing it knows, so she is let go over it.
function enter(c, floor, more = {}) {
  const place = { x: x(c), y: y(floor) - 4 }
  const all = open(canopy, { ...place, ...more })
  all.run('', 2)
  Object.assign(all.h, place, { ground: null, vy: 0 })
  return all
}
const col = (h) => (h.x - canopy.at[0]) / 16
const row = (h) => (h.y - canopy.at[1]) / 16
const near = (value, goal, slack, what) =>
  assert.ok(Math.abs(value - goal) <= slack, what + ': ' + value.toFixed(2) + ' instead of ' + goal)

// Every place that wants something first, as the squares she would stand in: left, top, right, bottom. How the
// curtain is raised stands in canopy-puzzles-2.test.mjs.
const shut = {
  'the room behind the Wind Door': [4, 25, 15, 28],
  'the top of Old Hollow, which is for the wind': [43, 1, 59, 6],
  'the ground the Hill lies on': [62, 11, 80, 13],
  'the hollow under her wing': [80, 12, 90, 15],
  // With the string beside it, whose middle is as high as she can tug it.
  'the highest nest, by the Great Bough or the wind': [126, 4, 147, 12],
  'the balcony and Dawn Perch, by the bench': [159, 7, 187, 24],
  "the finches' cellar": [94, 39, 103, 42],
}
// Squares that could hold her and lie where nobody is meant to come: outside the leaves
// and in a crack of the bark. Where the goat stands she stands on its back.
const nobodys = [
  [184, 0, 199, 6],
  [186, 21, 186, 21],
  [111, 11, 111, 11],
]
const within = ([l, t, r, b], c, line) => c >= l && c <= r && line >= t && line <= b
/** Which of the shut places nobody got to, and what else was not reached. */
function unreached({ goal, reached, brushed }) {
  const names = new Set()
  const others = []
  for (let i = 0; i < goal.length; i++) {
    if (!goal[i] || reached[i] || brushed[i]) continue
    const [c, r] = [i % 200, Math.floor(i / 200)]
    if (nobodys.some((one) => within(one, c, r))) continue
    const name = Object.keys(shut).find((one) => within(shut[one], c, r))
    if (name) names.add(name)
    else others.push(c + ',' + r)
  }
  return { names: [...names].sort(), others }
}
// Patient enough for a busy computer. What the search had no time for would look shut.
function search(options) {
  const result = explore(canopy, { ...options, seconds: 500 })
  assert.ok(!result.ranOut)
  return result
}
const from = (c, floor) => [x(c), y(floor)]
const places = (lost) =>
  lost.map((one) => [Math.floor((one.x - canopy.at[0]) / 16), (one.y - canopy.at[1]) / 16])

const hoist = from(172, 55)

playtest(
  'With nothing she gets from every way in to everything that is not shut on purpose, and back',
  () => {
    const { reached, lost, ...result } = search({ from: hoist })
    const { names, others } = unreached({ reached, ...result })
    assert.deepEqual(others, [])
    assert.deepEqual(names, Object.keys(shut).sort())
    // She finds back to the hoist from everywhere, so whoever begins at another way in gets as far.
    assert.deepEqual(places(lost), [])
    for (const [name, [c, r]] of Object.entries({ ropeway: [3, 4], shaft: [51, 74], pole: [114, 11] }))
      assert.ok(reached[r * 200 + c], name)
  },
)

playtest(
  'The cable opens nothing that is shut, the old page only where the Hill has not sat down yet, the umbrella what is up in the wind',
  () => {
    // At noon there was a meadow and no Hill on it. She walks through there, and back again; only the corner of the
    // hollow where the steps up to the meadow were stays shut, until the wing comes down.
    const then = ['the ground the Hill lies on']
    const flown = [
      'the balcony and Dawn Perch, by the bench',
      'the highest nest, by the Great Bough or the wind',
    ]
    const without = (open) => Object.keys(shut).filter((name) => !open.includes(name))
    for (const [gear, names] of [
      [['handheld', 'cable'], without(then)],
      [['handheld', 'cable', 'umbrella'], without([...then, ...flown])],
    ]) {
      const result = search({ from: hoist, gear })
      assert.deepEqual(unreached(result), { names: names.sort(), others: [] }, gear.join())
      assert.deepEqual(places(result.lost), [], gear.join())
    }
  },
)

test('Whoever puts the screen away in the hollow under the Hill walks out of it again the way she came', () => {
  const { h, run } = enter(96, 13, { gear: ['handheld'] })
  run('', 30)
  run('use', 60)
  run('use+left', 300)
  run('', 60)
  assert.ok(!h.old && row(h) > 15 && col(h) > 81 && col(h) < 91, 'she is under it: ' + [col(h), row(h)])
  run('use', 60)
  run('use+right', 300)
  run('', 60)
  assert.ok(!h.old && row(h) < 13.5 && col(h) > 92, 'she is out: ' + [col(h), row(h)])
})

playtest('Out of every place that wants something first there is a way back', () => {
  const inside = {
    nest: [133, 9],
    balcony: [168, 25],
    perch: [182, 9],
    cellar: [100, 43],
    'behind the Wind Door': [8, 29],
    hollow: [85, 16],
  }
  const also = Object.values(inside).map(([c, floor]) => from(c, floor))
  const { nodes, links, lost } = search({ from: hoist, also, on: ['curtain', 'wing'] })
  assert.deepEqual(places(lost), [])
  for (const [name, [c, floor]] of Object.entries(inside)) {
    const ways = nodes.filter((node) => node.i === (floor - 1) * 200 + c).map((node) => node.n)
    const been = new Set(ways)
    for (const n of been) for (const to of links[n]) been.add(to)
    // As far as the fire in the market.
    assert.ok(
      [...been].some((n) => nodes[n].i === 35 * 200 + 98),
      name,
    )
  }
})

test('Along the Street she only has to run: where it sags, a wedge leads up to the next boards', () => {
  for (const [keys, c, floor, goal] of [
    ['right', 19, 36, 30],
    ['left', 30, 36, 19],
    ['right', 80, 37, 104],
    ['left', 72, 38, 58],
    ['right', 150, 36, 190],
    ['left', 190, 36, 147],
  ]) {
    const { h, run } = enter(c, floor)
    const there = run(keys, 700, () => (keys === 'right' ? col(h) > goal : col(h) < goal) || row(h) > 39)
    assert.ok(there && row(h) < 39, keys + ' from ' + c + ' ends at ' + [col(h), row(h)])
  }
})

test('A bough gives way by what lies on it and how far out, and comes back up', () => {
  const { h, w, thing, run } = enter(152, 50)
  const first = thing('first')
  w.remove(thing('weight'))
  run('', 200)
  assert.ok(h.ground === first)
  near(first.sunk, 2, 0.1, 'under her alone')
  near(row(h), 50 + 2 * ((152.5 - 146) / 10) ** 2, 0.15, 'she stands on the curve')
  run('left', 40)
  assert.ok(first.sunk < 1.8, 'less near the trunk: ' + first.sunk)
})

test('First Weights: the stone goes, she flies up to the ledge', () => {
  const { h, w, thing, run } = enter(154, 50)
  const first = thing('first')
  run('', 240)
  near(first.sunk, 6, 0.1, 'under both')
  run('use')
  run('', 60)
  assert.ok(w.carried, 'she has lifted it')
  near(first.sunk, 6, 0.1, 'it weighs as much on her head')
  run('left', 60, () => col(h) < 153.5)
  run('right+use')
  let best = Infinity
  const up = run('right', 200, () => {
    best = Math.min(best, row(h))
    return h.ground && row(h) < 45.2
  })
  assert.ok(up && col(h) > 158, 'on the ledge: ' + [col(h), row(h), 'best', best])
})

/** She stands at the tip with a flock beside her, which leaves: how high she gets, in rows of the land. */
function thrown(id, tip, floor, { extra, keys }) {
  const { h, thing, run } = enter(tip, floor)
  const bough = thing(id)
  bough.extra = extra
  run('', 240)
  bough.extra = 0
  let best = Infinity
  run(keys, 260, () => {
    best = Math.min(best, row(h))
    return h.ground && best < floor && h.vy === 0 && row(h) > best + 0.5
  })
  return { best, h }
}

test('Each bough throws her as high as its puzzle needs, and steering takes her there', () => {
  for (const [id, tip, from, keys, col0, col1, floor, highest] of [
    ['bench', 175, 29, 'left', 164, 171, 25, 24],
    ['eye', 70, 31, 'right', 79, 82, 28, 27],
    ['great', 122, 12, 'right', 126, 140, 7, 6],
  ]) {
    const { best, h } = thrown(id, tip, from, { extra: 2, keys })
    assert.ok(best <= highest, id + ' gets her to ' + best)
    assert.ok(
      col(h) >= col0 - 0.5 && col(h) <= col1 + 1.5 && Math.abs(row(h) - floor) < 3,
      id + ' lands her at ' + [col(h), row(h)],
    )
  }
})
