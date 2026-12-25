import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/undercroft/index.js'
import { pieces } from '../../src/lands/undercroft/look/boards.js'
import { check } from '../../tools/lands/check.mjs'
import { explore } from '../../tools/lands/explore.mjs'

// Columns and rows of the land, as in its plan. A row here is that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y) + (h.old ? ' then' : '')

/** She stands at a square and does these things: `right:20` holds a key for twenty steps, `:60` waits. */
function play(col, row, keys, { on = [], ...options } = {}) {
  const world = open('undercroft', { ...at(col, row), ...options })
  for (const name of on) world.w.set(world.land, name, true, true)
  world.run('', 20)
  for (const part of keys.split(' ')) {
    const [held, steps] = part.split(':')
    world.run(held, Number(steps))
  }
  return world
}
const screen = { gear: ['handheld'] }

test('Its maps have no faults', () => {
  // Alone in the world, both its open ends lead to nothing. whole.mjs looks at those.
  const faults = check(def).filter((one) => one.level === 'error' && one.kind !== 'edge')
  assert.deepEqual(
    faults.map((one) => one.text),
    [],
  )
})

test('Whatever is drawn as furniture to stand on has its boards in the map', () => {
  const { w } = open('undercroft', at(100, 16))
  for (const [from, to, row] of pieces)
    for (let col = from; col <= to; col++)
      assert.ok(w.plane.boards(at(col, row).x, at(col, row).y), col + ',' + row)
})

// ---- the ways in and out

test('Up the chimney she comes to the grotto, and down it to the hearth again', () => {
  const { w, h, run } = play(106, 16, 'use:1')
  assert.ok(run('', 2400, () => !h.ride))
  assert.ok(Math.abs(h.x - 4015) < 30 && Math.abs(h.y - 695) < 30, h.x + ',' + h.y)
  run('', 30)
  assert.equal(w.target(h)?.label, 'Slide')
  run('use', 1)
  assert.ok(run('', 2400, () => !h.ride))
  assert.equal(where(h), '106,16')
})

test('The book lift is stuck until something heavy was in it, then it takes her down', () => {
  const dry = play(91, 96, 'use:1 :60')
  assert.ok(!dry.h.ride)
  assert.equal(dry.w.target(dry.h)?.label, 'Stuck')
  const wet = play(91, 96, 'use:1 :240', { on: ['lift'] })
  assert.ok(wet.h.ride && wet.h.y > def.at[1] + 1600)
})

test('Every door in a floor lets her down and up again', () => {
  for (const [name, col, floor, keys, below, back] of [
    ['grate', 4, 36, 'right:17 use:1 :120 down:700', 47, 'up:900'],
    ['front-door', 87, 22, 'right:17 use:1 :240', 36, 'up+jump:30 up:500'],
    ['trapdoor', 137, 76, 'right:22 use:1 :60 down:700', 96, 'up:900'],
    ['back-door', 108, 50, 'right:12 use:1 :200', 56, 'up+jump:30 up:300'],
  ]) {
    const { w, h, land, run } = play(col, floor, keys)
    assert.ok(w.on(land, name), name)
    assert.equal(rowOf(h.y), below, name + ' down: ' + where(h))
    for (const part of back.split(' ')) run(part.split(':')[0], Number(part.split(':')[1]))
    // On a rope her feet hang a little below the opening she already looks out of.
    assert.ok(h.y - 34 < at(0, floor).y, name + ' up: ' + where(h))
  }
})

test('Up the ladders to the gate and to the inn she comes to stand on the floor, and steps off to both sides', () => {
  for (const [name, col, foot, floor] of /** @type {[string, number, number, number][]} */ ([
    ['grate', 6, 47, 36],
    ['trapdoor', 139, 96, 76],
  ]))
    for (const side of ['left', 'right']) {
      const { w, h, land, run } = play(col, foot, 'up:900')
      assert.ok(w.on(land, name), name)
      run(side, 40)
      run('', 60)
      assert.ok(h.ground && rowOf(h.y) === floor && colOf(h.x) !== col, side + ' ' + where(h))
    }
})

