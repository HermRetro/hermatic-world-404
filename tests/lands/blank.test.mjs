import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import { explore } from '../../tools/lands/explore.mjs'
import { load } from '../../tools/lands/read.mjs'
import { faults } from '../../tools/lands/whole.mjs'
import { keep } from '../../src/lands/index.js'
import {
  falling,
  inFront,
  level,
  opposite,
  rising,
  strokes,
} from '../../src/lands/blank/parts/line/strokes.js'
import { frames } from '../../src/lands/blank/look/frames.js'
import { pane, windows } from '../../src/lands/blank/look/places.js'
import { gap } from '../../src/lands/blank/look/torn.js'
import { air } from '../../src/lands/kit/tiles.js'

const blank = await load('blank')
const [left, top] = blank.def.at
const place = (col, row) => ({ x: left + col * 16, y: top + row * 16 })

/** She stands in a column on the floor of a row, and the land has settled. */
function stand(col, row, more) {
  const world = open('blank', { ...place(col, row), ...more })
  world.run('', 30)
  const { h, land, run } = world
  const { line } = land.state
  return {
    ...world,
    line,
    col: () => (h.x - left) / 16,
    row: () => (h.y - top) / 16,
    /** Holds keys until her feet are in this column, and says whether they came there. */
    to: (keys, goal) => run(keys, 2400, () => Math.abs(h.x - (left + goal * 16)) < 4),
    has: (kind, row, from, to) => {
      for (let c = from; c <= to; c++) if (!line.has(c, row, kind)) return false
      return true
    },
    draw: (kind, cells) => {
      for (const [c, r] of cells) {
        line.draw(c, r, kind)
        land.state.threads.add(c, r, kind)
      }
    },
  }
}
const about = (a, b, slack) => assert.ok(Math.abs(a - b) <= slack, a + ' is not ' + b)

test('The openings of the land lie where its neighbours expect them', () => {
  const said = faults([blank])
  // Finds, people and signals come after the ground.
  assert.deepEqual(
    said.filter((line) => !/^blank (has no|never sets) /.test(line)),
    [],
  )
})

// ---- the line

test('Whoever walks off the planks is held by a line, which stays', () => {
  const { to, row, has, run, line } = stand(175, 40)
  const before = [...line.all()].length
  assert.ok(to('left', 160))
  assert.equal(row(), 40)
  assert.ok(has(level, 40, 161, 165))
  assert.ok([...line.all()].length >= before + 5)
  assert.ok(to('right', 175))
  run('', 60)
  assert.equal(row(), 40)
})

test('One line leads from the harbour over the Stamp and round the fold, and behind it ends in a gap', () => {
  const { to, run, row, has, line } = stand(175, 40)
  to('left', 155)
  run('left', 60)
  run('left+jump', 60)
  assert.ok(to('left', 141))
  assert.equal(row(), 37)
  assert.ok(to('left', 98))
  assert.equal(row(), 37)
  assert.ok(has(level, 37, 100, 139))
  // From behind she sees the same line. Under the Stamp nothing was drawn, and there she falls.
  assert.ok(to('left', 61))
  assert.equal(row(), 37)
  assert.ok(!line.has(opposite(150), 37, level))
  run('left', 200)
  assert.ok(row() > 50, 'she fell')
})

test('Behind nothing new can be drawn', () => {
  const { to, run, row, line } = stand(97, 37)
  to('left', 95)
  const before = line.text()
  run('left', 500)
  assert.equal(line.text(), before)
  assert.ok(row() > 50)
})

// A crossing at column 160: a level line on row 45 and two slopes through its left end.
const crossing = [
  [level, [161, 160, 159, 158, 157, 156].map((c) => [c, 45])],
  [
    rising,
    [
      [160, 44],
      [161, 43],
      [159, 45],
      [158, 46],
      [157, 47],
      [156, 48],
    ],
  ],
  [
    falling,
    [
      [160, 45],
      [161, 46],
      [159, 44],
      [158, 43],
      [157, 42],
      [156, 41],
    ],
  ],
]
for (const [keys, wanted] of [
  ['left', 45],
  ['left+up', 41],
  ['left+down', 49],
])
  test('At a crossing ' + keys + ' leads to row ' + wanted, () => {
    const { h, draw, to, run, row } = stand(161.5, 44.5)
    for (const [kind, cells] of crossing) draw(kind, cells)
    Object.assign(h, { ...place(161.5, 45), vx: 0, vy: 0 })
    run('', 20)
    assert.equal(row(), 45)
    assert.ok(to(keys, 156.2))
    about(row(), wanted, 0.6)
  })

