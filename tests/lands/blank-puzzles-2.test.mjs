import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import { keep } from '../../src/lands/index.js'
import { views } from '../../src/lands/blank/parts/windows/views/index.js'
import { opposite, pane, windows } from '../../src/lands/blank/look/places.js'
import { wide } from '../../src/lands/blank/parts/book/leaves.js'

// Puzzles 5 to 7 of the sheet: the Picture, the three loose letters, the Round, and the eighteen windows.
const [left, top] = [-1360, -1916]
const place = (col, row) => ({ x: left + col * 16, y: top + row * 16 })
const names = Object.keys(windows)

function stand(col, row, more = {}) {
  const world = open('blank', { ...place(col, row), ...more })
  const { h, w, land, run } = world
  const { visits = [] } = more
  w.recount(Object.fromEntries(visits.map((name) => [name, 1])))
  run('', 30)
  const { state } = land
  return {
    ...world,
    state,
    col: () => (h.x - left) / 16,
    row: () => (h.y - top) / 16,
    to: (keys, goal, most = 2400) => run(keys, most, () => Math.abs(h.x - (left + goal * 16)) < 4),
    /** Strokes from the left end: `[column, row, tilt, last column]`, tilt -1 rises to the right. */
    draw(...lines) {
      for (const [from, row, tilt, last] of lines)
        for (let c = from; c <= last; c++) {
          const cell = [c, row + tilt * (c - from) - (tilt < 0 ? 1 : 0), tilt < 0 ? 2 : tilt > 0 ? 4 : 1]
          state.line.draw(...cell)
          state.threads.add(...cell)
        }
    },
    /** Saves, and begins again from what was saved. */
    again() {
      const saved = JSON.parse(JSON.stringify(keep(w)))
      return stand((h.x - left) / 16, (h.y - top) / 16, {
        ...more,
        found: saved.found,
        kept: saved.kept.blank,
        visits: Object.keys(saved.visits),
      })
    },
  }
}
/** Taps a key once. */
const tap = (world, keys, rest = 12) => {
  world.run(keys, 3)
  world.run('', rest)
}

// ---- the windows

test('A window of a land she knows opens to her once and stays open; the others stay shut', () => {
  const world = stand(73, 56, { visits: ['overflow'] })
  const { state, run, land } = world
  const pane = state.panes.get('overflow')
  assert.ok(pane.open < 1)
  run('', 420)
  assert.equal(pane.open, 1)
  assert.equal(state.panes.get('underside').open, 0)
  assert.ok(land.kept.open > 0)
  assert.equal(world.again().state.panes.get('overflow').open, 1)
})

test('Whoever knocks at closed shutters is answered as often as she knocked', () => {
  const world = stand(60.5, 36)
  world.draw([130, 36, 0, 150])
  world.h.y = place(60, 36).y
  world.run('', 10)
  world.to('right', 67)
  const { run, w, thing } = world
  const heard = []
  const call = w.call
  w.call = (name, ...more) => (heard.push(name), call(name, ...more))
  assert.ok(w.target(w.hero)?.it === thing('lit-undercroft'))
  run('use', 2)
  run('', 120)
  assert.deepEqual(
    heard.filter((name) => /knock/.test(name)),
    ['knock'],
  )
  run('', 300)
  assert.deepEqual(
    heard.filter((name) => /knock/.test(name)),
    ['knock', 'knock-back'],
  )
  run('use', 2)
  run('', 420)
  assert.equal(heard.filter((name) => name === 'knock-back').length, 3)
})

