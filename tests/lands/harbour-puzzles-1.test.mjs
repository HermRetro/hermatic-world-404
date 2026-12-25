import assert from 'node:assert/strict'
import test from 'node:test'
import def from '../../src/lands/harbour/index.js'
import { words } from '../../src/lands/harbour/look/flags.js'
import { flown, read } from '../../src/lands/harbour/parts/flags/grammar.js'
import { open } from '../helpers/land.mjs'

// The first half of the harbour's puzzles, played with keys, also in the ways that do not work.
const x = (col) => def.at[0] + 16 * col + 8
const y = (row) => def.at[1] + 16 * row
const col = (h) => Math.floor((h.x - def.at[0]) / 16)
const floor = (h) => Math.round((h.y - def.at[1]) / 16)

// Where she stands to take the line of each mast.
const feet = {
  row: [67, 37],
  lee: [90, 56],
  ada: [105, 18],
  bram: [154, 22],
  hall: [171, 40],
  crown: [219, 12],
  field: [227, 34],
  dock: [235, 52],
}

/** The harbour with her on a square or at the foot of a mast. */
function harbour(at, { on = [], ...more } = {}) {
  const spot = typeof at === 'string' ? feet[at] : at
  const game = open('harbour', { x: x(spot[0]), y: y(spot[1]), ...more })
  const { w, land, h, run } = game
  for (const name of on) w.set(land, name, true, true)
  /** The same land opened again from what it remembers. */
  game.again = (where = at, tools = more.gear) =>
    harbour(where, { gear: tools, kept: structuredClone(land.kept) })
  /** A few steps with nothing held between two presses. */
  const press = (key) => {
    run(key, 3)
    run('', 4)
  }
  game.press = press
  /** Takes the line she stands at and hoists a sentence, by keys alone. */
  game.hoist = (mast, text) => {
    const line = game.thing('line-' + mast)
    assert.ok(w.target(h)?.it === line, `she reaches the line of ${mast}, not ${w.target(h)?.it.id}`)
    press('use')
    assert.ok(line.hand, 'it is in her hands')
    const said = text.toLowerCase().split(' ').filter(Boolean)
    for (let n = 0; n < 4; n++) {
      const { clip } = line.hand
      for (let turns = 0; (line.clips[clip] ?? '') !== (said[clip] ?? ''); turns++) {
        assert.ok(turns < 12, `${said[clip]} is on the board`)
        press('right')
      }
      press('down')
    }
    press('up')
    assert.ok(
      run('', 200, () => flown(land, mast)),
      'it flies',
    )
  }
  run('', 10)
  return game
}
const seconds = (n) => n * 120

test('Every pattern of flags is read or answered with a NOT, and none has two meanings', () => {
  const all = [null, ...words]
  let readable = 0
  for (const a of all)
    for (const b of all)
      for (const c of all)
        for (const d of all) {
          const order = read([a, b, c, d])
          if (order) readable++
          const said = [a, b, c, d].filter(Boolean)
          // Where the empty clips are makes no difference.
          assert.deepEqual(order, read([...said, null]))
        }
  assert.ok(readable > 300)
  assert.deepEqual(read(['not', 'she', 'up']), { thing: 'she', except: true, act: 'up', turned: false })
  assert.deepEqual(read(['she', 'not', 'up']), { thing: 'she', except: false, act: 'up', turned: true })
  assert.deepEqual(read(['not', 'not', 'she', 'up']), read(['she', 'up']))
  assert.equal(read(['she', 'kite']), null)
  assert.equal(read(['up']), null)
})

test('A line is hoisted with the keys she walks with, and letting go loses nothing', () => {
  const { w, h, land, thing, hoist, press, run } = harbour('ada')
  const line = thing('line-ada')
  assert.equal(flown(land, 'ada').clips.filter(Boolean).join(' '), 'kettle come')
  hoist('ada', 'ship not come')
  assert.ok(flown(land, 'ada').read.turned && !h.hold)
  run('', seconds(4))
  // Taken down again it is still on the clips.
  press('use')
  assert.equal(line.clips.filter(Boolean).join(' '), 'ship not come')
  press('jump')
  assert.ok(!h.hold && h.ground, 'letting go is no jump')
  // Held keys walk her away and turn nothing.
  run('left', 60)
  assert.ok(h.x < x(105) - 20)
  // Far away from the land everything is as the keepers left it.
  Object.assign(h, { x: land.left - 900 })
  run('', 200)
  assert.equal(line.clips.filter(Boolean).join(' '), 'kettle come')
  assert.ok(w.time > 0)
})
