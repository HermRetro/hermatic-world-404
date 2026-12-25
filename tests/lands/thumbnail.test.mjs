import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import { hill } from './thumbnail-hill.mjs'
import { check } from '../../tools/lands/check.mjs'
import { explore } from '../../tools/lands/explore.mjs'
import { load } from '../../tools/lands/read.mjs'
import { faults } from '../../tools/lands/whole.mjs'
import { shiftLines } from '../../src/lands/thumbnail/parts/focus.js'
import { rockDot } from '../../src/lands/thumbnail/look/pictures.js'
import { footOf, lineOf, ranges } from '../../src/lands/thumbnail/look/scene.js'
import { backOf, coarse, coarse1, fine } from '../../src/lands/thumbnail/rooms/index.js'

const thumbnail = await load('thumbnail')
const [left, top] = thumbnail.def.at
// Columns and rows of the land. A row here is that of a floor.
const at = (col, row) => ({ x: left + 16 * col + 8, y: top + 16 * row })
const from = (col, row) => Object.values(at(col, row))
const colOf = (x) => Math.floor((x - left) / 16)
const rowOf = (y) => Math.round((y - top) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y)
const all = ['handheld', 'cable', 'umbrella']

// Until the great square and the stamps can be solved, these signals have nobody who sets them.
const later = ['flue', 'stamps']

test('Its maps have no faults but the signals its puzzles will set', () => {
  const left = check(thumbnail.def)
    .filter((one) => one.level === 'error')
    .map((one) => one.text)
    .filter((text) => !later.some((name) => text.includes(`signal ${name},`)))
  assert.deepEqual(left, [])
})

test('Its openings lie where its neighbours expect them', () => {
  // Finds, people and signals come after the ground.
  const said = faults([thumbnail]).filter((line) => !/^thumbnail (has no|never sets) /.test(line))
  assert.deepEqual(said, [])
})

// ---- the measures that puzzles depend on

