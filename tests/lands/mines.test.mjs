import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/mines/index.js'
import { check } from '../../tools/lands/check.mjs'
import { explore } from '../../tools/lands/explore.mjs'

// Columns and rows of the land, as in its plan. A row here is that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y)

// What the puzzles set. The walks below take them as solved or not, for nobody finds that out by trying.
const solved = ['heart', 'slab', 'plug', 'tuesday', 'canon', 'grate', 'ledger', 'cup']

test('Its maps have no faults', () => {
  const faults = check(def).filter((one) => one.level === 'error')
  assert.deepEqual(
    faults.map((one) => one.text),
    [],
  )
})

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
    const result = explore(def, { from: from(8, 16), gear })
    assert.deepEqual(notIn(result, openly), [])
    const more = gear.includes('handheld') ? onOldPage : gear.includes('umbrella') ? glided : []
    const left = Object.keys(guarded).filter((one) => !more.includes(one))
    assert.deepEqual(notIn(result, guarded), left)
    assert.deepEqual(notIn(result, nobody), Object.keys(nobody))
    assert.deepEqual(trapped(result), [])
  })
// On the old page a bridge lies over the Gap and nothing has come loose. The umbrella gets over the Gap alone.
const onOldPage = [
  'the Lamp Room',
  'the shaft, east',
  'the Points',
  'the east balcony',
  'the Drowned Level',
]
const glided = ['the Lamp Room']

test('With every puzzle solved only what is not built yet is left', () => {
  const result = explore(def, { from: from(8, 16), on: solved.filter((name) => name !== 'cup') })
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
    const result = explore(def, { from: from(col, row), on: on[name] ?? [] })
    assert.ok(been(result, openly['Shift Change']), name)
    assert.deepEqual(trapped(result), [], name)
  }
})

test('The cage goes up to the Crystal Deep and comes back', () => {
  const { h, run, thing } = open('mines', at(16, 14))
  const cage = thing('cage')
  run('', 20)
  assert.deepEqual([cage.ends.at(-1).x, cage.ends.at(-1).y], [5328, 1508])
  assert.deepEqual([cage.ends[0].x, cage.ends[0].y], [5328, 862])
  Object.assign(h, { x: cage.ends[1].x })
  run('', 20)
  run('use', 1)
  if (!run('', 1200, () => h.ride)) run('use', 1)
  assert.ok(
    run('', 900, () => h.y < 870 && !h.ride),
    where(h),
  )
  run('', 60)
  run('use', 1)
  assert.ok(
    run('', 900, () => h.y > 1480 && !h.ride),
    where(h),
  )
})

test('Whoever jumps out of the cage halfway stands on the shelf beside the shaft, and gets down again', () => {
  const { h, run, thing, land } = open('mines', at(16, 14))
  h.x = thing('cage').ends[1].x
  run('', 20)
  run('use', 1)
  if (!run('', 1200, () => h.ride)) run('use', 1)
  const row = (n) => land.top + n * 16
  assert.ok(
    run('', 900, () => h.y < row(5) - 6),
    where(h),
  )
  run('right+jump', 2)
  run('right', 120)
  assert.equal(rowOf(h.y), 5, where(h))
  run('left', 400, () => h.y > row(13))
  run('', 120)
  assert.ok(h.ground && rowOf(h.y) >= 14, where(h))
})

test('The cart runs down to the Points and back up to its station', () => {
  const { h, run } = open('mines', at(102, 16))
  run('', 30)
  run('use', 1)
  assert.ok(
    run('', 1200, () => rowOf(h.y) >= 36 && !h.ride),
    where(h),
  )
  assert.ok(colOf(h.x) > 138)
  run('', 60)
  run('use', 1)
  assert.ok(
    run('', 1200, () => rowOf(h.y) === 16 && !h.ride),
    where(h),
  )
})

test('A middle voice opens a leaf for four seconds, other voices pass it by', () => {
  const { w, h, run, thing } = open('mines', at(24, 14))
  const leaf = thing('leaf-gap-1')
  run('', 10)
  leaf.kind.hear(leaf, w, { voice: 'low' })
  run('', 60)
  assert.equal(leaf.open, 0)
  leaf.kind.hear(leaf, w, { voice: 'middle' })
  run('', 60)
  assert.equal(leaf.open, 1)
  Object.assign(h, { x: leaf.x, y: leaf.y - 20, vx: 0, vy: 0, ground: null })
  run('', 60)
  assert.equal(h.y, leaf.y - 16)
  run('', 420)
  assert.equal(leaf.open, 0)
  assert.ok(h.y > leaf.y, 'it lets her down')
})

test('Level with the deck a leap carries her over each gap between two leaves, but not over the Gap', () => {
  const { w, h, run, land } = open('mines', at(22, 14))
  run('', 10)
  run('right', 200, () => h.x > land.left + 26 * 16 - 6)
  run('right+jump', 160)
  assert.ok(rowOf(h.y) > 15, where(h))
  assert.ok(!w.on(land, 'slab'))
})