// She stands before the window of the Underside in the cloak and lifts the light.
const beforeWindow = () => {
  const world = stand(63.5, 56, { visits: names, found: names.map((name) => 'lantern:' + name) })
  world.run('', 420)
  Object.assign(world.state.cloak, { on: true, donned: world.w.time })
  return world
}
test('A light held where the small one saw it sends her there; held the wrong way she stays', () => {
  const { w, run, land } = beforeWindow()
  const way = views.underside.side > 0 ? 'right' : 'left'
  const wrong = way === 'left' ? 'right' : 'left'
  run('down', 60)
  run('down+' + wrong, 400)
  assert.ok(!w.found.has('blank/lit-underside'))
  run('down', 10)
  run('down+' + way, 60)
  run('', 200)
  assert.ok(!w.found.has('blank/lit-underside'), 'a short look is not enough')
  run('down', 60)
  run('down+' + way, 130)
  run('', 1200)
  assert.ok(w.found.has('blank/lit-underside'))
  assert.equal([...w.found].filter((name) => name.startsWith('blank/lit-')).length, 1)
  assert.equal(land.state.panes.size, 18)
})

test('To Homeward they all go home, one after another, and then it is evening in every window', () => {
  const world = stand(73, 56, {
    visits: names,
    found: names.map((name) => 'lantern:' + name),
    kept: { open: 2 ** 18 - 1 },
  })
  const { w, run, land, state, h } = world
  w.call('tune:lullaby', h.x, h.y, h)
  run('', 60)
  assert.ok(!state.home)
  w.call('tune:homeward', h.x, h.y, h)
  run('', 60)
  assert.equal(state.home.starts.size, 18)
  assert.ok(!w.on(land, 'home'))
  run('', 120 * 24)
  assert.ok(w.on(land, 'home'))
  // They are back afterwards, and none of them has been sent anywhere.
  assert.ok(![...w.found].some((name) => name.startsWith('blank/lit-')))
})

test('A sheet full of lines and four full leaves still fit into the save', () => {
  const world = stand(98, 56)
  const { state, land } = world
  for (let c = 100; c < 170; c++)
    for (let r = 1; r < 56; r++) for (const kind of [1, 2, 4]) state.line.draw(c, r, kind)
  for (let n = 0; n < 4; n++)
    for (let u = 0; u < 28; u++) for (let v = 0; v < 12; v++) state.book.set(n, u, v, (u * v) % 3 > 0)
  land.kept.open = 2 ** 18 - 1
  land.kept.leaf = 3
  const { length } = JSON.stringify(keep(world.w).kept.blank)
  assert.ok(length <= 2400, length + ' signs')
  assert.equal(world.again().state.shown[3 * 28 + 1], 0)
})

// ---- the Round

// The net of the design, and the two strokes it does not name.
const net = [
  [100, 37, 0, 139],
  [100, 36, 0, 169],
  [100, 18, 0, 169],
  [125, 53, 0, 156],
  [118, 46, -1, 142],
  [100, 28, 1, 117],
  [134, 4, 1, 169],
  [153, 53, -1, 165],
  [100, 12, 0, 105],
]
// The drawing: from the right edge on row 4 down to row 8 below the window, and at the left edge to row 12.
const stair = Array.from({ length: wide }, (_, u) => [
  u,
  u > 8 ? Math.min(6, 29 - u) : Math.min(10, 15 - u),
])
function drawn(world) {
  const { land, state } = world
  for (const [u, v] of stair) state.book.set(0, u, v, true)
  state.shown = state.book.leaf(land.kept.leaf)
}
const wear = (world) => {
  Object.assign(world.state.cloak, { on: true, steady: true, donned: world.w.time })
}

test('The flame stays tall on the line, and what she passes with it stays bright until she jumps', () => {
  const world = stand(98, 37)
  const { state, run, to, w } = world
  world.draw(net[0])
  wear(world)
  assert.ok(to('left', 77))
  assert.ok(state.cloak.steady)
  assert.deepEqual([...state.round.seen].sort(), ['burrows', 'waterworks'])
  run('left+jump', 20)
  run('', 90)
  assert.ok(!state.cloak.steady)
  assert.equal(state.round.seen.size, 0)
  assert.ok(state.round.ember)
  assert.ok(!w.on(world.land, 'round'))
  // Back to the drop of light, along the line.
  assert.ok(to('right', 77.4))
  assert.ok(state.cloak.steady)
  assert.deepEqual([...state.round.seen].sort(), ['burrows', 'waterworks'])
  assert.equal(state.round.ember, null)
})

