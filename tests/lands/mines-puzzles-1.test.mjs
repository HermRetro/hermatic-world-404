import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/mines/index.js'

// Columns and rows of the land, as in its plan. A row here is that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y)
const begin = (col, row, more) => {
  const all = open('mines', { ...at(col, row), ...more })
  all.run('', 10)
  const { land, w, h, run } = all
  /** The stone of this voice nearest to a column on the floor she is on, or on another. */
  all.stone = (voice, col, row) =>
    land.things
      .filter((it) => it.voice === voice && it.size !== undefined && it.voices === undefined)
      .sort((a, b) => far(a, col, row) - far(b, col, row))[0]
  const far = (it, c, r) => Math.hypot(it.x - at(c, r).x, it.y - at(c, r).y)
  all.on = (name) => w.on(land, name)
  /** Runs to a column and stands there. */
  all.go = (col, keys = '') => {
    const way = at(col, 0).x > h.x ? 'right' : 'left'
    const there = () => (way === 'right' ? h.x >= at(col, 0).x - 3 : h.x <= at(col, 0).x + 3)
    const came = run(way + keys, 1200, there)
    run('', 6)
    assert.ok(came, `on the way to ${col} she is at ${where(h)}`)
  }
  /** E, pressed and let go. */
  all.use = (keys = '') => {
    run((keys ? keys + '+' : '') + 'use', 2)
    run(keys, 1)
  }
  return all
}
const near = (a, b, by, text) => assert.ok(Math.abs(a - b) <= by, `${text}: ${a} instead of ${b}`)

// What all puzzles of the mines are made of.

test('A struck stone rings, wakes the next of its voice when the ring is there, and is spent for four seconds', () => {
  const { w, use, run, stone, go } = begin(8, 56, { found: ['on:mines/canon'] })
  const [low, middle] = [stone('low', 8, 56), stone('middle', 32, 56)]
  use()
  assert.ok(w.time - low.rang < 0.1)
  const first = low.rang
  run('', 120)
  use()
  assert.equal(low.rang, first, 'spent it only knocks')
  run('', 480)
  assert.ok(middle.rang < 0, 'another voice says nothing to it')
  assert.ok(w.time - low.rang > 4)
  go(9)
  use()
  assert.ok(low.rang > first)
})

test('Two stones of one voice never keep each other awake', () => {
  const { w, use, run, stone } = begin(78, 44)
  const [near1, far4] = [stone('low', 78, 44), stone('low', 96, 44)]
  use()
  run('', 260)
  near(far4.rang - near1.rang, 18 / 10, 0.15, 'the second answers when the ring has come to it')
  const last = far4.rang
  run('', 2400)
  assert.equal(far4.rang, last)
  assert.ok(w.time - near1.rang > 15)
})

test('A bell wakes every voice, her feet none', () => {
  const { w, run, stone, go } = begin(80, 44)
  const four = [stone('low', 78, 44), stone('middle', 85, 44), stone('high', 89, 44)]
  go(86)
  assert.deepEqual(
    four.map((it) => it.rang > 0),
    [false, false, false],
  )
  w.call('bell', at(82, 0).x, at(0, 43).y, null, 480)
  run('', 180)
  assert.deepEqual(
    four.map((it) => it.rang > 0),
    [true, true, true],
  )
})

test('A mouth says again what it heard, once, as many seconds later as it has grooves', () => {
  const { w, use, run, thing } = begin(9, 56, { found: ['on:mines/canon'] })
  const mouth = thing('second-mouth')
  use()
  assert.ok(run('', 240, () => mouth.waits.length === 1))
  const heard = w.time
  assert.ok(run('', 300, () => mouth.spoke > 0))
  near(w.time - heard, 2, 0.05, 'two grooves')
  const spoke = mouth.spoke
  run('', 1200)
  assert.equal(mouth.spoke, spoke)
})

test('Whoever runs through the stalagmites plays them, and crawling she does not', () => {
  for (const [keys, some] of [
    ['', true],
    ['+down', false],
  ]) {
    const { w, go } = begin(73, 57)
    go(86, keys)
    assert.equal(
      w.awake.some(
        (it) => it.name.startsWith('tooth') && it.touched && w.notes.some((n) => n.by === it),
      ),
      some,
    )
  }
})
