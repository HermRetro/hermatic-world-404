import assert from 'node:assert/strict'
import test from 'node:test'
import def from '../../src/lands/mines/index.js'
import { explore } from '../../tools/lands/explore.mjs'

// The long walks through the whole mine. They take minutes; what single things do is tested in mines.test.mjs.

// Columns and rows of the land, as in its plan. A row here is that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const where = (h) => Math.floor((h.x - def.at[0]) / 16) + ',' + Math.round((h.y - def.at[1]) / 16)

// So long a walk may take of one processor.
const seconds = 900

// What the puzzles set. The walks below take them as solved or not, for nobody finds that out by trying.
const solved = ['heart', 'slab', 'plug', 'tuesday', 'canon', 'grate', 'ledger', 'cup']
// The places of the land by the square of her feet, and what it takes to come there.
const openly = {
  // Off the cage as it goes by, see below.
  'Three for People': [22, 5],
  'Shift Change': [8, 16],
  'the lip over the Gap': [24, 14],
  'the adit': [14, 36],
  'the ledge': [18, 30],
  'the West Balcony': [50, 39],
  'the causeway': [80, 44],
  'the lower hall': [64, 56],
  'the gallery': [60, 68],
  'the Deaf Room': [25, 66],
  'the bed of the Old One': [16, 74],
  'the sill of the Fifth Cup': [122, 68],
  'its deep floor': [138, 74],
  'its shelf': [145, 68],
  // The search takes it that she knocks as the mouth does.
  'the nook': [6, 29],
}
const guarded = {
  'the Lamp Room': [60, 14, 'leaves, from a middle stone'],
  'the shaft, east': [103, 16, 'leaves, and the rubble'],
  'the Points': [141, 36, 'the cart, behind the rubble'],
  'the east balcony': [117, 36, 'the cart, or the heart'],
  'the Drowned Level': [122, 46, 'the cart'],
  'the Canon': [20, 56, 'the twin stone in the hall'],
  'the bell rope': [157, 74, 'the ledger'],
}
// The other branch of the cart, which hangs on what is kept, a chain that is not built yet, and the last cup.
const nobody = {
  'the Night Watch': [140, 14],
  'the shelf under the lamp': [51, 28],
  'the fifth cup': [142, 78],
}
const been = ({ land, reached }, [col, row]) =>
  [-1, 0, 1].some((n) => [-1, 0].some((m) => reached[(row - 1 + m) * land.sheet.cols + col + n] === 1))
const from = (col, row) => [at(col, row).x, at(col, row).y - 2]
const notIn = (result, places) => Object.keys(places).filter((name) => !been(result, places[name]))
// The search sets her down inside the rubble now and then, as if it could be carried away. The test with the
// keys shows what happens there.
const trapped = ({ lost }) => lost.map(where).filter((one) => !['96,16', '97,16', '98,16'].includes(one))
const tools = ['umbrella', 'cable', 'handheld']

for (const gear of [[], ['umbrella'], ['cable'], ['handheld'], tools])
  test(`With ${gear.join(', ') || 'nothing'} she reaches what is open and is caught nowhere`, () => {
    const result = explore(def, { seconds, from: from(8, 16), gear })
    assert.deepEqual(notIn(result, openly), [])
    const more = gear.includes('handheld') || gear.includes('umbrella') ? overTheGap : []
    const left = Object.keys(guarded).filter((one) => !more.includes(one))
    assert.deepEqual(notIn(result, guarded), left)
    assert.deepEqual(notIn(result, nobody), Object.keys(nobody))
    assert.deepEqual(trapped(result), [])
  })
// On the old page a bridge lies over the Gap and nothing has come loose. The umbrella carries her over the Gap,
// and the low stone behind the Lamp Room, struck once, brings down the slab and the rubble beside it.
const overTheGap = [
  'the Lamp Room',
  'the shaft, east',
  'the Points',
  'the east balcony',
  'the Drowned Level',
]

test('With every puzzle solved only what is not built yet is left', () => {
  const result = explore(def, {
    seconds,
    from: from(8, 16),
    on: solved.filter((name) => name !== 'cup'),
  })
  assert.deepEqual(notIn(result, openly), [])
  assert.deepEqual(notIn(result, guarded), [])
  assert.deepEqual(notIn(result, nobody), Object.keys(nobody))
  assert.deepEqual(trapped(result), [])
})

test('From every way in, and from every place a ride or a fall leads to, she comes to the first fire', () => {
  const ways = {
    'the undercroft': [0, 36],
    'the mole hill': [5, 16],
    'the seam': [9, 74],
    'the shaft of the clockwork': [112, 16],
    ...Object.fromEntries(
      Object.entries({ ...guarded, ...nobody, 'the nook': [6, 29], 'Three for People': [22, 5] }).map(
        ([name, [c, r]]) => [name, [c, r]],
      ),
    ),
  }
  // Its door stays open once it is.
  const on = {
    'the Canon': ['canon'],
    'the nook': ['tuesday'],
    'the bell rope': ['ledger'],
    'the fifth cup': ['cup'],
  }
  for (const [name, [col, row]] of Object.entries(ways)) {
    const result = explore(def, { seconds, from: from(col, row), on: on[name] ?? [] })
    assert.ok(been(result, openly['Shift Change']), name)
    assert.deepEqual(trapped(result), [], name)
  }
})

test('Seven leaves lead from the causeway through the grating into the Lamp Room', () => {
  const result = explore(def, { seconds, from: from(80, 44), on: ['heart'] })
  assert.ok(been(result, guarded['the Lamp Room']))
})