test('Number 9 has a bolt on the inside, and so has the shutter of Number 3', () => {
  // Her head comes up to it when she jumps, and still it is bolted.
  for (const up of [10, 20, 30, 40]) {
    const under = play(109, 56, `right:4 jump:${up} jump+use:4 jump:20`)
    assert.ok(!under.w.on(under.land, 'back-door'), String(up))
  }
  const inside = play(108, 10, 'right:20 use:1 right:60')
  assert.ok(colOf(inside.h.x) < 110, where(inside.h))
  const outside = play(113, 10, 'left:20 use:1 left:80')
  assert.ok(colOf(outside.h.x) < 108, where(outside.h))
})

test('The hoist comes up through its lid, and the mail goes down to the lane', () => {
  const hoist = play(144, 96, 'right:10 use:1 right:20 :1000')
  assert.equal(where(hoist.h), '147,56')
  const mail = play(99, 36, 'right:20')
  assert.ok(mail.run('', 1500, () => rowOf(mail.h.y) >= 55))
})

// ---- the old page

test('The old street carries her over the hall, and out of the well she jumps to both sides', () => {
  // At supper, when no stall stands in the way. Then the gate behind her is shut.
  const { h, run } = play(27, 36, 'use:60', { ...screen, on: ['supper'] })
  assert.ok(run('right+use', 1600, () => colOf(h.x) >= 89))
  assert.ok(h.old && rowOf(h.y) === 36, where(h))
  for (const side of ['left', 'right']) {
    const well = play(84, 56, 'use:60 use+up:600', screen)
    assert.ok(well.h.old && rowOf(well.h.y) <= 39, where(well.h))
    well.run('use+jump+' + side, 90)
    well.run('', 60)
    assert.ok(!well.h.old && rowOf(well.h.y) === 36, where(well.h))
  }
})

test('From the bottom of the bath she swims up again', () => {
  const { h, run } = play(29, 48, 'up:400 left:300 left+jump:200', screen)
  assert.equal(where(h), '5,47')
  run('', 10)
  assert.ok(h.ground)
})

test('From wherever she stands on the dry floor of the bath she swims up once the screen is down', () => {
  for (let col = 18; col <= 27; col++) {
    const { h, run } = play(col, 48, 'use:400', screen)
    assert.ok(h.old && h.ground && rowOf(h.y) >= 56, col + ' lands at ' + where(h))
    run('', 20)
    assert.ok(!h.old && h.swimming, col + ' is in the water at ' + where(h))
    run('up', 400)
    run('left', 300)
    run('left+jump', 200)
    run('', 10)
    assert.ok(h.ground, String(col))
    assert.equal(where(h), '5,47')
  }
})

test('Into the attic and out of it leads the old window', () => {
  // The page that lies up there she has already.
  const { h, run } = play(98, 36, 'use:40 use+right:80', { ...screen, found: ['page:cal-6'] })
  run('use+right+up', 100)
  run('use+up', 200)
  // From the top of the ladder she leaps back onto the upper floor.
  run('use+left+jump', 60)
  assert.equal(rowOf(h.y), 22)
  run('use+right', 200)
  run('', 60)
  assert.ok(!h.old && rowOf(h.y) === 22 && colOf(h.x) >= 104, where(h))
  // Beside the window today is roof, so the page stays open until she is down the ladder.
  assert.ok(run('use+left', 200, () => colOf(h.x) === 102 && h.x < at(102, 0).x + 3))
  run('use+down', 500)
  run('', 60)
  // Whether the mail lift is up or down decides how far she falls.
  assert.ok(!h.old && rowOf(h.y) >= 35, where(h))
})

test('Whoever raises the screen in a jump lands on the balcony of Number 9', () => {
  let caught = 0
  for (let n = 0; n < 10; n++) {
    const { h, run } = play(98, 56, `jump:${1 + Math.round(n * 2.4)} jump+use:60 use:40`, screen)
    if (rowOf(h.y) !== 53) continue
    caught++
    run('use+right', 300)
    run('', 60)
    assert.ok(!h.old && rowOf(h.y) === 50, where(h))
  }
  assert.ok(caught >= 8, caught + ' of 10')
})

test('Beside the socket of the Round Room she falls onto the sleeve, and off its end to the street', () => {
  const { h, run } = play(60, 17, 'use:180', screen)
  assert.equal(where(h), '60,21 then')
  run('use+left', 60)
  assert.equal(rowOf(h.y), 21)
  run('', 30)
  assert.ok(h.old, 'today this is rock')
  run('use+left', 200)
  assert.equal(rowOf(h.y), 36)
})

// ---- where she can go, and that she can leave it again