test('Hung up in the middle, saved in the middle, or begun with a jump, a round only begins again', () => {
  const world = stand(98, 37)
  const { state, to, run, w, thing, land } = world
  world.draw(net[0])
  wear(world)
  assert.ok(to('left', 80))
  assert.equal(state.round.seen.size, 2)
  const later = world.again()
  assert.equal(later.state.round.seen.size, 0)
  assert.ok(!later.w.on(later.land, 'round'))
  assert.ok(to('right', 96.5))
  run('', 60)
  w.operate(thing('cloak'))
  run('', 10)
  assert.equal(state.round.seen.size, 0)
  w.operate(thing('cloak'))
  run('jump', 20)
  run('', 120)
  // At the Hooks the flame comes back by itself.
  assert.ok(state.cloak.steady)
  // Without the cloak nobody makes a round.
  w.operate(thing('cloak'))
  to('left', 80)
  assert.equal(state.round.seen.size, 0)
  assert.ok(!w.on(land, 'round'))
})

test('One walk without a gap passes all eighteen windows and ends at the sill, and somebody comes', () => {
  const world = stand(98, 37)
  const { state, run, to, col, row, w, land, h } = world
  world.draw(...net)
  drawn(world)
  wear(world)
  const go = (keys, goal) => {
    assert.ok(to(keys, goal), keys + ' to ' + goal + ', but she is at ' + [col(), row()])
    assert.ok(state.cloak.steady, 'left the line at ' + [col(), row()] + ' on the way to ' + goal)
  }
  const passed = (...list) => {
    for (const name of list) assert.ok(state.round.seen.has(name), name + ', at ' + [col(), row()])
  }
  // Up the slope to the fold and down again.
  go('left', 90)
  go('right+up', 98.8)
  passed('marsh', 'burrows')
  go('left', 93.5)
  go('left+up', 90)
  // Along the middle, and halfway up to where the Kite hangs.
  go('left', 74)
  go('left+up', 60)
  passed('waterworks', 'harbour')
  go('right', 71)
  go('right+up', 74)
  go('left', 33)
  passed('undercroft', 'mines', 'clockwork', 'edge')
  // The slope of the Hat, over the drawing to the fold, and back to the long level.
  go('right+up', 65)
  go('right', 97)
  passed('deadair', 'thumbnail')
  go('left', 56)
  go('left+up', 50)
  go('left', 34)
  passed('unfinished', 'sleeper')
  go('right', 95)
  passed('canopy', 'samehill')
  // Down holds the lower way, and there she slides to the planks.
  go('left', 54)
  go('left+down', 29.6)
  go('left', 28)
  // From the planks down to the low windows.
  assert.equal(row(), 40)
  go('right+down', 36)
  go('right', 72)
  passed('seam', 'underside', 'overflow')
  go('left', 43.6)
  passed('still')
  assert.equal(state.round.seen.size, 18)
  assert.ok(!w.on(land, 'round'))
  go('right', 49)
  go('left+up', 31)
  assert.ok(to('left', 28))
  assert.ok(w.on(land, 'round') && w.found.has('blank/round'))
  // She sits down on the sill, and the other light comes and stops eight squares away.
  Object.assign(h, place(25, 36), { vx: 0, vy: 0 })
  run('down', 300)
  assert.ok(h.sit > 0)
  let nearest = Infinity
  let sky = 0
  for (let n = 0; n < 40 && !w.on(land, 'came'); n++) {
    run('down', 60)
    if (state.little.visit) sky = Math.max(sky, state.scraps.whole)
    if (state.little.there) nearest = Math.min(nearest, state.little.px - h.x)
  }
  assert.ok(w.on(land, 'came'))
  assert.equal(sky, 0, 'the squares of the sky wait until the visitor has gone')
  assert.ok(nearest > 5 * 16, 'came as near as ' + nearest)
  run('down', 2400)
  assert.ok(!state.little.visit)
  // Later it walks behind her, never nearer than five squares.
  const later = world.again()
  assert.ok(later.w.on(later.land, 'came'))
  Object.assign(later.h, place(98, 37))
  later.run('', 20)
  wear(later)
  later.to('left', 80)
  later.run('', 60)
  const { little } = later.state
  assert.ok(little.there)
  assert.ok(
    Math.abs(Math.abs(little.px - later.h.x) - 128) < 12,
    'behind her by ' + (little.px - later.h.x),
  )
  later.to('right', 84)
  assert.ok(!little.there || little.px - later.h.x > 100)
})

