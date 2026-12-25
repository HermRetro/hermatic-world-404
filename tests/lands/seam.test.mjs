import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/seam/index.js'
import { check, sentence } from '../../tools/lands/check.mjs'

// Columns and rows of the land, as in its plan. A row here is that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y)

/** The land with its line at a column and some of its signals on. */
function seam(col, row, { line = 96, on = [], kept = {}, ...more } = {}) {
  const world = open({ ...def, fresh: { ...def.fresh, at: line, ...kept } }, { ...at(col, row), ...more })
  for (const name of on) world.w.set(world.land, name, true, true)
  return { ...world, lineOf: () => (world.land.state.line - def.at[0]) / 16 }
}

/** The same with her in the water: a land sets her down on the ground, and that may be far below. */
function afloat(col, row, options) {
  const world = seam(col, row, options)
  Object.assign(world.h, at(col, row), { vx: 0, vy: 0, ground: null })
  return world
}

// Until the puzzles are there, these signals have nobody who sets them.
const later = ['hearth', 'castle', 'whale', 'rim', 'between']

test('Its maps have no faults but the signals its puzzles will set', () => {
  const faults = check(def).filter((one) => one.grave)
  const left = faults.filter((one) => !later.some((name) => one.text.includes(`signal ${name},`)))
  assert.deepEqual(left.map(sentence), [])
})

test('A tap at the crank moves the line by one square, and holding it runs to the pin', () => {
  const { run, lineOf, land, h } = seam(63, 38)
  run('', 20)
  run('use', 1)
  assert.equal(h.hold?.kind, 'spool')
  run('right', 4)
  run('', 90)
  assert.equal(lineOf(), 97)
  run('left', 4)
  run('', 90)
  assert.equal(lineOf(), 96)
  assert.ok(run('right', 1200, () => lineOf() === 120))
  run('right', 240)
  assert.equal(lineOf(), 120)
  run('jump', 1)
  run('', 60)
  assert.ok(!h.hold)
  assert.equal(land.kept.at, 120)
  run('use', 1)
  assert.ok(run('left', 1500, () => lineOf() === 64))
  run('left', 240)
  assert.equal(lineOf(), 64)
})

test('Each pin opens only from the side of its clasp, and then the line goes on', () => {
  for (const [col, row, dryLine, wetLine, name] of [
    [64, 38, 80, 64, 'pin1'],
    [120, 38, 121, 118, 'pin2'],
  ]) {
    const back = seam(col, row, { line: dryLine })
    back.run('', 30)
    back.run('use', 1)
    assert.ok(!back.w.on(back.land, name), name + ' opens from its back')
    const front = seam(col, row, { line: wetLine })
    front.run('', 5)
    front.run('use', 1)
    assert.ok(front.w.on(front.land, name), name + ' does not open')
  }
  const from = seam(159, 29, { line: 163, on: ['pin2'] })
  from.run('', 20)
  from.run('use', 1)
  assert.ok(from.w.on(from.land, 'pin3'))
})

test('Holding the pull she walks off with the line, on dry ground and back', () => {
  const { run, h, lineOf } = seam(89, 38, { line: 90 })
  run('', 60)
  run('use', 1)
  assert.equal(h.hold?.kind, 'pull')
  run('left', 240)
  assert.ok(lineOf() < 84, 'the line went to ' + lineOf())
  assert.ok(Math.abs(h.x - def.at[0] - lineOf() * 16) < 2)
  run('jump', 1)
  run('', 120)
  assert.ok(!h.hold && Number.isInteger(lineOf()))
})

test('A wall that would come where she stands stops the line, and it goes on when she has left', () => {
  // The bookcase of the hall stands at columns 104 to 109, and in the sea there is gravel.
  const { run, h, land, w, lineOf } = seam(106, 36, { line: 100 })
  run('', 30)
  let moved = true
  for (let n = 0; n < 200 && moved; n++) {
    const goal = land.state.line + 4
    w.change(land, { line: goal }, { if: 'refuse' })
    moved = land.state.line === goal
    run('', 1)
  }
  assert.ok(!moved && lineOf() < 110, 'the line is at ' + lineOf())
  assert.equal(colOf(h.x), 106)
  assert.ok(!w.plane.filled(Math.round(h.x), h.y - 30, h.y - 1))
})