// Two spots between the open flaps under Number 5, where the explorer sees her stand.
const flaps = [[88, 25], [88, 22]] // prettier-ignore

test('Between the open flaps under Number 5 nothing holds her', () => {
  for (const [col, row] of flaps) {
    const { h, run } = play(92, 36, ':1', { on: ['front-door'] })
    Object.assign(h, { x: at(col, 0).x - 2, y: at(0, row).y - 6, vx: 0, vy: 0 })
    run('left', 120)
    assert.ok(Math.abs(h.x - at(col, 0).x) > 32, where(h))
  }
})

// Squares above their floor. What is shut in is open with the screen or once something is solved.
const openly = {
  'Number 3': [100, 15],
  'the gap by 4': [114, 9],
  'the Round Room': [58, 15],
  'the valley of Number 11': [20, 17],
  'the school': [140, 16],
  'the West Gate': [14, 35],
  'the post office': [96, 35],
  'the stage': [145, 32],
  'the left shore of the bath': [5, 46],
  'the hall': [68, 55],
  'the lane': [100, 55],
  'the lamp shop': [130, 55],
  'the tower': [28, 72],
  'the pocket behind the cupboard': [94, 65],
  'the long table': [130, 73],
  'the small room': [18, 93],
  'under the disc of the head': [61, 88],
  'the last shelf': [100, 95],
  'the store of doors': [140, 95],
  // Shut to all but those who know the round. The explorer takes it that somebody does.
  'Number 4': [116, 18],
}
const screened = {
  'the soap cellar': [24, 62],
  'the attic': [106, 21],
  'the kitchen of Number 9': [112, 49],
}
const solved = {
  'the room under the stage': [148, 36],
  'behind the lower eye': [55, 94],
  'the corner behind the shelf': [115, 90],
}
const island = [57, 35]
const apart = ['chimney', 'soap-', 'dial', 'stall', 'odd:undercroft', 'island-coil', 'lantern-mouth', 'dead-lantern', 'page:crayon-3'] // prettier-ignore
// Soap cellar, attic, the loft over the stage and the room under it.
const kept = ['page:nell-3', 'page:cal-6', 'horse', 'undercroft-3', 'orchestrion-key']
// What has no name of its own is called after its place.
const nameless = /^(at\/|\d)/
const between = ([col, row]) => col === 88 && row >= 21 && row <= 25
const been = ({ land, reached }, [col, row]) => reached[row * land.sheet.cols + col] === 1
const from = (col, row) => [at(col, row).x, at(col, row).y - 2]

test('With nothing she reaches every room that is not shut in, and is caught in none', () => {
  const result = explore(def, { from: from(2, 36), seconds: 700 })
  for (const [name, square] of Object.entries(openly)) assert.ok(been(result, square), name)
  for (const [name, square] of Object.entries({ ...screened, ...solved, island }))
    assert.ok(!been(result, square), name)
  // What lies in a shut place, or waits for somebody who has solved something. The chimney may also wait at its
  // other end, in the grotto, where the explorer does not look.
  assert.deepEqual(
    result.missed
      .map((it) => it.name)
      .filter(
        (name) => !nameless.test(name) && ![...apart, ...kept].some((one) => name.startsWith(one)),
      ),
    [],
  )
  assert.deepEqual(
    result.lost.map((node) => [colOf(node.x), rowOf(node.y)]).filter((square) => !between(square)),
    [],
  )
})

// The explorer takes the old page only for ground to walk on. The ways back out of these two it does not
// find, the tests above do: the floor of the bath with the shaft in it, the attic.
const doubted = ([col, row]) =>
  (row >= 56 && col >= 18 && col <= 30) || (row === 21 && col >= 104) || between([col, row])

test('With everything she comes into the shut houses too, but not into what has to be solved', () => {
  const result = explore(def, {
    from: from(92, 56),
    gear: ['handheld', 'cable', 'umbrella'],
    seconds: 1200,
  })
  // The leap off the old ladder into the attic the explorer does not find, the test above does.
  for (const [name, square] of Object.entries({ ...openly, ...screened }))
    assert.ok(been(result, square) || name === 'the attic', name)
  for (const [name, square] of Object.entries(solved)) assert.ok(!been(result, square), name)
  const lost = result.lost.map((node) => [colOf(node.x), rowOf(node.y - 9)])
  assert.deepEqual(
    lost.filter((square) => !doubted(square)),
    [],
  )
})
