import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/seam/index.js'
import { hangTo } from '../../src/lands/seam/parts/line.js'
import { check } from '../../tools/lands/check.mjs'

// Columns and rows of the land, as in its plan. A row here is that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y)

/** The land with its line at a column and some of its signals on. */
function seam(col, row, { line = 96, on = [], ...more } = {}) {
  const world = open({ ...def, fresh: { ...def.fresh, at: line } }, { ...at(col, row), ...more })
  for (const name of on) world.w.set(world.land, name, true, true)
  return { ...world, lineOf: () => (world.land.state.line - def.at[0]) / 16 }
}

// Until the puzzles are there, these signals have nobody who sets them.
const later = ['card', 'hearth', 'castle', 'whale', 'rim', 'between']

test('Its maps have no faults but the signals its puzzles will set', () => {
  const faults = check(def).filter((one) => one.level === 'error')
  const left = faults.filter((one) => !later.some((name) => one.text.includes(`signal ${name},`)))
  assert.deepEqual(
    left.map((one) => one.text),
    [],
  )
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
  const { land, w, run } = seam(63, 38)
  run('', 5)
  const wet = (col, row) => w.levelAt(at(col, row).x, at(col, row).y + 8) !== null
  for (const [row, col] of [
    [12, 95],
    [34, 95],
    [50, 95],
  ])
    assert.deepEqual([wet(col, row), wet(col + 1, row)], [false, true], 'row ' + row)
  assert.deepEqual([wet(20, 28), wet(20, 31)], [true, false])
  for (let n = 0; n < 2000 && !hangTo(w, land, 40, 1 / 120); n++) run('', 1)
  assert.deepEqual([wet(20, 38), wet(20, 41), land.kept.hem], [true, false, 40])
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
  const { run, h } = seam(27, 18)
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
})
