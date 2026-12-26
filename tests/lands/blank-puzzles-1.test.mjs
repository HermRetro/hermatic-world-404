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
  // She comes to within four pixels of the tip, and the brim falls as far as it goes out.
  about(row(), 38, 0.35)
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

test('From the west, with Up let go half way and pressed again, the Hat still leads up', () => {
  const other = stand(175, 40)
  assert.ok(other.to('left', 158))
  assert.ok(other.to('right+up', 169))
  about(other.row(), 38.5, 1)
  const third = stand(175, 40)
  assert.ok(third.to('left+up', 162))
  const { line } = third
  third.run('', 60)
  assert.ok(third.to('left', 160))
  about(third.row(), 30, 0.6)
  assert.ok(third.to('left+up', 150))
  about(third.row(), 20, 0.6)
  assert.ok(line.has(155, 25, falling))
})

for (const [name, col, row] of [
  ['hat', 167.5, 40],
  ['chair', 147, 37],
])
  test('Wherever the ' + name + ' is left she finds it again, and it shuts nobody in', () => {
    for (const [c, r] of [
      [180, 40],
      [195, 40],
      [144, 57],
      [110, 57],
      [118, 45.9],
      [95, 37],
      [80, 50],
      [52, 57],
      [38, 56],
      [34, 51],
      [22, 36],
      [6, 40],
      [180, 57],
    ]) {
      const { h, w, run, thing, put, again, land } = stand(col, row)
      const it = thing(name)
      if (name === 'chair') Object.assign(h, { x: it.x - 14, y: it.y })
      run('', 5)
      run('use')
      assert.ok(w.carried === it, name + ' lifted')
      run('', 20)
      put(c, r)
      const where = name + ' at column ' + c
      if (w.carried === it) {
        run('down', 30)
        run('down+use')
      }
      run('', 500)
      assert.ok(w.carried !== it, where)
      assert.ok(
        it.x > land.left && it.x < land.right && it.y < land.bottom,
        where + ' stays in the land',
      )
      const x = h.x
      run('right', 60)
      run('right+jump', 60)
      run('left', 130)
      run('left+jump', 60)
      assert.ok(Math.abs(h.x - x) > 8 || h.x !== x, where + ' leaves her free')
      again()
      run('', 60)
      assert.ok(!thing(name).broken && thing(name).y < land.bottom, where + ' after a load')
    }
  })

test('With reduced motion the Cat, the shadow and the wardrobe do the same without moving', () => {
  const { g, w, h, run, to, land, thing, line, put } = stand(175, 40)
  g.world.reduced = true
  assert.ok(to('left', 169))
  run('', 600)
  assert.ok(w.on(land, 'cat-up') && line.has(148, 18, falling))
  for (let c = 100; c < 170; c++) line.draw(c, 37, level)
  put(95, 37)
  run('use')
  put(61, 37)
  run('down', 160)
  const teeth = thing('teeth')
  assert.ok(teeth.walk && h.x > teeth.walk.x)
  const { x } = teeth.walk
  run('', 60)
  assert.equal(teeth.walk.x, x)
  run('', 700)
  assert.ok(!teeth.walk)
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

// ---- the Wardrobe

const inside = (x) => x > left + 32 * 16 && x < left + 36 * 16

test('Today the wardrobe does not open, and its keyhole shows what is in it', () => {
  const { h, w, land, run, to, thing, put, row } = stand(40, 56)
  const door = thing('side-door')
  run('left', 180)
  assert.ok(h.x > left + 36.9 * 16, 'its side is shut')
  assert.equal(door.kind.prompt(door, w), 'Open')
  run('use')
  run('', 60)
  assert.ok(door.shut && door.held)
  assert.ok(w.time - land.state.wardrobe.pushed < 1, 'and in there something swings')
  assert.equal(door.kind.prompt(door, w), 'Look')
  run('use')
  run('', 60)
  assert.ok(door.shut && w.time - door.looked < 1)
  run('down', 40)
  run('down+use')
  run('', 10)
  assert.equal(door.knocks.length, 1, 'on her knees she knocks, as at every door')
  to('right', 40)
  assert.ok(door.looked < 0 && !w.found.has('page:crayon-8'))
  // Over its top there is no way in either.
  put(34, 51)
  assert.equal(row(), 51)
})

test('On the old page its door stands open. Inside are a page and a mark, and from there it opens', () => {
  const world = stand(42, 56, { gear: ['handheld'] })
  const { h, w, run, thing, to, put } = world
  run('use', 40)
  assert.ok(h.old)
  run('use+left', 1500, () => h.x < left + 34.6 * 16)
  run('', 60)
  assert.ok(inside(h.x) && !h.old)
  assert.equal(thing('wardrobe').open, 1)
  run('use')
  assert.ok(w.found.has('page:crayon-8'))
  run('', 60)
  run('use')
  run('', 200)
  assert.ok(to('left', 32.5))
  run('', 200)
  assert.ok(w.kept(thing('last-mark')), 'one more stroke, as high as she is')
  // Saved in here and loaded, she is still in here and the way out is the same.
  world.again()
  run('', 10)
  assert.ok(inside(h.x) && thing('side-door').shut)
  run('right', 200)
  assert.ok(inside(h.x), 'it does not open by itself')
  run('use')
  run('', 30)
  assert.ok(!thing('side-door').shut && w.kept(thing('wardrobe')))
  assert.ok(to('right', 41))
  world.again()
  run('', 5)
  put(41, 56)
  assert.ok(to('left', 34), 'and now one simply walks in')
  assert.ok(to('right', 41))
})

test('Wherever on the way in she takes the handheld down, she comes out of it', () => {
  for (let goal = 37.4; goal > 34; goal -= 0.15) {
    const { h, run } = stand(42, 56, { gear: ['handheld'] })
    run('use', 40)
    run('use+left', 1500, () => h.x < left + goal * 16)
    run('', 90)
    // Either she stands before it, or inside, or the doorway lets her go.
    if (h.x < left + 36 * 16) {
      run('right', 60)
      run('use')
      run('', 60)
    }
    run('right', 200)
    assert.ok(h.x > left + 38 * 16, 'let go at column ' + goal)
  }
})
