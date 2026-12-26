import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/harbour/index.js'
import { explore } from '../../tools/lands/explore.mjs'

// How far she comes in the harbour before its puzzles are there. Columns and rows of the land; a row is the
// lowest she fills when she stands there.
const from = (col, row) => [def.at[0] + 16 * col + 8, def.at[1] + 16 * (row + 1) - 2]
const near = [-1, 0, 1]
const been = ({ land, reached }, [col, row]) =>
  near.some((v) => near.some((u) => reached[(row + v) * land.sheet.cols + col + u] === 1))
const names = (list) => Object.keys(list)
const comes = (result, places) => names(places).filter((name) => been(result, places[name]))
// Where only a puzzle leads, as columns and rows from and to: West End with the shaft up to it, the lantern stair,
// the far end of the gallery, the Crown and its cell, Lamp Rock, the Keel Room.
const closed = [
  [0, 26, 40, 47],
  [44, 44, 51, 47],
  [157, 28, 164, 31],
  [198, 0, 223, 18],
  [260, 18, 270, 22],
  [245, 60, 279, 79],
]
const shutOff = ({ homeX, homeY }) => {
  const [col, row] = [Math.floor((homeX - def.at[0]) / 16), Math.round((homeY - def.at[1]) / 16)]
  return closed.some(
    ([left, top, right, bottom]) => col >= left && col <= right && row >= top && row <= bottom,
  )
}
// What she has not come to although no puzzle keeps it. The planks wait up at the yards until SHE UP.
// What only gives light hangs higher than a hand reaches, and has no name of its own.
const missed = (result) =>
  result.missed
    .filter((it) => !shutOff(it))
    .map((it) => it.name)
    .filter((name) => !name.startsWith('at/') && !name.startsWith('chair-'))

// The first thing she sees of the harbour, from the basket, the pole and the fence.
const arrivals = { 'the jetty': [65, 55], 'the first fire': [52, 55], 'the Rope Walk': [20, 55] }
// West End, which the walk of the ropes leads up to: the planks to Blank begin there.
const west = { 'the fence': [2, 38], 'the mast of West End': [24, 32], 'before the arch': [30, 35] }
// Everything from Puffin Row to the coach. The first string leads up there.
const harbour = {
  'the bunks': [47, 32],
  'Puffin Row': [53, 36],
  'the loft': [84, 36],
  'the gallery': [84, 26],
  'the Lee': [91, 55],
  'the Pocket': [95, 72],
  'the chapel': [83, 72],
  'the Drawer': [101, 26],
  "Ada's stand": [101, 17],
  "Ada's upper floor": [92, 11],
  'the western doorstep': [103, 41],
  'the eastern doorstep': [156, 41],
  'Bell Rock': [131, 55],
  'the room in Bell Rock': [132, 64],
  "Bram's stand": [160, 21],
  'the glass house': [172, 21],
  'the second fire': [167, 39],
  'the Bilge': [178, 55],
  'the valve': [196, 39],
  'the Kite Field': [228, 33],
  'the platform': [272, 32],
  'the Quay': [222, 51],
  'the pit of the dock': [245, 58],
}
// Under the ship, and open as soon as she has risen.
const keel = { 'the Keel Room': [256, 66] }
// What a puzzle keeps, and which.
const guarded = {
  'the lantern stair': [47, 46], // the lantern stair
  'the biscuit floor': [170, 30], // the biscuit floor
  'the landing of the tin': [161, 30], // the biscuit floor
  'the Crown': [214, 11], // the chair on its line
  'the cell under the lid': [208, 17], // the line of the great kite; her way out of it is in harbour.test.mjs
  'the Lamp Rock': [264, 21], // the kite's tail
}

// The first way out of these that anybody would try: these keys, until she stands somewhere below.
const out = {
  'the lantern stair': 'right+down',
  'the biscuit floor': 'left',
  'the landing of the tin': 'right',
  'the Crown': 'left',
  'the Lamp Rock': 'right',
  'the hold': 'left',
}
function leaves(name) {
  const [col, row] = { ...guarded, 'the hold': [256, 55] }[name]
  const { h, run } = open('harbour', { x: from(col, row)[0], y: from(col, row)[1] + 2 })
  run(out[name], 1200, () => !!h.ground && h.y > from(col, row)[1] + 40)
  return [Math.floor((h.x - def.at[0]) / 16), Math.round((h.y - def.at[1]) / 16) - 1]
}