const solid = (map, col, row) => /[#&@%=+[\]]/.test(map[row][col])
/** Free for so many squares over a floor. */
const stands = (map, col, row, high = 3) =>
  solid(map, col, row) &&
  Array.from({ length: high }, (_, n) => row - 1 - n).every((r) => !solid(map, col, r))

test('Everything that will stand somewhere has its floor and its room, in light', () => {
  const places = {
    'the stop of the ropeway': [230, 52],
    'the bench': [224, 52],
    'the first fire': [216, 52],
    'the second fire': [146, 56],
    'lantern 1': [198, 51],
    'ring 3': [194, 51],
    'the boots': [163, 52],
    'lamp C': [133, 56],
    'the trivet': [144, 56],
    'the kiln': [149, 56],
    'ring 1': [125, 56],
    'the pier': [108, 56],
    'lantern 2': [104, 72],
    'the lamp in the cellar': [131, 74],
    'crayon 4': [137, 74],
    'the chair on the lawn': [43, 54],
    'square:thumbnail-1': [48, 54],
    'square:thumbnail-2': [171, 70],
    'lamp A': [105, 42],
    'lamp B': [119, 42],
    'the arm on the summit': [104, 22],
    'the first stamps': [147, 42],
    'the lamp of the flock': [170, 33],
    'the bench of the old days': [176, 32],
    'the lamp of the board': [188, 32],
    'the end of the board': [197, 32],
  }
  for (const [name, [col, row]] of Object.entries(places))
    assert.ok(stands(fine, col, row), `${name} at ${col},${row}`)
})

test('What opens and closes with the light has its measures', () => {
  const free = (map, cols, rows) => {
    for (let c = cols[0]; c <= cols[1]; c++)
      for (let r = rows[0]; r <= rows[1]; r++) if (solid(map, c, r)) return `${c},${r} is solid`
    return true
  }
  const shut = (map, col, rows) => {
    for (let r = rows[0]; r <= rows[1]; r++) if (!solid(map, col, r)) return `${col},${r} is open`
    return true
  }
  // Open only in light.
  for (const [cols, rows] of [
    [
      [186, 189],
      [49, 50],
    ],
    [
      [124, 129],
      [71, 72],
    ],
    [
      [162, 165],
      [67, 68],
    ],
    [
      [107, 108],
      [42, 48],
    ],
    [
      [153, 154],
      [56, 63],
    ],
  ]) {
    assert.equal(free(fine, cols, rows), true)
    const closed = [...Array(cols[1] - cols[0] + 1).keys()].some(
      (n) => shut(coarse, cols[0] + n, rows) === true,
    )
    const floor = [...Array(rows[1] - rows[0] + 1).keys()].some(
      (n) => solid(coarse, cols[0], rows[0] + n) && solid(coarse, cols[1], rows[0] + n),
    )
    assert.ok(closed || floor, `${cols} is closed in the dark`)
  }
  // Open only in the dark.
  for (const [col, rows] of [
    [172, [42, 51]],
    [128, [49, 55]],
    [156, [64, 69]],
  ]) {
    assert.equal(shut(fine, col, rows), true)
    const middle = [rows[0] + 3, rows[1] - 1]
    assert.equal(free(coarse, [col, col], middle), true)
  }
  // The two walls of the album change places when its chain is pulled.
  assert.equal(shut(coarse, 144, [34, 41]), true)
  assert.equal(free(coarse, [138, 138], [36, 39]), true)
  assert.equal(shut(coarse1, 138, [34, 41]), true)
  assert.equal(free(coarse1, [144, 145], [36, 39]), true)
  // The chimney: five wide in light, for a part of its way four in the dark.
  assert.equal(free(fine, [97, 101], [22, 68]), true)
  assert.ok([26, 27, 28, 29].some((row) => solid(coarse, 97, row)))
})

test('The pictures in the rock lie in rock, and never in what she walks on', () => {
  const map = [...Array(40).keys()].flatMap((row) => [...Array(120).keys()].map((col) => [col, row]))
  const dots = map.filter(([col, row]) => rockDot(col, row))
  assert.ok(dots.length > 150)
  const open = ([col, row]) => !solid(coarse, col * 2, row * 2) || !solid(coarse, col * 2, row * 2 - 1)
  assert.deepEqual(dots.filter(open).map(String), [])
})

test('Every wall is chosen by the block, and the hall reaches its eastern end', () => {
  assert.equal(backOf(63, 26), 'hall')
  assert.equal(backOf(64, 26), 'house')
  assert.equal(backOf(63, 35), 'hall')
  assert.equal(backOf(64, 35), 'cellar')
  assert.equal(backOf(63, 18), 'album')
})

test('What stands on the far hills has its feet on them', () => {
  for (const range of Object.values(ranges))
    for (const { what, x } of range.stands ?? [])
      for (const u of [-25, 0, 25]) assert.ok(footOf(range, x, 50) >= lineOf(range, x + u), what)
})

// ---- where she can get

const jetty = (node) => colOf(node.x) >= 190
const below = (node) => rowOf(node.y) > 78
const inside = (node) => colOf(node.x) >= 97 && colOf(node.x) <= 101
const roomsOf = (result) =>
  result.rooms
    .filter(({ been }) => been > 1)
    .map(({ room }) => String(room.at))
    .sort()
const lostOf = (result, ...fine) =>
  result.lost.filter((node) => !fine.some((ok) => ok(node))).map((node) => where(node))

for (const gear of [[], ['handheld'], ['cable'], ['umbrella'], all]) {
  const tools = gear.length === 3 ? 'every tool' : (gear[0] ?? 'no tool')

  test(`With ${tools}: from the basket only the lantern leads into the hill`, () => {
    const bare = explore(hill(), { from: from(230, 52), gear })
    const upper = bare.nodes.filter((node) => rowOf(node.y) < 44 || node.x < at(185, 0).x)
    assert.deepEqual(upper.filter((node) => !below(node)).map(where), [])
    assert.deepEqual(lostOf(bare, below), [])
    // Set down before the cliff it opens the crawl door, and the porch behind it lies in the dark.
    const lit = explore(hill({ out: ['lantern-1'], lanterns: [[191, 51]] }), {
      from: from(230, 52),
      gear,
    })
    assert.ok(
      lit.nodes.some((node) => where(node) === '146,56'),
      'Luz has a visitor',
    )
    assert.deepEqual(lostOf(lit, below), [])
    assert.ok(!lit.nodes.some((node) => rowOf(node.y) > 63 && !below(node)), 'the rope ends')
  })

  test(`With ${tools}: with lamp C off the house leads all round the hill and back to the jetty`, () => {
    const result = explore(hill({ out: ['lamp-c'] }), { from: from(133, 56), gear })
    // The nook, the smallest room and the cellar wait for light, the great square for the chimney.
    for (const room of ['1,1', '1,2', '2,1', '2,2', '2,3', '3,1', '3,2', '4,1', '4,2', '5,2'])
      assert.ok(roomsOf(result).includes(room), room)
    // The cliff is a way down only. From the jetty the lantern leads on.
    assert.deepEqual(
      lostOf(result, jetty, below, inside, (node) => colOf(node.x) < 42),
      [],
    )
    assert.ok(!result.nodes.some((node) => colOf(node.x) > 129 && rowOf(node.y) > 63 && !below(node)))
  })
}

test('From every floor she can start on she gets round the hill', () => {
  for (const [name, start] of [
    ['the lawn', [45, 54]],
    ['the summit', [104, 22]],
    ['the first chamber of the album', [130, 42]],
    ['the last chamber', [148, 42]],
    ['the terrace', [175, 32]],
  ]) {
    const result = explore(hill(), { from: from(...start) })
    assert.deepEqual(lostOf(result, jetty, below, inside), [], name)
    assert.ok(result.nodes.some((node) => where(node) === '45,54') && result.nodes.some(jetty), name)
  }
})

test('Out of the cellar there are three ways, and each wants light', () => {
  const dark = explore(hill(), { from: from(150, 70) })
  assert.ok(!dark.nodes.some((node) => colOf(node.x) < 128 || rowOf(node.y) < 64))
  // The lamp with its chain stands on this side of the door.
  assert.ok(dark.nodes.some((node) => where(node) === '131,74'))
  const lamp = explore(hill({ lamps: [[131, 74, 114]] }), { from: from(150, 70) })
  assert.ok(
    lamp.nodes.some((node) => where(node) === '115,74'),
    'the crawl door',
  )
  const roped = explore(hill({ lanterns: [[153, 69]] }), { from: from(150, 70) })
  assert.ok(
    roped.nodes.some((node) => where(node) === '146,56'),
    'the rope',
  )
  // Whoever is in the nook has a lamp with a chain over the small door.
  const shut = explore(hill(), { from: from(171, 70) })
  assert.ok(shut.nodes.some((node) => where(node) === '168,70'))
  assert.ok(!shut.nodes.some((node) => colOf(node.x) < 160))
  const nook = explore(hill({ lamps: [[168, 70, 100]] }), { from: from(171, 70) })
  assert.ok(nook.nodes.some((node) => where(node) === '150,70'))
})

test('Lamp A without its coat and a lantern on the pier open the shaft to the gallery', () => {
  const lights = { lamps: [[105, 42, 149]], lanterns: [[110, 56]] }
  const up = explore(hill(lights), { from: from(108, 56) })
  assert.ok(up.nodes.some((node) => where(node) === '105,42'))
  const covered = explore(hill({ lanterns: [[110, 56]] }), { from: from(108, 56) })
  assert.ok(
    covered.nodes.some((node) => rowOf(node.y) === 74),
    'she can always jump down',
  )
})

// ---- with real keys, while the light comes and goes

/** She stands there and the lamps have been lit. */
function stand(col, row, more) {
  const world = open('thumbnail', { ...at(col, row), ...more })
  world.run('', 60)
  return world
}

test('She takes the lantern to the cliff, crawls in and walks through the paper wall in the dark', () => {
  const { w, h, run } = stand(198, 51)
  run('use')
  run('', 60)
  assert.equal(w.carried?.name.split('/').at(-1), 'lantern-1')
  run('left', 400, () => colOf(h.x) <= 191)
  run('', 10)
  run('use')
  run('', 90)
  assert.ok(!w.carried)
  run('down+left', 400, () => colOf(h.x) < 184)
  run('', 30)
  assert.ok(
    run('left', 900, () => colOf(h.x) < 150),
    where(h),
  )
})

test('If the lantern is elsewhere a stick from the fire opens the cliff', () => {
  const { h, run, thing } = stand(215, 52)
  Object.assign(thing('lantern-1'), at(130, 74))
  run('right', 60, () => thing('fire-1').lit && colOf(h.x) >= 216)
  run('', 20)
  run('use')
  run('left', 400, () => colOf(h.x) <= 191)
  assert.ok(
    run('down+left', 400, () => colOf(h.x) < 184),
    where(h),
  )
})

test('Without the lantern the cliff is a cliff', () => {
  const { h, run } = stand(193, 51)
  run('left', 100)
  run('down+left', 200)
  assert.ok(colOf(h.x) >= 190, where(h))
})

test('Lamp C is the switch of the front door, and stays as it was left', () => {
  const { h, run, thing, land } = stand(133, 56)
  run('left', 200)
  assert.equal(colOf(h.x), 129)
  run('right', 200, () => colOf(h.x) >= 133)
  run('', 20)
  run('use')
  run('', 60)
  assert.ok(!thing('lamp-c').lit)
  assert.ok(!land.kept.lamps.includes('c'))
  assert.ok(
    run('left', 400, () => rowOf(h.y) > 70),
    'through the wall and down into the hall',
  )
})

test('A wall does not come back while she stands in its place', () => {
  const { w, h, run, thing } = stand(133, 56)
  run('use')
  run('', 60)
  run('left', 200, () => colOf(h.x) <= 128)
  run('', 30)
  assert.equal(where(h), '128,56')
  const lamp = thing('lamp-c')
  lamp.lit = true
  run('', 240)
  assert.equal(where(h), '128,56')
  const open = (row) => w.plane.pageAt(at(128, 0).x, at(0, row).y + 8) !== 'now'
  assert.ok(open(54))
  run('right', 60)
  run('', 60)
  assert.ok(!open(54), 'it stands again behind her')
  run('left', 200)
  assert.equal(colOf(h.x), 129)
})

test('In the dark the glass is a stair, in light she slides', () => {
  const dark = stand(56, 54)
  for (let n = 0; n < 40 && rowOf(dark.h.y) > 32; n++) {
    dark.run('right+jump', 30)
    dark.run('right', 12)
  }
  assert.ok(rowOf(dark.h.y) <= 33, where(dark.h))
  assert.ok(dark.land.state.stair.lit.size > 8, 'the steps rang')

  const lit = stand(56, 54)
  const { w, h, run, thing } = lit
  const lantern = thing('lantern-1')
  Object.assign(lantern, { x: h.x + 10, y: h.y })
  run('use')
  run('', 60)
  assert.ok(w.carried === lantern)
  for (let n = 0; n < 14; n++) {
    run('right+jump', 30)
    run('right', 12)
  }
  run('', 300)
  assert.ok(rowOf(h.y) >= 53, where(h))
})

test('The large frame shows its picture and leaves the path and the album below as they were', () => {
  const { h, run, thing, land } = stand(122, 28)
  const frame = Object.values(land.things).find((it) => it.w === 160 && it.kind.light)
  assert.ok(frame && thing('lamp-b').lit)
  const sharp = (col, row) => land.state.sharp[(row >> 1) * 120 + (col >> 1)] === 1
  for (const col of [128, 137]) for (const row of [21, 28]) assert.ok(sharp(col, row), col + ',' + row)
  for (let row = 33; row < 42; row++) assert.ok(!sharp(137, row) && !sharp(144, row))
  assert.ok(
    run('right', 400, () => colOf(h.x) >= 142),
    where(h),
  )
})

test('The chain of the album moves its walls, and nobody is shut in', () => {
  const first = stand(130, 42)
  assert.equal(shiftLines(first.land, first.w, true), true)
  first.run('right', 200)
  assert.ok(colOf(first.h.x) < 137, where(first.h))

  // She stands on the footing, in the place of the first wall, and it cannot come.
  const { w, h, land, run } = stand(130, 42)
  run('right+jump', 24)
  run('right', 200, () => colOf(h.x) >= 137)
  run('', 60)
  assert.equal(where(h), '137,40')
  assert.equal(shiftLines(land, w, true), false)
  run('', 60)
  assert.equal(where(h), '137,40')
  // The second one has gone, and its footing has moved on.
  run('right', 60)
  run('right+jump', 40)
  assert.ok(
    run('right', 300, () => colOf(h.x) >= 147),
    where(h),
  )
  run('', 60, () => shiftLines(land, w, false))
  assert.equal(land.state.shift, 0)
})

test('Whoever falls past the hill is wound back to where she stood', () => {
  const { h, events, run } = stand(236, 48)
  run('right', 60)
  assert.ok(run('', 600, () => events.includes('rewind')))
  run('', 240)
  assert.equal(where(h), '236,48')
})

test('Down the chimney she lands on the great square, and gets off it to both sides', () => {
  const { h, run } = stand(103, 22)
  run('left', 40, () => colOf(h.x) <= 100)
  run('', 400)
  assert.equal(rowOf(h.y), 68)
  const right = stand(102, 70)
  right.run('right', 200)
  assert.ok(colOf(right.h.x) > 106)
  run('left', 60)
  run('', 60)
  assert.ok(rowOf(h.y) >= 70, where(h))
})

test('The lamps that burn are written down', () => {
  const { land, run, thing } = stand(183, 52)
  assert.ok(!thing('porch-lamp').lit)
  run('use')
  run('', 10)
  assert.ok(thing('porch-lamp').lit && land.kept.lamps.includes('p'))
  // Not twice at once.
  run('use')
  assert.ok(thing('porch-lamp').lit)
})