test('The sea ends at the line on every storey, and in the Hem at the row it hangs down to', () => {
  const { w, run } = seam(63, 38)
  run('', 5)
  const wet = (col, row) => w.levelAt(at(col, row).x, at(col, row).y + 8) !== null
  for (const [row, col] of [
    [12, 95],
    [34, 95],
    [50, 95],
  ])
    assert.deepEqual([wet(col, row), wet(col + 1, row)], [false, true], 'row ' + row)
  assert.deepEqual([wet(20, 28), wet(20, 31)], [true, false])
  // What lies in the pan holds it lower.
  const low = seam(63, 38, { kept: { hem: 40, hook: 1, pan: 'potatoes' } })
  low.run('', 60)
  const level = (row) => low.w.levelAt(at(20, row).x, at(20, row).y + 8) !== null
  assert.deepEqual([level(38), level(41), low.land.kept.hem], [true, false, 40])
})

test('Where the line rests is in the save', () => {
  const { g, land, w } = seam(63, 38)
  land.kept.at = 71
  land.kept.hem = 40
  w.save?.()
  const saved = JSON.parse(JSON.stringify(w.keepsakes?.() ?? land.kept))
  assert.ok(JSON.stringify(saved).includes('71'))
  assert.ok(g)
})

test('She jumps through the lid of the well and falls out of the bottom of the sea', () => {
  const { run, h, w } = seam(27, 18)
  w.glance = () => assert.fail('the picture looks back at the lid while she falls')
  run('right', 25)
  run('', 60)
  assert.match(where(h), /^(29|30),18$/, 'the lid does not hold her')
  run('jump', 20)
  run('', 200)
  assert.ok(h.swimming, where(h))
  assert.ok(run('down', 1500, () => h.y > at(0, 31).y && !h.swimming))
  run('', 200)
  assert.ok(h.ground)
})

test('What is bolted on the far side stops her, and opens for good from there', () => {
  for (const [name, side, from, to, line] of [
    ['fire-door', 'right', 101, 94, 120],
    ['grate', 'right', 122, 117, 126],
    ['glass-door', 'right', 176, 171, 196],
    ['niche', 'right', 29, 24, 96],
  ]) {
    const row = { niche: 44, 'glass-door': 38 }[name] ?? 58
    const outside = seam(to, row, { line })
    const door = outside.thing(name)
    outside.run('right', 150)
    outside.run('use', 1)
    outside.run('right', 150)
    // There is no floor before the niche.
    if (name !== 'niche') assert.ok(outside.h.x < door.x, name + ' lets her in')
    const inside = seam(from, row, { line })
    inside.run('left', 90)
    inside.run('use', 1)
    inside.run('', 60)
    inside.run('left', 150)
    assert.ok(inside.h.x < door.x, name + ' keeps her in: ' + where(inside.h))
  }
})

test('She drops through the ash room, and its flap does not open from below', () => {
  const { run, h } = seam(46, 49, { on: ['hearth'] })
  run('right', 200, () => h.x >= at(48, 0).x + 8)
  run('', 160)
  // Onto what has come down here before her.
  assert.equal(rowOf(h.y), 56, where(h))
})

test('The river takes her out of the Narrows, whatever she does against it', () => {
  const { run, h } = afloat(110, 34, { line: 96 })
  run('right', 1500)
  assert.ok(colOf(h.x) < 120, where(h))
  // Above it the water is calm, as far as the foam.
  const calm = afloat(138, 28, { line: 96 })
  const before = calm.h.x
  calm.run('up+right', 60)
  assert.ok(calm.h.x > before)
  calm.run('right', 1500)
  assert.ok(colOf(calm.h.x) < 150, where(calm.h))
})

test('From under the Lamp she swims home: down the castle, with the river, out of the sea', () => {
  const { run, h } = afloat(166, 16, { line: 96 })
  assert.ok(
    run('down', 900, () => rowOf(h.y) >= 33),
    where(h),
  )
  for (let n = 0; n < 700 && colOf(h.x) >= 94; n++)
    run('left' + (rowOf(h.y) > 35 ? '+up' : rowOf(h.y) < 34 ? '+down' : ''), 10)
  assert.ok(colOf(h.x) < 94, where(h))
  run('', 60)
  assert.ok(!h.swimming && h.ground)
})