test('Holding Up on the ridge of the House she goes on uphill, to the fold and to the Kite', () => {
  for (const [from, keys, goal, wanted, kind] of [
    [121, 'left+up', 101, 29, falling],
    [115, 'right+up', 158, 6, rising],
  ]) {
    const { h, run, to, row, line } = stand(118, 56)
    Object.assign(h, { ...place(from, 45), vx: 0, vy: 0 })
    run('', 60)
    assert.ok(row() > 47 && row() < 51, 'she stands on the roof')
    assert.ok(to(keys, goal))
    about(row(), wanted, 0.6)
    assert.ok(
      line.has(goal, wanted - (kind === falling ? 0 : 1), kind) || line.has(goal - 1, wanted, kind),
    )
  }
})

test('A line runs through nothing solid and not into the Picture', () => {
  const { h, draw, run, line } = stand(136, 12)
  draw(level, [
    [135, 8],
    [136, 8],
  ])
  Object.assign(h, { ...place(135.5, 8), vx: 0, vy: 0 })
  run('left', 200)
  assert.ok(![...line.all()].some(([c, r]) => c >= 106 && c < 134 && r >= 2 && r < 14))
  assert.ok(![...line.all()].some(([c]) => !inFront(c)))
})

test('With Down she slides on a slope, and with Down and Jump she lets go of the line', () => {
  const slope = stand(165, 35)
  Object.assign(slope.h, { ...place(165, 35), vx: 0, vy: 0 })
  slope.run('', 10)
  const from = slope.h.x
  slope.run('down', 40)
  assert.ok(slope.h.x > from + 30, 'she slid to the right')

  const flat = stand(175, 40)
  flat.to('left', 160)
  flat.run('down')
  flat.run('down+jump', 60)
  flat.run('', 200)
  assert.ok(flat.row() >= 55)
})

test('A slope that runs into the Wire leads on both ways', () => {
  const { h, draw, run, col } = stand(160, 40)
  draw(
    falling,
    Array.from({ length: 22 }, (_, n) => [140 + n, 10 + n]),
  )
  for (const [keys, goal] of [
    ['left', 141],
    ['right', 155],
  ]) {
    Object.assign(h, { ...place(148.5, 18.5), vx: 0, vy: 0 })
    run('', 10)
    assert.ok(Math.abs(col() - 148.5) < 0.2, 'it holds her')
    assert.ok(run(keys, 400, () => (col() - goal) * (goal - 148) > 0))
  }
})

test('With half a foot past the end of a slope she still stands on it, and can go both ways', () => {
  for (const [keys, wanted] of [
    ['left', -1],
    ['right', 1],
  ]) {
    const { h, run, land } = stand(165, 35)
    Object.assign(h, { ...place(165.5, 35.5), vx: 0, vy: 0 })
    run('', 10)
    const { foot } = land.state
    assert.ok(h.ground === foot)
    h.x = left + 168 * 16
    h.y = top + 38 * 16 + 1
    foot.on = { col: 167, row: 37, kind: falling, tilt: 1 }
    run(keys, 40)
    assert.ok(h.ground && (h.x - left - 168 * 16) * wanted > 30, keys)
  }
})

test('The Wire holds her and can be drawn over', () => {
  const { h, run, row, to, has } = stand(160, 40)
  Object.assign(h, { ...place(160, 17.8), vx: 0, vy: 0 })
  run('', 30)
  assert.equal(row(), 18)
  assert.ok(to('left', 137))
  assert.equal(row(), 18)
  assert.ok(has(level, 18, 138, 141))
})

