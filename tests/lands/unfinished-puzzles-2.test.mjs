import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/unfinished/index.js'
import { potsOf } from '../../src/lands/unfinished/parts/pot.js'

// The second half of the puzzles, 8 to 13, played with keys. Columns and rows are those of the plan; a row here is
// that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y)

const street = ['street-shelf', 'street-shelf', 'street-shelf', 'street-shelf']

/** She stands somewhere; `kept` is what the land remembers, `found` what the world does. */
function begin(col, row, { kept = {}, ...more } = {}) {
  const game = open('unfinished', { ...at(col, row), kept: { ...def.fresh, ...kept }, ...more })
  const { h, w, run } = game
  run('', 30)
  return {
    ...game,
    /** Walks until she stands within a few pixels of the middle of a column. */
    to(goal, seconds = 12) {
      const x = at(goal, 0).x
      const key = x > h.x ? 'right' : 'left'
      const there = run(key, seconds * 120, () => (h.x - x) * (key === 'right' ? 1 : -1) >= -3)
      run('', 12)
      assert.ok(there, 'to column ' + goal + ', but she is at ' + where(h))
    },
    press(label) {
      if (label) assert.equal(w.target(h)?.label, label, 'at ' + where(h))
      run('use', 1)
      run('', 6)
    },
    /** A pot from her head into the ring before her, and the time it takes. */
    pour() {
      this.press('Pour')
      run('', 180)
    },
    /** Walks on until she has so many pots on her head. */
    gather(many, key = 'right') {
      for (let n = 0; n < many; n++) {
        const wish = n ? 'Stack' : 'Lift'
        assert.ok(
          run(key, 600, () => w.target(h)?.label === wish),
          wish + ', at ' + where(h),
        )
        run('use', 1)
        run('', 40)
      }
      assert.equal(w.carried?.n, many)
    },
    real: (name) => !!game.thing(name).real,
    on: (name) => w.on(game.land, name),
    /** As many as there are, on her head, loose or on a ring. */
    pots: () =>
      potsOf(game.land).filter((one) => !one.gone).length + (w.carried ? (w.carried.n ?? 1) - 1 : 0),
    /** The same game saved and loaded, she where she was. */
    again: () =>
      begin(colOf(h.x), rowOf(h.y), { ...more, kept: { ...game.land.kept }, found: [...w.found] }),
  }
}

/** Two pots into the four rings of the street and two more. */
function laid(game) {
  for (const all of [
    [168, 161],
    [174, 172],
  ]) {
    game.to(155)
    game.gather(2)
    for (const col of all) {
      game.to(col)
      game.pour()
    }
  }
}

test('8: Four pots, four drawings, she sits down, and it was one evening', () => {
  const game = begin(156, 36, { kept: { pots: street, shelf: 'street-shelf' } })
  const { h, w, run } = game
  laid(game)
  for (const name of ['lamp', 'somebody', 'table', 'chair']) assert.ok(game.real(name), name)
  assert.equal(game.pots(), 4)
  assert.ok(!game.on('supper'))
  game.to(174)
  run('down', 90)
  assert.equal(rowOf(h.y), 35, 'she sits on the chair and not before it')
  run('down', 120)
  assert.ok(game.on('supper'))
  assert.ok(run('down', 2400, () => w.found.has('item:ink')))
  assert.equal(game.thing('supper').shone, game.thing('supper').windows.length)
  // It stays: the lights, and what she was given.
  const later = game.again()
  assert.ok(later.on('supper') && later.w.found.has('item:ink'))
  assert.equal(later.thing('supper').shone, later.thing('supper').windows.length)
  assert.equal(later.pots(), 4)
})

test('8: With one thing missing nothing happens, and somebody says which', () => {
  const kept = {
    pots: ['@lamp', '@somebody', '@table', 'street-shelf'],
    shelf: 'street-shelf',
    fills: ['lamp<lamp', 'somebody<somebody', 'table<table'],
  }
  const game = begin(170, 36, { kept, found: ['unfinished/maybe/met'] })
  const { w, run } = game
  game.to(174)
  run('down', 400)
  assert.ok(!game.on('supper'))
  run('', 10)
  game.to(168)
  game.press('Talk')
  assert.match(w.line.text, /^Do sit/)
})

test('8: Whoever gets up in the middle and goes gets the bottle later', () => {
  const kept = {
    pots: ['@lamp', '@somebody', '@table', '@chair'],
    shelf: 'street-shelf',
    fills: ['lamp<lamp', 'somebody<somebody', 'table<table', 'chair<chair'],
  }
  const game = begin(172, 36, { kept, found: ['unfinished/maybe/met'] })
  const { w, run } = game
  game.to(174)
  run('down', 200)
  assert.ok(game.on('supper'))
  run('', 5)
  game.to(196)
  assert.ok(!w.found.has('item:ink'))
  // The pot comes off somebody's head, and goes back on.
  const later = game.again()
  later.to(166)
  later.press('Take')
  assert.ok(!later.thing('maybe'))
  later.pour()
  assert.ok(later.run('', 3000, () => later.w.found.has('item:ink')))
})