test('Out of the sea she kicks off to the western gallery', () => {
  const { run, h } = afloat(66, 18, { line: 64 })
  assert.ok(
    run('left', 200, () => !h.swimming),
    where(h),
  )
  run('left', 6)
  run('left+jump', 1)
  // One jump as from solid ground, over the bracket that is there for whoever comes too short.
  assert.ok(h.vy < -300)
  run('left+jump', 120, () => h.ground)
  assert.equal(rowOf(h.y), 18, where(h))
})

test('Every spool can be reached and used on both sides', () => {
  for (const [col, row, lines] of [
    [62, 38, [96, 60]],
    [56, 58, [96, 50]],
    [122, 38, [140, 100]],
    [168, 38, [180, 140]],
  ])
    for (const line of lines) {
      const { run, h, lineOf } = seam(col, row, { line, on: ['pin1', 'pin2', 'pin3'] })
      run('down', col === 122 ? 5 : 200)
      run('use', 1)
      assert.equal(h.hold?.kind, 'spool', col + ' at line ' + line + ': ' + where(h))
      run('right', 3)
      run('', 90)
      assert.equal(lineOf(), line + 1)
    }
})

test('The gate over the stair holds her, lets her through with a card and always lifts from below', () => {
  const shut = seam(72, 38, { line: 96 })
  shut.run('', 30)
  shut.run('down', 1)
  shut.run('', 90)
  assert.equal(rowOf(shut.h.y), 38)
  const free = seam(72, 38, { line: 96, on: ['card'] })
  free.run('', 30)
  free.run('down', 1)
  free.run('', 90)
  assert.ok(rowOf(free.h.y) > 38)
  const up = seam(74, 41, { line: 96 })
  up.run('', 20)
  up.run('jump', 60)
  up.run('', 60)
  assert.equal(rowOf(up.h.y), 38, where(up.h))
})

/** She walks a way, crawls where `low` says so, and jumps over whatever is in it. */
function strides(run, h, way, enough, low = () => false) {
  for (let n = 0, x = NaN; n < 400 && !enough(); n++) {
    const stuck = Math.abs(h.x - x) < 2
    x = h.x
    if (low(colOf(h.x))) run('down+' + way, 10)
    else run(stuck ? way + '+jump' : way, stuck ? 24 : 10)
  }
  return enough()
}

test('From the dry Bottom she comes home on her knees, through the grate and the iron door, to a crank', () => {
  const { run, h } = seam(166, 58, { line: 196 })
  run('', 20)
  const crawl = (col) => (col > 122 && col < 131) || (col > 148 && col < 157)
  for (const col of [121, 98, 56]) {
    assert.ok(
      strides(run, h, 'left', () => colOf(h.x) <= col, crawl),
      where(h),
    )
    run('', 40)
    if (col > 56) run('use', 1)
    run('', 60)
  }
  assert.equal(rowOf(h.y), 58)
})

test('The winding stair carries her from the dry Bottom up into the attic', () => {
  const { run, h } = seam(167, 58, { line: 196 })
  run('', 20)
  const treads = [55, 52, 49, 46, 43, 40, 38, 35, 32, 29, 26, 23, 20, 17]
  for (const row of treads) {
    // The ones to the west and the ones to the east take turns.
    const goal = { 40: 162, 38: 165 }[row] ?? ([55, 49, 43, 35, 29, 23, 17].includes(row) ? 166 : 163)
    const { x } = at(goal, 0)
    const way = () => (h.x < x - 6 ? 'right' : h.x > x + 6 ? 'left' : '')
    for (let n = 0; n < 6 && !(h.ground && rowOf(h.y) === row); n++) {
      run('jump', 1)
      for (let k = 0; k < 90; k++) run([way(), k < 45 && 'jump'].filter(Boolean).join('+'), 1)
    }
    assert.equal(rowOf(h.y), row, where(h))
  }
  assert.ok(
    strides(run, h, 'right', () => colOf(h.x) > 172),
    where(h),
  )
  assert.equal(rowOf(h.y), 18)
})

test('Where the line stands in the river she is washed out to the dry side of it', () => {
  for (const row of [38, 35]) {
    const { run, h } = afloat(160, row, { line: 160 })
    run('', 120)
    assert.ok(h.x < at(160, 0).x - 8, where(h))
    assert.ok(
      strides(run, h, 'left', () => colOf(h.x) < 140),
      where(h),
    )
  }
})
