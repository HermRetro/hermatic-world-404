import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/unfinished/index.js'

// What the land does so that somebody who does the right thing is met half way. Rows are those of a floor.
const second = 120
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)

function begin(col, row, { kept = {}, ...more } = {}) {
  const game = open('unfinished', { ...at(col, row), kept: { ...def.fresh, ...kept }, ...more })
  game.run('', 30)
  return game
}
const evening = {
  pots: ['@lamp', '@somebody', '@table', '@chair'],
  shelf: 'street-shelf',
  fills: ['lamp<lamp', 'somebody<somebody', 'table<table', 'chair<chair'],
}

test('From the Street she goes straight on into the Hall, and with Down to the ruler', () => {
  const { h, run } = begin(157, 36)
  run('left', 2 * second, () => colOf(h.x) < 142)
  assert.equal(rowOf(h.y), 36)
  run('right', 2 * second, () => colOf(h.x) >= 152)
  run('', 20)
  run('down+drop', 1)
  run('', 40)
  assert.ok(rowOf(h.y) > 36 || h.y > at(0, 36).y + 4, 'through the boards')
  run('left', 2 * second)
  assert.ok(rowOf(h.y) > 40, 'and down: ' + rowOf(h.y))
})

test('The eraser hurries to a line she waits beside', () => {
  const time = (col) => {
    const { w, land, run } = begin(col, 54)
    run('', 70 * second, () => w.on(land, 'lid'))
    return w.time
  }
  const [near, far] = [time(130), time(114)]
  assert.ok(near < 16 && near < far / 1.6, near + ' beside it, ' + far + ' elsewhere')
})

test('Down behind the chair she slides onto it, E brings the next words, and the bottle comes over the table', () => {
  const game = begin(176, 36, { kept: evening, found: ['unfinished/maybe/met'] })
  const { w, h, land, run } = game
  const gift = game.thing('gift')
  run('left', 6)
  assert.ok(run('down', 8 * second, () => w.on(land, 'supper')))
  assert.equal(h.y, at(0, 35).y, 'on the seat')
  let shown = false
  for (let n = 0; n < 30 && !w.found.has('item:ink'); n++) {
    run('down', 60)
    run('use', 1)
    shown ||= gift.since !== null
    assert.ok(land.kept.fills.length === 4, 'nothing is taken away meanwhile')
  }
  assert.ok(shown && w.found.has('item:ink'))
  run('', 2 * second)
  assert.equal(gift.since, null, 'she has it, and it is off the table')
})

test('Pinned down the square asks for nothing, and the pin answers from its whole length', () => {
  const { w, h, land, run } = begin(129, 4.375)
  run('right', 60, () => h.x > at(129, 0).x + 28)
  run('', 20)
  assert.equal(w.target(h)?.label, 'Pull')
  run('use', 1)
  run('', 30)
  assert.ok(w.on(land, 'pin'))
  assert.equal(w.target(h)?.it.name, 'big')
})

test('She leaves room for the duck, the mouse hole and Maybe as the ink rises', () => {
  for (const [col, row, name, offset] of [
    [10, 54, 'duck-lines', -27],
    [55, 54, 'mouse-hole', -14],
    [168, 36, 'somebody', 24],
  ]) {
    const { w, h, run, thing } = begin(col, row, { found: ['item:ink'] })
    const drawing = thing(name)
    assert.equal(w.target(h)?.it.name, name)
    run('use', 1)
    run('', 40)
    assert.equal(drawing.turn, 'in')
    assert.equal(h.x - drawing.home.x, offset, name)
    assert.equal(h.y, at(col, row).y)
    assert.ok(h.ground)
  }
})

test('Walking away interrupts the step beside the drawing', () => {
  const { h, run, thing } = begin(168, 36, { found: ['item:ink'] })
  run('use', 1)
  run('left', 8)
  run('', 40)
  assert.ok(h.x < thing('somebody').home.x)
  assert.equal(thing('somebody').turn, 'in')
})