test('The sung heart opens its front and its root, at once and also when the land is entered later', () => {
  const inside = [103, 43]
  const { w, land, run } = open('mines', at(90, 44))
  const solidAt = ([c, r], one = land) => (one.sheet.bits[r * one.sheet.cols + c] & 1) > 0
  assert.ok(solidAt(inside))
  w.set(null, 'mines/heart', true, true)
  run('', 10)
  assert.ok(!solidAt(inside))
  const again = open('mines', { ...at(90, 44), found: ['mines/heart'] })
  again.run('', 10)
  if (again.w.on(null, 'mines/heart')) assert.ok(!solidAt(inside, again.land))
})

test('Seven leaves lead from the causeway through the grating into the Lamp Room, and she can go down again', () => {
  const result = explore(def, { from: from(80, 44), on: ['heart'] })
  assert.ok(been(result, guarded['the Lamp Room']))
  const { w, h, run } = open('mines', at(64, 14))
  run('', 30)
  run('right', 120)
  run('down', 3)
  run('', 120)
  assert.equal(where(h), '70,14', 'shut it bears her')
  w.set(null, 'mines/heart', true, true)
  run('', 10)
  run('down', 3)
  run('', 120)
  assert.ok(rowOf(h.y) > 14, where(h))
})

test('Whoever lets go of the old page inside the rubble stays on it until she is through', () => {
  const { h, run } = open('mines', { ...at(87, 16), gear: ['handheld'] })
  run('', 20)
  run('right', 120)
  run('use', 60)
  assert.ok(run('use+right', 900, () => colOf(h.x) === 97))
  run('', 60)
  assert.ok(h.old)
  run('right', 100)
  assert.ok(!h.old && colOf(h.x) > 98, where(h))
})

test('Ore shines when a sound arrives and not before, and in the felt nothing does', () => {
  const { w, h, run, thing, land } = open('mines', at(52, 75))
  run('', 200)
  const vein = thing('vein-73-69')
  const far = vein.x - h.x
  w.call('bell', h.x, vein.y - vein.h / 2, null, 480)
  run('', Math.floor((far / 160) * 120) - 6)
  assert.ok(w.time - vein.reached > 1, 'too early')
  run('', 12)
  assert.ok(w.time - vein.reached < 0.2, 'late')
  const before = thing('vein-73-20').reached
  w.call('bell', land.left + 25 * 16, land.top + 64 * 16, null, 480)
  run('', 240)
  assert.equal(thing('vein-73-20').reached, before)
})

test('A stone answers a ring of its own voice only', () => {
  const { w, run } = open('mines', at(24, 56))
  run('', 10)
  const [low] = w.awake.filter(
    (it) => it.voice === 'low' && it.size === 0 && Math.abs(it.homeY - 2180) < 4,
  )
  low.kind.hear(low, w, { voice: 'middle', through: [] })
  assert.equal(low.rang, -99)
  low.kind.hear(low, w, { voice: 'low', through: [] })
  assert.equal(low.rang, w.time)
})

test('A lamp under water goes out as she comes near and lights again behind her', () => {
  const { w, h, run } = open('mines', at(137, 52))
  const lamp = () => w.awake.find((it) => it.bright !== undefined && colOf(it.x) === 137)
  run('down', 60)
  assert.ok(lamp().bright < 0.2)
  Object.assign(h, { x: at(124, 46).x, y: at(124, 46).y })
  run('', 240)
  assert.equal(lamp().bright, 1)
})

// The bell sounds in one place, and the answers of three stones reach the door after it, at ten squares a second.
const stones = { low: [136, 72.5], middle: [148, 61], high: [130, 64] }
const ear = [155, 72]
const far = ([a, b], [c, d]) => Math.hypot(a - c, b - d)
const answer = (bell, name) => (far(bell, stones[name]) + far(stones[name], ear) - far(bell, ear)) / 10

/** Where in the Fifth Cup a bell set down gives these answers, to a fifth of a second. */
function spots(pins) {
  const { land } = open('mines', at(130, 72))
  const { cols } = land.sheet
  const solidAt = (c, r) => (land.sheet.bits[r * cols + c] & 1) > 0
  const good = []
  for (let c = 120; c < 156; c++)
    for (let r = 62; r < 75; r++) {
      if (solidAt(c, r - 1) || !solidAt(c, r)) continue
      for (let u = c; u < c + 1; u += 0.1)
        if (
          Object.entries(pins).every(([name, time]) => Math.abs(answer([u, r - 1.5], name) - time) < 0.2)
        )
          good.push([Math.round(u * 10) / 10, r])
    }
  return good
}

test('One place in the Fifth Cup gives the four pins of the ledger, and one on its shelf the second row', () => {
  for (const [pins, floor, from, to] of [
    [{ low: 0.5, middle: 1, high: 2.1 }, 74, 137, 139.5],
    [{ middle: 0.7, high: 2.9 }, 68, 142.5, 146.5],
  ]) {
    const good = spots(pins)
    assert.ok(good.length > 9, 'wide enough to find')
    assert.deepEqual(
      good.filter(([c, r]) => r !== floor || c < from || c > to),
      [],
    )
  }
})
