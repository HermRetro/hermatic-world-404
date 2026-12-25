import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import { keep } from '../../src/lands/index.js'
import { falling, level, opposite } from '../../src/lands/blank/parts/line/strokes.js'

const [left, top] = [-1360, -1916]
const place = (col, row) => ({ x: left + col * 16, y: top + row * 16 })

/** She stands in a column on the floor of a row, and the land has settled. */
function stand(col, row, more) {
  const world = open('blank', { ...place(col, row), ...more })
  world.run('', 30)
  const { h, w, land, run } = world
  return {
    ...world,
    line: land.state.line,
    col: () => (h.x - left) / 16,
    row: () => (h.y - top) / 16,
    /** Holds keys until her feet are in this column, and says whether they came there. */
    to: (keys, goal, most = 2400) => run(keys, most, () => Math.abs(h.x - (left + goal * 16)) < 4),
    has: (kind, row, from, to) => {
      for (let c = from; c <= to; c++) if (!land.state.line.has(c, row, kind)) return false
      return true
    },
    put: (c, r) => {
      Object.assign(h, { ...place(c, r), vx: 0, vy: 0 })
      run('', 30)
    },
    again: () => {
      const { kept } = keep(w)
      w.restore([...w.found], structuredClone(kept))
    },
  }
}
const about = (a, b, slack) => assert.ok(Math.abs(a - b) <= slack, a + ' is not ' + b)

// ---- the Next Step, and the Hat with a Feather

test('From the planks she walks over the Hat without a pause and on where there is nothing', () => {
  const { to, row, has, run, col } = stand(175, 40)
  assert.ok(to('left', 168))
  about(row(), 38, 0.3)
  assert.ok(to('left', 160, 300))
  assert.equal(row(), 40)
  assert.ok(has(level, 40, 161, 165))
  assert.ok(to('right', 175, 600), 'and back over it ' + col())
  run('', 10)
  assert.equal(row(), 40)
})

test('With Up held at the tip of the Hat the way goes on up, as far as the Wire', () => {
  const { to, row, has } = stand(175, 40)
  assert.ok(to('left+up', 150))
  about(row(), 20, 0.6)
  assert.ok(to('left+up', 148))
  about(row(), 18, 0.6)
  for (let c = 148; c < 168; c++) assert.ok(has(falling, c - 130, c, c), 'column ' + c)
})

test('The Cat goes ahead when she comes near, and draws the slope for her', () => {
  const { run, thing, has, to, again, w, land } = stand(175, 40)
  const cat = thing('cat')
  run('', 120)
  assert.equal((cat.x - left - 8) / 16, 164)
  assert.ok(to('left', 169))
  run('', 600)
  assert.ok(has(falling, 18, 148, 148) && has(falling, 30, 160, 160))
  about(cat.y, top + 18 * 16, 0.5)
  assert.ok(w.on(land, 'cat-up'))
  again()
  run('', 5)
  about(thing('cat').y, top + 18 * 16, 0.5)
})

test('The Hat can be carried off and is a hill of the same kind wherever it is set down', () => {
  const { to, row, run, thing, w, has } = stand(175, 40)
  const hat = thing('hat')
  to('left', 168.5)
  run('use')
  assert.ok(w.carried === hat)
  assert.ok(to('left', 162))
  assert.equal(row(), 40)
  // Where it lay she has now walked on the sheet.
  assert.ok(has(level, 40, 162, 165))
  run('', 20)
  run('use')
  run('', 120)
  assert.ok(w.carried !== hat)
  assert.equal(hat.y, top + 40 * 16)
  assert.equal((hat.x - left) % 16, 0)
  const tip = (hat.x - left) / 16
  assert.ok(to('right', tip + 4))
  assert.ok(to('left', tip))
  about(row(), 38, 0.3)
  assert.ok(to('left+up', tip - 6))
  about(row(), 32, 0.6)
  assert.ok(has(falling, 32, tip - 6, tip - 6))
})

test('Set down on a slope the Hat slides to where it can stand', () => {
  const { h, w, run, thing, put } = stand(175, 40)
  const hat = thing('hat')
  h.x = left + 169 * 16
  run('use')
  put(158, 27.9)
  assert.ok(w.carried === hat)
  run('left+up', 5)
  run('down', 40)
  run('down+use')
  run('', 900)
  assert.ok(w.carried !== hat && hat.under && !hat.vx, 'it has come to rest')
})

// ---- what the Stamp keeps