// Where nothing leads on from. Where she stood on something that has gone away since she only falls.
const shutIn = ({ lost }) =>
  lost
    .filter(({ x, y }) => {
      const { h, run } = open('harbour', { x, y })
      run('', 60)
      return h.y < y + 8
    })
    .map(({ x, y }) => [Math.floor((x - def.at[0]) / 16), Math.floor((y - 1 - def.at[1]) / 16)])

// Whoever has the console has the tune of the lantern stair in it from the beginning.
const openTo = (gear) => (gear.includes('handheld') ? ['the lantern stair'] : [])
const all = ['umbrella', 'cable', 'handheld']
const gears = [[], ['umbrella'], ['cable'], ['handheld'], all]
const called = (gear) => gear.join(', ') || 'nothing'

for (const gear of gears)
  test(`With ${called(gear)} she stays at the Arrivals until she has flown the first string`, () => {
    const result = explore(def, { from: from(...arrivals['the first fire']), gear })
    assert.deepEqual(comes(result, arrivals), names(arrivals))
    for (const places of [west, harbour, keel]) assert.deepEqual(comes(result, places), [])
    assert.deepEqual(comes(result, guarded), openTo(gear))
    assert.equal(result.lost.length, 0)
  })

// These walks go through the whole harbour and take minutes, so only with nothing and with everything.
for (const gear of [[], all])
  test(`With ${called(gear)} she comes from the Quay to everything that no puzzle keeps, and back`, () => {
    const result = explore(def, { from: from(...harbour['the Quay']), gear, seconds: 400 })
    assert.deepEqual(comes(result, { ...arrivals, ...harbour }), names({ ...arrivals, ...harbour }))
    // With the umbrella she glides from the roof of the gallery to its far end, which the search does not always try.
    // And if it takes the hole in Marmalade's side for filled, the airship lifts her onto Lamp Rock.
    const perhaps = [
      ...(gear.includes('umbrella') ? ['the landing of the tin'] : []),
      ...(result.granted.has('home:undercroft-3') ? ['the Lamp Rock'] : []),
    ]
    assert.deepEqual(
      comes(result, guarded).filter((name) => !perhaps.includes(name)),
      openTo(gear),
    )
    // Whoever has the old page may look the ship free.
    if (!gear.includes('handheld')) assert.deepEqual(comes(result, keel), [])
    // The umbrella carries her over the arch, which harbour.test.mjs flies with keys. The search tries it last
    // and only sometimes comes upon so long a flight, so it is asked only about those who have none.
    if (!gear.includes('umbrella')) assert.deepEqual(comes(result, west), [])
    assert.deepEqual(missed(result), [])
    assert.deepEqual(shutIn(result), [])
    // Whoever a puzzle has let up there comes down into this round again.
    for (const name of names(out)) assert.ok(been(result, leaves(name)), `${name}: ${leaves(name)}`)
  })

test('From the end of the planks to Blank she comes over West End down to the Arrivals', () => {
  const result = explore(def, { from: from(...west['the fence']), shut: true })
  assert.deepEqual(comes(result, { ...west, ...arrivals }), names({ ...west, ...arrivals }))
  // Back up from the shore it takes the great rope, which harbour-puzzles-1.test.mjs stretches with keys. So
  // nothing leads back from there by feet alone, and there is a way back from everywhere above it.
  const rows = result.lost.map((one) => Math.floor((one.y - 1 - def.at[1]) / 16))
  assert.ok(Math.min(...rows) > 42, `nothing leads back from row ${Math.min(...rows)}`)
})

test('Once the ship has risen the room under her keel is open, and nobody is shut in there', () => {
  const result = explore(def, {
    from: from(...harbour['the Quay']),
    on: ['untied', 'ship'],
    seconds: 400,
  })
  assert.deepEqual(comes(result, keel), names(keel))
  assert.deepEqual(shutIn(result), [])
})