test('Every window has a place on the back where it can be passed', () => {
  for (const name of names) {
    const [col, r] = windows[name]
    assert.ok(opposite(col + pane.wide - 1) >= 30 && r < 56)
  }
})

// ---- the Picture

test('What she draws in the book stands on the sheet, and she can walk on it on both sides', () => {
  const world = stand(116.5, 56)
  const { state, run, h, land, w } = world
  run('', 40)
  run('use', 2)
  run('', 60)
  assert.ok(state.desk.open)
  assert.ok(h.ride)
  // The pen begins at the third square of the right edge, where the line of the Hat arrives.
  assert.deepEqual([state.desk.u, state.desk.v], [27, 2])
  // E held draws a stroke.
  run('use+left', 100)
  run('', 10)
  const { u } = state.desk
  assert.ok(u < 24)
  for (let n = u; n < 28; n++) assert.ok(state.book.has(0, n, 2), 'square ' + n)
  tap(world, 'jump', 1)
  assert.ok(!state.desk.open && !h.ride)
  assert.equal(state.shown[2 * 28 + 27], 0)
  run('', 700)
  assert.equal(state.shown[2 * 28 + 27], 1)
  assert.ok(land.kept.leaves.length > 10)
  assert.equal(world.again().state.shown[2 * 28 + 27], 1)
  assert.ok(!w.on(land, 'chair'))
})

test('A finger on the leaf draws: the first square decides, and a quick stroke has no gaps', () => {
  const world = stand(116.5, 56)
  const { state, run } = world
  run('', 40)
  run('use', 2)
  run('', 60)
  const { desk, book } = state
  desk.lies = { x: 0, y: 0, cell: 10, from: 0, seen: 28 }
  const touch = (...all) => {
    desk.touches.push(...all.map(([u, v], n) => ({ u, v, begins: !n })), { lifts: true })
    run('', 4)
  }
  touch([10, 4], [15, 4])
  for (let u = 10; u <= 15; u++) assert.ok(book.has(0, u, 4), 'square ' + u)
  // Begun on a filled square it clears.
  touch([12, 4], [13, 4])
  assert.deepEqual([book.has(0, 11, 4), book.has(0, 12, 4), book.has(0, 13, 4)], [true, false, false])
  touch([28, 11])
  assert.equal(world.land.kept.leaf, 1)
})

test('A square on the open leaf holds her in front and behind, and a corner is no step', () => {
  for (const [col, keys, goal] of [
    [133.5, 'left', 108],
    [66.5, 'right', 92],
  ]) {
    const world = stand(col, 4)
    drawn(world)
    world.h.y = place(col, 4).y
    world.h.vy = 0
    world.run('', 30)
    assert.ok(Math.abs(world.row() - 4) < 0.7, 'she stands: ' + world.row())
    assert.ok(world.to(keys, goal), 'came to ' + world.col() + ', ' + world.row())
    assert.ok(Math.abs(world.row() - 12) < 0.7, 'ends in row ' + world.row())
    // And up again without a single jump.
    assert.ok(world.to(keys === 'left' ? 'right' : 'left', col), 'back at ' + world.col())
    assert.ok(Math.abs(world.row() - 4) < 0.7)
  }
})