test('With the handheld she walks on the ruled lines and draws where today the Stamp is', () => {
  const { h, to, run, row, has } = stand(175, 40, { gear: ['handheld'] })
  to('left', 158)
  run('use', 40)
  assert.ok(h.old)
  run('use+left', 2000, () => h.x < left + 137 * 16)
  assert.equal(row(), 40)
  assert.ok(has(level, 40, 138, 155))
})

test('The wardrobe can be entered on the old page, and left the same way', () => {
  const { h, run, col } = stand(42, 56, { gear: ['handheld'], found: ['page:crayon-8'] })
  run('use', 40)
  run('use+left', 1500, () => h.x < left + 34.5 * 16)
  run('', 60)
  assert.ok(col() < 36 && !h.old, 'she stands inside')
  run('use', 40)
  run('use+right', 1500, () => h.x > left + 40 * 16)
  run('', 60)
  assert.ok(col() > 38)
})

test('What was drawn is still there after a save, and any drawing fits into it', () => {
  const { w, land, to, draw } = stand(175, 40)
  to('left', 158)
  const { blank: saved } = keep(w).kept
  assert.ok(saved.line === land.state.line.text())
  const again = strokes(saved.line)
  assert.ok([161, 160, 159].every((c) => again.has(c, 40, level)))
  for (let r = 1; r < 56; r++)
    for (let c = 100; c < 170; c++) draw([level, rising, falling][(r + c) % 3], [[c, r]])
  assert.ok(land.state.line.text().length <= 2400)
})

// ---- the paper

test('Whoever has waded through the ink leaves prints, and behind it is white and does the same', () => {
  for (const [from, keys, goal] of [
    [144, 'right', 160],
    [55, 'left', 40],
  ]) {
    const { w, h, land, to, run } = stand(from, 57)
    assert.ok(w.levelAt(Math.round(h.x), Math.round(h.y) - 2) !== null, 'she stands in it')
    const prints = land.things.find((it) => it.name === 'prints')
    assert.ok(to(keys, goal))
    assert.ok(prints.left.length > 5)
    run('', 1300)
    assert.equal(prints.left.length, 0)
  }
})

test('Where the black paper is torn one looks through, and every window hangs on paper that is whole', () => {
  const { w } = open('blank', place(60, 56))
  let torn = 0
  for (let c = 30; c < 100; c++)
    for (let r = 1; r < 56; r++) {
      const { x, y } = place(c, r)
      const through = w.plane.bitsAt(Math.floor(x / 16), Math.floor(y / 16)) & air
      if (through) assert.ok(gap(x + 8, y + 8) < 0, c + ',' + r)
      if (through) torn++
    }
  assert.ok(torn > 300)
  for (const { name, back, row } of frames)
    for (let u = 0; u <= 80; u += 8)
      for (let v = 0; v <= 48; v += 8) {
        const { x, y } = place(back, row)
        assert.ok(gap(x + u, y + v) > 0, name)
      }
})

// ---- the way home

test('The sheet of paper carries her to the lake, and from then on back as well', () => {
  const { w, h, land, run } = stand(6, 40)
  const [near, far] = land.things
    .filter((it) => it.which !== undefined)
    .sort((a, b) => a.which - b.which)
  assert.ok(near.kind.prompt(near, w))
  assert.ok(!far.kind.prompt(far, w), 'nothing waits by the lake before she has sailed')
  run('use')
  run('', 2400, () => !h.ride)
  assert.ok(Math.hypot(h.x - 70, h.y - 238) < 48)
  assert.ok(w.on(land, 'sailed'))
  run('', 60)
  run('use')
  run('right', 30)
  assert.ok(h.ride)
  run('', 2400, () => !h.ride)
  about(h.x, left + 6 * 16, 48)
  assert.equal(h.y, top + 40 * 16)
})

// ---- where she can get

/** Nobody has to stand on them: they keep the wind off the planks. */
const tops = ['0,0', '4,0']
// She may stop with half a foot past the end of a slope. Set down there anew, as explore.mjs does it, she has
// nothing under her; in the game the slope is still hers, and she walks on both ways.
const atCorner = ({ x }) => (x - left) % 16 === 0
const squareOf = ({ x, y }) => [Math.floor((x - left) / 16), Math.floor((y - top - 1) / 16)]