test('From the seat of the Chair a level line leads over the whole Stamp, both ways', () => {
  const { h, to, run, row, has, thing } = stand(142, 37)
  assert.ok(to('right', 147.5))
  assert.equal(row(), 37, 'she walks past it')
  run('jump', 30)
  run('', 60)
  assert.ok(h.ground === thing('chair'))
  assert.equal(row(), 36)
  assert.ok(to('left', 135))
  assert.equal(row(), 36)
  assert.ok(to('right', 160))
  assert.equal(row(), 36)
  assert.ok(has(level, 36, 135, 146) && has(level, 36, 148, 159))
  assert.ok(!has(level, 36, 147, 147))
})

/** Walks the way she comes: over the Hat and the Stamp and round the fold. */
function round(world) {
  const { to, run, row } = world
  assert.ok(to('left', 155))
  run('left', 60)
  run('left+jump', 60)
  assert.ok(to('left', 95))
  assert.equal(row(), 37)
}

test('From the hole in her line back to the Chair, and then over it to the Nought', () => {
  const world = stand(175, 40)
  const { h, w, land, run, to, row, thing, put } = world
  const teeth = thing('teeth')
  round(world)
  run('use')
  assert.ok(land.state.cloak.on)
  assert.ok(to('left', 60.6))
  assert.equal(row(), 37)
  // With the light lifted at the brink the print shows, and somebody walks over the hole.
  run('down', 160)
  assert.ok(teeth.shown === 1 && teeth.walk && !teeth.climbs)
  run('', 700)
  assert.ok(!teeth.walk && teeth.shown === 0)
  for (let n = 0; n < 2; n++) {
    run('down', 100)
    run('', 700)
  }
  assert.ok(teeth.climbs, 'the third time she climbs on the Chair')
  run('left', 300)
  assert.ok(row() > 50, 'the hole is a hole')
  assert.ok(!w.kept(teeth))
  // Up the slope and round again, onto the Chair, and off it both ways.
  assert.ok(to('right', 135))
  run('right', 30)
  assert.ok(!land.state.cloak.on)
  if (row() > 36.5) {
    assert.ok(to('right', 139))
    assert.ok(to('right', 147.5))
    run('jump', 30)
    run('', 60)
  }
  assert.equal(row(), 36)
  // The Cat's slope begins there and would lead her down. With Up she goes on over it.
  assert.ok(to('right+up', 169.5))
  assert.equal(row(), 36)
  assert.ok(to('left', 100))
  assert.equal(row(), 36)
  // Where the Chair stood one step is missing: a hop.
  assert.ok(to('left', 53.3))
  run('left+jump', 20)
  assert.ok(to('left', 40, 1600))
  assert.equal(row(), 36)
  assert.ok(w.kept(teeth) && w.on(land, 'crossed'))
  assert.ok(to('left', 26))
  assert.equal(row(), 36)
  world.again()
  put(42, 36)
  assert.equal(row(), 36)
  assert.ok(w.kept(thing('teeth')))
})

// ---- the Hooks

test('In the cloak Down lifts the lantern, and left and right hold it out to a side', () => {
  const { h, run, land, to, line, put, row } = stand(95, 37)
  const { cloak } = land.state
  run('use')
  assert.ok(cloak.on && cloak.steady)
  run('', 10)
  assert.equal(h.wears, 'cloak')
  assert.ok(to('left', 88), 'and she walks as always')
  // On the line, as somebody has drawn it in front.
  for (let c = 60; c < 100; c++) line.draw(opposite(c), 37, level)
  put(75.5, 37)
  assert.equal(row(), 37)
  const { x } = h
  run('down', 90)
  assert.ok(cloak.held > 0.4 && !h.sit && !h.low)
  run('down+left', 60)
  assert.ok(cloak.way === -1 && h.dir === -1 && Math.abs(h.x - x) < 1)
  run('', 5)
  assert.equal(cloak.held, 0)
  run('down', 3)
  run('', 30)
  assert.ok(row() === 37 && h.ground, 'a tap does not let her fall')
  run('right', 900, () => h.x > left + 101 * 16)
  assert.ok(!cloak.on && !h.wears && !h.holds, 'out over the fold she hangs it up')
})

test('The cloak stays in the land and at its hook, whatever becomes of her', () => {
  const { h, run, land, put, again } = stand(95, 37)
  run('use')
  run('', 10)
  again()
  run('', 5)
  assert.ok(!land.state.cloak.on && !h.wears)
  put(95, 37)
  run('use')
  put(6, 40)
  assert.ok(land.state.cloak.on, 'as far as the Nought she keeps it')
  run('use')
  run('', 60)
  assert.ok(h.ride && !land.state.cloak.on && !h.wears)
})