test('With the Chair on her head she sets it down before she draws', () => {
  const world = stand(114.5, 56)
  const { thing, run, w, h, state } = world
  Object.assign(thing('chair'), place(115, 56), { vx: 0, vy: 0 })
  run('', 30)
  w.gear.tools.carry.lift(thing('chair'))
  run('', 60)
  world.to('right', 116.5)
  run('', 20)
  run('use', 2)
  run('', 60)
  assert.ok(!h.ride && !state.desk.open)
})

test('A line can be led out of the drawing, and a square taken away lets her fall softly', () => {
  const world = stand(110, 12)
  const { h, state, run, to } = world
  drawn(world)
  Object.assign(h, place(110, 11.9), { vx: 0, vy: 0 })
  run('', 30)
  assert.ok(to('left', 100))
  for (let c = 101; c < 106; c++) assert.ok(state.line.has(c, 12, 1), 'line at ' + c)
  assert.ok(to('right', 110))
  state.shown.fill(0)
  run('', 400)
  assert.ok(h.ground && world.row() > 30)
})

test('Four leaves, and only the open one stands on the sheet', () => {
  const world = stand(116.5, 56)
  const { state, run, land } = world
  run('use', 2)
  run('', 40)
  tap(world, 'use')
  run('down', 130)
  assert.equal(state.desk.v, 11)
  tap(world, 'right')
  assert.equal(state.desk.u, 28)
  tap(world, 'use')
  assert.equal(land.kept.leaf, 1)
  tap(world, 'left')
  tap(world, 'jump')
  run('', 300)
  assert.ok(!state.shown.includes(1))
  assert.ok(state.book.has(0, 27, 2))
})

test('With the Chair at the table she sits down to draw', () => {
  const world = stand(114.5, 56)
  const { thing, run, h, w, land } = world
  const one = thing('chair')
  Object.assign(one, place(116.5, 56), { vx: 0, vy: 0 })
  run('', 60)
  assert.ok(w.on(land, 'chair'))
  world.to('right', 116.3)
  run('', 20)
  w.operate(thing('desk'))
  run('', 60)
  assert.equal(h.ride?.stance, 'sit')
  tap(world, 'jump')
  assert.ok(!h.ride)
})

// ---- not nailed

const said = (world, name) => world.w.call(name, world.h.x, world.h.y - 20, world.h)

test('Homeward calls N, O and T out of the row, from the evening side and from behind', () => {
  for (const [col, gone] of [
    [13, 21],
    [184, 176],
  ]) {
    const world = stand(col, 40)
    const { w, run, land } = world
    const boards = (c) => w.plane.boards(place(c, 0).x + 8, place(0, 38).y)
    assert.ok(boards(22) && boards(177))
    said(world, 'tune:lullaby')
    run('', 900)
    assert.ok(!w.on(land, 'not') && boards(22))
    said(world, 'tune:homeward')
    run('', 60)
    assert.ok(!w.on(land, 'not'))
    run('', 1800)
    assert.ok(w.on(land, 'not'), 'they went from ' + col)
    assert.ok(w.found.has('on:blank/not'))
    for (let c = gone; c < gone + 3; c++) assert.ok(!boards(c))
    assert.ok(!boards(22) && !boards(177))
    assert.ok(boards(20) && boards(24))
    const later = world.again()
    assert.ok(!later.w.plane.boards(place(22, 0).x + 8, place(0, 38).y))
  }
})

test('Played too far away or left in the middle, the letters are as she left them', () => {
  const far = stand(8, 40)
  said(far, 'tune:homeward')
  far.run('', 1800)
  assert.ok(!far.w.on(far.land, 'not'))
  const middle = stand(13, 40)
  said(middle, 'tune:homeward')
  middle.run('', 300)
  const later = middle.again()
  assert.ok(!later.w.on(later.land, 'not'))
  assert.ok(later.w.plane.boards(place(22, 0).x + 8, place(0, 38).y))
  said(later, 'tune:homeward')
  later.run('', 1800)
  assert.ok(later.w.on(later.land, 'not'))
})