for (const [from, where, gear] of [
  ['harbour', [196, 40], []],
  ['paper', [10, 40], ['handheld']],
])
  test(`From the ${from} with ${gear[0] ?? 'nothing'} she gets everywhere, and out again`, () => {
    const { x, y } = place(...where)
    const result = explore(blank.def, { from: [x, y - 4], gear })
    assert.ok(result.back)
    // What hangs behind the Picture and sits on it needs a drawing.
    assert.deepEqual(
      result.missed.map((it) => it.name).filter((name) => !['lit-deadair', 'bird'].includes(name)),
      [],
    )
    assert.deepEqual(result.lost.filter((node) => !atCorner(node)).map(squareOf), [])
    const never = result.rooms.filter(({ all, been }) => all && !been).map(({ room }) => String(room.at))
    assert.deepEqual(never.sort(), tops)
    // Without the old page the inside of the wardrobe stays shut: four squares, and the corner of a podium. On
    // the roof the squares over a slope count as ground too, but her feet are in the slope itself.
    for (const { room, all, been } of result.rooms)
      if (!tops.includes(String(room.at)))
        assert.ok(all - been <= 8, room.name + ' ' + been + ' of ' + all)
  })

test('She walks over the whole roof of the House, from one end to the other', () => {
  const { h, run, to, row } = stand(118, 56)
  Object.assign(h, { ...place(121.5, 48), vx: 0, vy: 0 })
  run('', 40)
  const passed = []
  for (const col of [120, 119, 118, 117, 116, 115]) {
    assert.ok(to('left', col))
    passed.push(Math.round(row()))
  }
  assert.deepEqual(passed, [48, 47, 46, 47, 48, 49])
})

test('The ground leaves room for a net of lines that passes every window behind without a gap', () => {
  const world = stand(123.8, 53)
  const { w, to, row, has } = world
  // The one long line she walks with her own feet: from the barrel, close over the hill, to the last window.
  assert.ok(to('right', 158))
  assert.equal(row(), 53)
  assert.ok(has(level, 53, 125, 157))

  const run = (from, end, at) =>
    Array.from({ length: end - from + 1 }, (_, n) => [from + n, at(from + n)])
  const net = [
    [level, run(100, 139, () => 37)],
    [level, run(100, 169, () => 36)],
    [level, run(100, 169, () => 18)],
    [level, run(125, 157, () => 53)],
    [rising, run(118, 142, (c) => 163 - c)],
    [falling, run(100, 117, (c) => c - 72)],
    // Where the Hat stood the slope goes on down to the planks, which are ground on both sides.
    [falling, run(134, 169, (c) => c - 130)],
    [level, run(166, 169, () => 40)],
    [rising, run(153, 165, (c) => 205 - c)],
    // Over the Picture leads what she draws there, from its right edge at row 4 to its left at row 12.
    [level, run(100, 105, () => 12)],
  ].flatMap(([kind, cells]) => cells.map(([c, r]) => ({ c, r, kind })))
  for (const { c, r } of net)
    assert.ok(!w.plane.filled(left + c * 16 + 8, top + r * 16 + 2, top + r * 16 + 14), c + ',' + r)

  const ends = ({ c, r, kind }) =>
    kind === level
      ? [c + ',' + r, c + 1 + ',' + r]
      : kind === rising
        ? [c + ',' + (r + 1), c + 1 + ',' + r]
        : [c + ',' + r, c + 1 + ',' + (r + 1)]
  const joined = new Set(['100,37'])
  for (let before = 0; before < joined.size;) {
    before = joined.size
    if (joined.has('134,4')) joined.add('106,12')
    for (const one of net)
      if (ends(one).some((end) => joined.has(end))) for (const end of ends(one)) joined.add(end)
  }
  for (const one of net) assert.ok(joined.has(ends(one)[0]), 'cut off: ' + ends(one)[0])
  // She is a little more than two squares tall. Only Dead Air's window hangs behind the Picture itself.
  const missed = Object.entries(windows).filter(
    ([, [col, line]]) =>
      !net.some(({ c, r }) => c >= col && c < col + pane.wide && r > line && r - 2 < line + pane.tall),
  )
  assert.deepEqual(
    missed.map(([name]) => name),
    ['deadair'],
  )
})
