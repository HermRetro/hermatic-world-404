import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/undercroft/index.js'

// The first seven puzzles, played with keys. Columns and rows of the land; a row is that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y) + (h.old ? ' then' : '')
const screen = { gear: ['handheld'] }

/** She stands at a square and does these things: `right:20` holds a key for twenty steps, `:60` waits. */
function play(col, row, keys = '', { on = [], ...options } = {}) {
  const world = open('undercroft', { ...at(col, row), ...options })
  for (const name of on) world.w.set(world.land, name, true, true)
  world.run('', 20)
  const more = (text) => {
    for (const part of text.split(' ').filter(Boolean)) {
      const [held, steps] = part.split(':')
      world.run(held, Number(steps))
    }
    return world
  }
  return Object.assign(more(keys), { more, on: (name) => !!world.w.on(world.land, name) })
}
/** The same place in a game that was saved and loaded again. */
const again = ({ w }, col, row, options = {}) => play(col, row, '', { found: [...w.found], ...options })

// ---- 7. The stall

// Through the hole in the old floor to the left, and there it is thrown on the run.
const supper = 'right:8 use:1 :10 left:50 left+use:4 :80'

test('7: A crate that is thrown into the mouth of the bell calls the street to supper, and back', () => {
  const world = play(23, 73, supper)
  assert.ok(world.on('supper'), where(world.h))
  assert.ok(!world.w.carried)
  // It is heard all over the land, once, and the hour is kept.
  assert.ok(again(world, 20, 36).on('supper'))
  // The crate lies there to be thrown again.
  const crate = world.thing('tower-crate')
  world.run('', 200)
  assert.ok(
    world.run(crate.x < world.h.x ? 'left' : 'right', 300, () => Math.abs(crate.x - world.h.x) < 18),
  )
  world.more('use:1 :10')
  assert.ok(world.w.carried === crate)
  world.run('right', 400, () => colOf(world.h.x) >= 19)
  world.more('left:12 left+use:4 :80')
  assert.ok(!world.on('supper'))
})

test('7: Knuckles, and a crate that is only set down, are not enough', () => {
  const hand = play(15, 73, 'left:6 use:1 :30')
  assert.ok(!hand.on('supper'))
  const down = play(23, 73, 'right:8 use:1 :10')
  down.run('left', 200, () => colOf(down.h.x) <= 16)
  down.more(':20 use:1 :60')
  assert.ok(!down.w.carried && !down.on('supper'))
})

test('7: From the post office she comes as far as the stall, and at supper on past it', () => {
  const market = play(80, 36, 'use:40 use+left:600', screen)
  assert.equal(where(market.h), '60,36 then')
  // Letting go there means the hall.
  market.more(':200')
  assert.ok(!market.h.old && rowOf(market.h.y) > 40, where(market.h))
  const late = play(80, 36, 'use:40 use+left:460', { ...screen, on: ['supper'] })
  assert.ok(late.h.old && rowOf(late.h.y) === 36 && colOf(late.h.x) < 60, where(late.h))
})

test('7: From the gate she comes as far as the stall, and at supper not through the gate', () => {
  const market = play(20, 36, 'use+right:900', screen)
  assert.equal(where(market.h), '55,36 then')
  const late = play(20, 36, 'use+right:200', { ...screen, on: ['supper'] })
  assert.equal(where(late.h), '23,36 then')
  late.more(':30')
  assert.ok(!late.h.old)
})

test('7: On the island lies the odd thing, and a rope to let down for good', () => {
  const world = play(80, 36, 'use:40', { ...screen, on: ['supper'] })
  world.run('use+left', 600, () => colOf(world.h.x) <= 58)
  world.more(':40')
  assert.ok(!world.h.old, where(world.h))
  assert.equal(where(world.h).split(',')[1], '36')
  assert.ok(world.w.found.has('odd:undercroft'))
  world.run('right', 60, () => world.w.target(world.h)?.label === 'Let down')
  world.more(':2 use:1 :200')
  assert.ok(world.on('island'))
  const after = again(world, 58, 36, screen)
  after.more(':10 right:14 :200')
  assert.ok(after.w.plane, where(after.h))
})

test('7: A bell that rings while she stands where the stall belongs lets her out first', () => {
  const world = play(57, 36, 'use:60', { ...screen, on: ['supper'] })
  assert.ok(world.h.old, where(world.h))
  world.w.call('bell', world.h.x, world.h.y, null, 260)
  world.run('use', 60)
  assert.ok(!world.on('supper') && world.h.old)
  world.run('use+left', 200)
  assert.ok(colOf(world.h.x) < 56, where(world.h))
  world.run('use+right', 200)
  assert.equal(where(world.h), '55,36 then')
  // The same today: the stall is not there for whoever stands on the island and looks.
  const isle = play(57, 36, '', screen)
  isle.more('use:60')
  assert.ok(isle.h.old)
  isle.more('use+right:200')
  assert.ok(colOf(isle.h.x) > 59, where(isle.h))
})

// ---- 2. The lesson

const slide = 'use:1 :25 '
test('2: Two cords put the halves of the writing together, in either order, and for good', () => {
  const world = play(140, 17, ':5')
  world.run('left', 60, () => world.w.target(world.h)?.label === 'Pull')
  assert.equal(world.w.target(world.h)?.label, 'Pull')
  world.more(slide.repeat(2))
  const board = world.thing('board')
  assert.ok(board.aside === 0 && !world.on('lesson'))
  world.run('right', 200, () => colOf(world.h.x) >= 146)
  world.more(':10 use:1 :60')
  assert.ok(world.on('lesson') && world.w.kept(board))
  // The cords have nothing more to say, and nobody can spoil it.
  assert.ok(world.w.target(world.h)?.label !== 'Pull')
  const other = play(146, 17, ':5 use:1 :60')
  assert.ok(!other.on('lesson'))
  other.run('left', 200, () => colOf(other.h.x) < 145 && other.w.target(other.h)?.label === 'Pull')
  other.more(':10 ' + slide.repeat(2) + ':20')
  assert.ok(other.on('lesson'), where(other.h))
  assert.ok(again(other, 141, 17).thing('board').right)
})

test('2: Whoever pulls too often gets it back from the other side', () => {
  const world = play(138, 17, ':5 ' + slide.repeat(5))
  const board = world.thing('board')
  assert.equal(board.aside, -3)
  world.more(slide)
  assert.equal(board.aside, 3)
  world.more(slide.repeat(3))
  assert.equal(board.aside, 0)
  // Left in the middle and loaded again, it hangs as it first did.
  assert.equal(again(world, 138, 17).thing('board').aside, 2)
})
