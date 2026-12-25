import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/overflow/index.js'
import { less, number, write } from '../../src/lands/overflow/parts/number.js'
import { dot } from '../../src/lands/overflow/parts/dot.js'
import { lay } from '../../src/lands/overflow/parts/cabinet.js'

// Puzzles 1 to 5. Columns and rows are the land's, a row is that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y)
const start = (col, row, more) => {
  const world = open('overflow', { ...at(col, row), ...more })
  world.run('', 30)
  return world
}
/** Puts something loose of the kit down in the air over a square. */
const throwIn = ({ w, land }, spec, col, row) => w.add(land, { ...spec, ...at(col, row) })

// ---- 1, The Three

test('1: three landings on the Three, and she is in the sea', () => {
  const { h, run, thing } = start(96, 55)
  const three = thing('three')
  assert.ok(run('left', 90, () => h.x < at(93, 0).x))
  run('', 60)
  assert.equal(rowOf(h.y), 56, where(h))
  assert.equal(three.digits, '3', 'walking about on it is nothing')
  for (const left of ['2', '1', '0']) {
    run('jump', 30)
    assert.ok(
      run('', 200, () => three.digits === left),
      left,
    )
    run('', 30)
  }
  assert.ok(run('', 400, () => h.swimming))
})

test('1: from the rope below three knocks with the head open it, and it counts back when she is gone', () => {
  const { h, run, thing } = start(93, 66)
  const three = thing('three')
  Object.assign(h, at(93, 61))
  run('up', 8)
  assert.ok(h.hold, 'she has the rope')
  assert.ok(
    run('up', 600, () => three.shown[0] !== '3'),
    'climbing against it knocks',
  )
  assert.ok(
    run('up', 900, () => h.y < at(0, 57).y),
    where(h) + ' ' + three.digits,
  )
  run('left+jump', 20)
  run('left', 60)
  assert.equal(rowOf(h.y) <= 56, true, where(h))
  assert.ok(run('', 3000, () => three.digits === '3'))
})

// ---- 3, A hundred

test('3: a hundred less one is ninety-nine, and with a dot there are two numbers', () => {
  assert.equal(less('100', null, 0), '099')
  assert.equal(less('100', null, 2), '099')
  assert.equal(less('000403', null, 5), '000402')
  assert.equal(less('000404', 3, 1), '000304')
  assert.equal(less('000404', 3, 5), '000403')
  assert.equal(less('000004', 3, 1), '000004')
})

test('3: she leaps the noughts, lands on the 1 and is gone, down to the counter', () => {
  const { h, run, thing } = start(83, 51)
  run('left', 60, () => h.x < at(81, 0).x)
  run('left+jump', 50)
  run('left', 40, () => h.ground)
  assert.equal(thing('hundred').digits, '099')
  run('', 40)
  assert.ok(
    run('', 400, () => h.ground && rowOf(h.y) >= 67),
    where(h),
  )
  assert.ok(colOf(h.x) >= 71 && colOf(h.x) <= 75, where(h))
})

test('3: something thrown on the 1 makes lids of the noughts, and she walks to the cliff', () => {
  const world = start(83, 51)
  const { h, run, thing } = world
  const cup = throwIn(world, dot({}), 73, 46)
  run('', 160)
  assert.equal(thing('hundred').digits, '099')
  assert.ok(rowOf(cup.y) > 54, 'what was thrown has gone down')
  run('left', 160, () => h.x < at(75, 0).x + 4)
  assert.equal(rowOf(h.y), 51, where(h))
  run('left+jump', 40)
  assert.ok(run('left', 60, () => h.ground))
  assert.ok(colOf(h.x) <= 71 && rowOf(h.y) <= 51, where(h))
})

test('3: from the cliff the 1 carries whoever only walks, and one leap leads over the noughts', () => {
  const { h, run, thing } = start(70, 51)
  run('right', 120, () => h.x > at(74, 0).x + 2)
  assert.equal(rowOf(h.y), 51)
  run('right+jump', 50)
  run('right', 60, () => h.ground)
  assert.equal(where(h).split(',')[1], '51', where(h))
  assert.ok(colOf(h.x) >= 81)
  assert.equal(thing('hundred').digits, '100')
})

test('3: whoever is among the noughts when they would shut is not caught by them', () => {
  const { w, h, run, thing } = start(83, 51)
  const hundred = thing('hundred')
  run('left', 60, () => h.x < at(80, 0).x)
  assert.ok(run('', 60, () => h.y > at(0, 53).y))
  write(hundred, w, '099')
  run('', 200)
  assert.ok(!h.rewound)
  assert.equal(rowOf(h.y), 54, 'she stands on the board under them')
  assert.equal(hundred.shown[2], '0', 'and the last one stays open above her')
  run('left', 60)
  run('', 60)
  assert.equal(hundred.shown.join(''), '099')
  assert.equal(rowOf(h.y), 57, where(h))
})

test('3: with ninety-nine shut above her she waits in the pocket until it has counted back', () => {
  const { w, h, run, thing } = start(77, 57)
  const hundred = thing('hundred')
  write(hundred, w, '099')
  run('', 60)
  assert.deepEqual(hundred.shown.join(''), '099')
  assert.ok(run('', 3200, () => hundred.shown.join('') === '100'))
  run('right', 30, () => colOf(h.x) >= 79)
  run('jump', 45)
  run('', 60)
  assert.equal(where(h), '79,54')
  run('right+jump', 45)
  assert.ok(run('right', 60, () => h.ground))
  assert.ok(colOf(h.x) >= 81 && rowOf(h.y) <= 52, where(h))
})

test('A dot laid between two slabs makes two numbers, survives a save and can be taken out again', () => {
  const world = start(70, 51)
  const { w, h, run, thing } = world
  const hundred = thing('hundred')
  run('right', 120, () => h.x > at(74, 0).x)
  run('', 10)
  const ball = throwIn(world, dot({}), 74, 48)
  w.gear.tools.carry.lift(ball)
  run('', 5)
  assert.equal(w.target(h)?.label, 'Set in')
  run('use', 1)
  run('', 80)
  assert.equal(hundred.dot, 0)
  assert.ok(!w.carried)
  assert.equal(w.target(h)?.label, 'Take')
  run('use', 1)
  assert.equal(w.carried?.what, 'dot')
  assert.equal(hundred.dot, null)
})

test('A number that keeps is as it was after a save, with its dot', () => {
  const { w, land } = start(70, 51)
  const it = w.add(land, { ...number({ id: 'try', digits: '000403', keeps: 'try' }), ...at(20, 30) })
  write(it, w, '000402')
  it.dot = 3
  write(it, w, '000401')
  assert.equal(land.kept.try, '0004.01')
  w.begin(it)
  assert.equal(it.digits, '000401')
  assert.equal(it.dot, 3)
})

// ---- 4, Low, low, low, dot, tall

const words = ['hello', 'home', 'snail', 'moon', 'is', 'all', 'nowhere', 'nobody']
const withWord = (text, col, row = 36) => {
  const world = start(col, row)
  world.land.kept.word = text
  world.run('', 5)
  return world
}
/** Runs on to the right and leaps whenever something stops her. `lift` takes what lies in her way. */
function press(world, lift, goal, steps = 40) {
  const { h, w, run } = world
  for (let n = 0; n < steps && !goal(); n++) {
    run('right', 12, goal)
    if (!h.against || goal()) continue
    if (lift && !w.carried && w.target(h)?.label === 'Lift') run('use', 1)
    else {
      run('right+jump', 26, goal)
      run('', 80, () => h.ground)
    }
  }
}

test('4: with every one of the eight words she gets over the first gap', () => {
  for (const text of words) {
    const world = withWord(text, 164)
    const { h, run } = world
    const end = at(168 + 2 * Math.min(6, text.length), 0).x - 16
    press(world, true, () => h.x >= end && h.ground)
    const over = () => h.x > at(180, 0).x
    if (!run('right+jump', 60, over)) run('right', 60, () => over() || h.ground)
    assert.ok(run('', 120, () => h.ground))
    assert.ok(colOf(h.x) >= 179 && rowOf(h.y) <= 36, text + ' ' + where(h))
  }
})

test('4: only the snail lifts her onto the ledge behind the second gap, and only without its dot', () => {
  for (const text of words)
    for (const lift of [true, false]) {
      const world = withWord(text, 181)
      const { h, run } = world
      press(world, lift, () => colOf(h.x) >= 194 && rowOf(h.y) === 31)
      const there = rowOf(h.y) === 31
      assert.equal(there, text === 'snail' && lift, text + (lift ? '' : ', the dot left lying'))
      if (there) continue
      // Nobody is caught: back on the step, or down in the hall.
      for (let n = 0; n < 30 && rowOf(h.y) < 50; n++) {
        run('left', 40)
        run('left+jump', 40)
      }
      run('left', 60)
      assert.ok(rowOf(h.y) >= 50 || colOf(h.x) < 184, text + ' ' + where(h))
    }
})

test('4: the word goes when she goes, and no letter is ever set where she is', () => {
  const world = withWord('snail', 181)
  const { h, run, thing } = world
  const second = thing('second-field')
  run('right', 60)
  assert.ok(second.set.filter(Boolean).length > 3)
  run('left', 60)
  run('', 90)
  assert.ok(!second.set.some(Boolean))
  // Falling into the gap from above she is not walled in.
  Object.assign(h, { ...at(186, 37), vx: 0, vy: 0 })
  for (let n = 0; n < 200; n++) {
    run('right', 1)
    for (const box of world.w.boxesOf(second))
      assert.ok(h.x + 7 <= box.left || h.x - 7 >= box.right || h.y <= box.top || h.y - 34 >= box.bottom)
  }
})

test('4: turning round in the middle she always has letters on both sides', () => {
  const world = withWord('nowhere', 164)
  const { h, run } = world
  press(world, true, () => colOf(h.x) >= 174)
  for (let n = 0; n < 6; n++) {
    run(n % 2 ? 'right' : 'left', 25)
    assert.ok(rowOf(h.y) <= 36, where(h))
  }
})

test('4: the dot stays in her hands when the word goes, and another i has none of its own meanwhile', () => {
  const world = withWord('snail', 164)
  const { w, h, run, land } = world
  press(world, true, () => !!w.carried)
  assert.equal(w.carried?.what, 'dot')
  const ball = w.carried
  assert.ok(run('left', 300, () => colOf(h.x) < 165))
  run('', 120)
  assert.equal(w.carried, ball)
  run('right', 110)
  const dots = () => land.things.filter((it) => it.what === 'dot' && !it.gone)
  assert.equal(dots().length, 1)
  run('use', 1)
  run('', 60)
  // Put down and written again there is still only one.
  run('left', 160)
  run('right', 100)
  assert.equal(dots().length, 1)
})

test('4: once she has stood on the ledge a cord hangs down to the hall, for good', () => {
  const world = withWord('snail', 181)
  const { w, h, run, land } = world
  press(world, true, () => colOf(h.x) >= 194 && rowOf(h.y) === 31)
  run('', 120)
  assert.ok(w.found.has('overflow/ledge-cord'))
  const other = open('overflow', { ...at(191, 56), found: [...w.found] })
  other.run('', 20)
  other.run('right', 60, () => other.h.x > at(193, 0).x)
  other.run('jump+up', 40)
  assert.ok(
    other.run('up', 700, () => rowOf(other.h.y) <= 32),
    where(other.h),
  )
  other.run('right+jump', 40)
  other.run('right', 40)
  assert.equal(rowOf(other.h.y), 31, where(other.h))
  assert.ok(land.kept.word === 'snail')
})

// ---- 2, Nothing Is Wrong

const standing = (land) =>
  land.things.filter((it) => it.group === 'box' && it.state === 'open').map((it) => it.n)
const goTo = ({ h, run }, x) => run(h.x < x ? 'right' : 'left', 400, () => Math.abs(h.x - x) < 3)
/** Agrees until so many boxes stand. */
function agree(world, count) {
  const { h, run, thing } = world
  goTo(world, at(162, 0).x)
  run('right+jump', 40)
  run('right', 40, () => h.ground)
  for (let n = 0; n < count - 1; n++) {
    goTo(world, thing('box-' + n).x + 30)
    run('', 20)
    assert.equal(h.ground?.name, 'box-' + n)
    run('use', 1)
    run('', 50)
  }
}

test('2: agreeing eight times builds a stair, takes her up, and from the last box the step is one leap away', () => {
  const world = start(161, 56)
  const { w, h, run, land } = world
  agree(world, 8)
  assert.deepEqual(standing(land), [0, 1, 2, 3, 4, 5, 6, 7])
  assert.equal(h.ground.name, 'box-7')
  assert.equal(rowOf(h.y), 40)
  goTo(world, at(185, 0).x)
  run('left+jump', 40)
  run('left', 60, () => h.ground)
  assert.equal(rowOf(h.y), 36, where(h))
  run('', 10)
  assert.ok(w.found.has('overflow/box-0'), 'it is done')
  // The next time seven stand there from the beginning.
  const next = open('overflow', { ...at(161, 56), found: [...w.found] })
  assert.deepEqual(standing(next.land), [0, 1, 2, 3, 4, 5, 6])
})

test('2: whoever only keeps pressing goes on agreeing', () => {
  const world = start(161, 56)
  const { h, run, land } = world
  agree(world, 2)
  run('use', 1)
  run('', 60)
  assert.deepEqual(standing(land), [0, 1, 2])
  assert.equal(h.ground.name, 'box-2')
})

test('2: agreeing to the last one shuts them all under her, and then it begins anew', () => {
  const world = start(161, 56)
  const { h, run, land } = world
  agree(world, 8)
  goTo(world, h.x + 25)
  run('use', 1)
  assert.ok(
    run('', 400, () => h.ground?.kind === 'ground' && rowOf(h.y) > 54),
    where(h),
  )
  assert.ok(run('', 400, () => standing(land).length === 1))
  assert.ok(!h.rewound)
})

test('2: no closes a box and those above it, the first one stays, and to the last one it is an answer', () => {
  const world = start(161, 56)
  const { w, h, run, land, thing } = world
  agree(world, 4)
  goTo(world, thing('box-1').x - 40)
  run('', 60)
  goTo(world, thing('box-1').x - 40)
  run('left', 2)
  assert.equal(h.ground?.name, 'box-1', where(h))
  assert.equal(w.target(h)?.label, 'Cancel')
  run('use', 1)
  run('', 260)
  assert.deepEqual(standing(land), [0])
  goTo(world, thing('box-0').x - 40)
  run('left', 2)
  run('use', 1)
  run('', 200)
  assert.deepEqual(standing(land), [0])

  const other = start(161, 56)
  agree(other, 8)
  goTo(other, other.thing('box-7').x - 45)
  other.run('left', 2)
  other.run('use', 1)
  other.run('', 300)
  assert.equal(standing(other.land).length, 8)
  assert.ok(other.w.found.has('overflow/box-0'))
})

test('2: from the floor and from the side the boxes hold nobody up, and two words can be read on them', () => {
  const world = start(161, 56)
  const { w, h, run, thing, land } = world
  assert.ok(
    run('right', 400, () => colOf(h.x) >= 180),
    'she walks past the first one',
  )
  goTo(world, at(161, 0).x)
  agree(world, 4)
  const third = thing('box-3')
  const spot = [-60, -50, -40, -30, -20, -10, 0].find((u) => {
    goTo(world, third.x + u)
    run('', 5)
    return w.target(h)?.label === 'Read'
  })
  assert.ok(spot !== undefined)
  run('use', 1)
  assert.equal(land.kept.word, 'is')
  assert.equal(standing(land).length, 4)
  assert.notEqual(w.target(h)?.label, 'Read')
})

test('2: behind her back, from the third box, somebody says thank you', () => {
  const world = start(161, 56)
  const { w, h, run } = world
  agree(world, 3)
  goTo(world, at(171, 0).x)
  run('left+jump', 45)
  run('left', 60, () => h.ground)
  assert.equal(rowOf(h.y), 46, where(h))
  goTo(world, at(164, 0).x)
  run('use', 1)
  assert.ok(w.found.has('overflow/z'))
})

// ---- 5, The last thing it was told

const lying = (land) => [land.kept.crumb, land.kept.sock]
/** Up on a chest of drawers, and to a saucer. */
function upTo(world, col, x) {
  const { h, run } = world
  goTo(world, at(col, 0).x)
  run('', 10)
  run('jump', 30)
  run('', 60, () => h.ground)
  goTo(world, x)
  run('', 10)
  return h.ground
}

test('5: left alone the piece goes round: up, into the bin, out below, down the ramp and home', () => {
  const { w, h, run, thing } = start(100, 53)
  const [piece, line, one] = [thing('big'), thing('dashed-line'), thing('arrow')]
  for (let round = 0; round < 2; round++) {
    assert.ok(run('', 1200, () => one.held === piece))
    assert.ok(run('', 1800, () => line.phase === 'fall'))
    assert.equal(colOf(piece.x), 142)
    assert.ok(run('', 900, () => line.phase === 'cradle'))
    assert.equal(colOf(piece.x) + ',' + rowOf(piece.y), '117,57')
  }
  assert.ok(!w.on(w.lands.get('overflow'), 'free'))
  assert.ok(h.ground)
})

test('5: in the Margin she lays the sock on the shelf of the cliff, goes away, and the lake is set down', () => {
  const world = start(30, 35)
  const { w, h, run, land, thing } = world
  const [piece, mouse, one] = [thing('big'), thing('mouse'), thing('arrow')]
  assert.ok(mouse.ducks, 'it has seen her')
  const { x, y } = one
  run('', 240)
  assert.ok(one.x === x && one.y === y, 'and outside the Arrow stands still')
  upTo(world, 24, thing('sock').x)
  assert.equal(rowOf(h.y), 34)
  assert.equal(w.target(h)?.it.name, 'sock')
  run('use', 1)
  assert.ok(w.carried === thing('sock'))
  run('left', 200, () => colOf(h.x) < 20)
  upTo(world, 15, thing('saucer-3').x)
  assert.equal(w.target(h)?.label, 'Place')
  run('use', 1)
  assert.deepEqual(lying(land), [1, 3])
  run('right', 30)
  goTo(world, at(38, 0).x)
  run('right', 200, () => colOf(h.x) >= 42)
  assert.ok(run('', 6000, () => w.on(land, 'free')))
  assert.equal(colOf(piece.x) + ',' + rowOf(piece.y), '46,35')
  assert.ok(run('', 1200, () => w.found.has('overflow/mouse')))
  assert.ok(run('', 6000, () => mouse.mood === 'sleep'))
  assert.equal(colOf(one.x), 142)
  // Loaded again it lies there still, and she can sit down on it.
  const next = open('overflow', { ...at(44, 35), found: [...w.found], kept: land.kept })
  next.run('', 30)
  assert.equal(colOf(next.thing('big').x), 46)
})

test('5: on every other shelf the lake finds no room and goes home, whatever lies where', () => {
  for (const sock of [4, 5, 6]) {
    const { w, run, thing, land } = start(96, 53, { kept: { ...def.fresh, sock } })
    const [piece, mouse, line] = [thing('big'), thing('mouse'), thing('dashed-line')]
    assert.ok(
      run('', 4000, () => mouse.mood === 'no'),
      'sock on ' + sock,
    )
    assert.ok(run('', 4000, () => line.phase === 'cradle'))
    assert.equal(colOf(piece.x) + ',' + rowOf(piece.y), '117,57')
    assert.deepEqual(lying(land), [1, sock])
    assert.ok(!w.on(land, 'free'))
  }
})

test('5: crumb and sock do not leave the room and are never lost', () => {
  const world = start(30, 35)
  const { w, h, run, land, thing } = world
  upTo(world, 24, thing('sock').x)
  run('use', 1)
  assert.ok(w.carried)
  // Out over the brink with it.
  run('right', 600, () => colOf(h.x) > 41)
  run('', 30)
  assert.ok(!w.carried)
  assert.deepEqual(lying(land), [1, 2])
  assert.equal(thing('sock').x, thing('saucer-2').x)
  // The crumb, thrown on the floor and left there.
  const other = start(20, 35)
  goTo(other, other.thing('crumb').x)
  other.run('', 10)
  assert.equal(other.w.target(other.h)?.it.name, 'crumb')
  other.run('use', 1)
  goTo(other, at(9, 0).x)
  other.run('use', 1)
  other.run('', 60)
  assert.ok(!other.w.carried)
  goTo(other, at(5, 0).x)
  goTo(other, at(33, 0).x)
  assert.ok(other.run('right', 400, () => colOf(other.h.x) > 40))
  other.run('', 60)
  assert.equal(other.thing('crumb').x, other.thing('saucer-1').x)
})

test('5: she may ride the lake round, but it does not take her home before it is free', () => {
  const { h, run, thing, w } = start(125, 50)
  const piece = thing('big')
  Object.assign(h, at(118, 51))
  run('', 60, () => h.ground)
  assert.ok(h.ground === piece, where(h))
  assert.ok(w.target(h)?.it === piece)
  run('use', 1)
  assert.ok(!h.ride)
  assert.ok(run('', 4000, () => thing('dashed-line').phase === 'fall'))
  assert.ok(h.ground === piece, where(h))
  assert.ok(run('', 1200, () => thing('dashed-line').phase === 'cradle'))
  // The side of the bin has brushed her off, and she has slid down behind it.
  assert.ok(
    run('', 600, () => h.ground && rowOf(h.y) === 58),
    where(h),
  )
  assert.ok(run('left+jump', 60) || rowOf(h.y) < 58, where(h))
})

test('5: whoever stands in the dip is not hit: the piece waits on the ramp', () => {
  const { w, h, run, thing } = start(128, 53)
  assert.ok(run('', 3000, () => thing('dashed-line').phase === 'fall'))
  Object.assign(h, at(119, 57))
  run('', 1200)
  assert.equal(thing('dashed-line').phase, 'slide')
  assert.ok(thing('big').x > at(121, 0).x)
  assert.equal(colOf(h.x), 119)
  run('left+jump', 40)
  Object.assign(h, at(110, 50))
  assert.ok(run('', 900, () => thing('dashed-line').phase === 'cradle'))
  assert.ok(w)
})

test('8: with the crumb on the flat stone and the sock on the step it takes whoever sits there', () => {
  const kept = { ...def.fresh, crumb: 5, sock: 4 }
  const world = start(83, 50, { kept })
  const { h, run, thing, land } = world
  const one = thing('arrow')
  run('', 300)
  assert.ok(!one.held, 'standing about is nothing')
  assert.ok(
    run('down', 1200, () => one.held === h),
    where(h),
  )
  assert.ok(
    run('down', 4000, () => !h.hold),
    where(h),
  )
  run('', 30)
  assert.equal(rowOf(h.y), 26, where(h))
  assert.ok(colOf(h.x) >= 76 && colOf(h.x) <= 81)
  assert.ok(run('', 1200, () => land.kept.crumb === 1))

  const again = start(83, 50, { kept })
  assert.ok(again.run('down', 1500, () => again.thing('arrow').held === again.h))
  again.run('down', 200)
  assert.ok(again.run('', 600, () => again.h.ground))
  assert.ok(!again.thing('arrow').held)
  again.run('', 2400)
  assert.equal(again.land.kept.crumb, 5, 'and it can be done once more')
})

test('5: a sock moved while the mouse is on its way changes where it goes, and nothing is left hanging', () => {
  const { w, h, run, thing, land } = start(100, 53)
  const [mouse, one, line] = [thing('mouse'), thing('arrow'), thing('dashed-line')]
  assert.ok(run('', 1200, () => one.held))
  run('', 700)
  lay(w, land, 'sock', 3)
  assert.ok(run('', 4000, () => w.on(land, 'free')))
  assert.equal(rowOf(thing('big').y), 35)
  // And back again after it is over: it looks at the tin, finds nothing to do and goes to sleep.
  lay(w, land, 'sock', 5)
  assert.ok(run('', 6000, () => mouse.mood === 'sleep'))
  assert.equal(line.phase, 'free')
  assert.ok(h.ground)
})

test('5: whoever sits where the lake is to be set down is not crushed', () => {
  const { w, h, run, thing, land } = start(46, 35, { kept: { ...def.fresh, sock: 3 } })
  run('down', 3000)
  assert.ok(!h.rewound && h.ground, where(h))
  assert.ok(rowOf(h.y) <= 38, where(h))
  run('right', 200)
  assert.ok(
    run('', 6000, () => w.on(land, 'free')),
    thing('mouse').mood + ' ' + where(h),
  )
})

test('5: with the letter it stops all by itself', () => {
  const { w, run, land, thing } = start(100, 53, { found: ['sent:arrow'] })
  assert.ok(run('', 6000, () => w.on(land, 'free')))
  assert.deepEqual(lying(land), [1, 3])
  assert.equal(colOf(thing('big').x), 46)
})

test('5: free, she sits down on the lake and it takes her home', () => {
  const found = ['on:overflow/free']
  const { w, h, run, thing } = start(43, 35, { kept: { ...def.fresh, sock: 3 }, found })
  const piece = thing('big')
  assert.equal(colOf(piece.x), 46)
  run('right', 40, () => w.target(h)?.it === piece)
  assert.ok(w.target(h)?.it === piece, where(h))
  run('use', 1)
  assert.ok(
    run('', 600, () => h.ride),
    'she is on her way',
  )
})

test('5: small things that lie about are taken as well, and are not lost', () => {
  const world = start(100, 53, { kept: { ...def.fresh, crumb: 5, sock: 4 } })
  const { run, thing } = world
  const ball = throwIn(world, dot({ id: 'ball' }), 83, 50)
  const one = thing('arrow')
  assert.ok(run('', 3000, () => one.held === ball))
  assert.ok(run('', 3000, () => !one.held))
  run('', 60)
  assert.equal(rowOf(ball.y), 26)
  assert.ok(colOf(ball.x) >= 76 && colOf(ball.x) <= 81)
})

// ---- beside the way of the Arrow

test('The paper kicked down the ramp gives her feet a hold, for good', () => {
  const world = start(144, 39)
  const { w, h, run } = world
  run('right', 40, () => w.target(h)?.it.name === 'ramp-paper')
  assert.equal(w.target(h)?.label, 'Kick')
  run('use', 1)
  run('', 200)
  assert.notEqual(w.target(h)?.label, 'Kick')
  goTo(world, at(133, 0).x)
  run('', 60)
  const { x } = h
  run('', 60)
  assert.equal(h.x, x, 'she stands still in the middle of it')
  goTo(world, at(127, 0).x)
  const next = open('overflow', { x: h.x, y: h.y, found: [...w.found] })
  next.run('', 30)
  assert.ok(next.run('right', 400, () => next.h.x > at(144, 0).x && rowOf(next.h.y) === 39))
})

test('The dictionaries are a step to the rim of the bin, and nobody is shut in behind them', () => {
  const { h, run } = start(147, 36)
  run('right+jump', 40)
  run('right', 30, () => h.x > at(148, 0).x)
  run('', 60, () => h.ground)
  assert.equal(rowOf(h.y), 33, where(h))
  run('left+jump', 60, () => h.x < at(145, 0).x + 6)
  run('jump', 20)
  run('', 90, () => h.ground)
  assert.ok(rowOf(h.y) === 30 && colOf(h.x) >= 144, where(h))
  // And over its mouth to the other one.
  run('left', 40, () => h.x < at(145, 0).x - 4)
  run('left+jump', 70, () => h.x < at(138, 0).x + 8)
  run('', 60, () => h.ground)
  assert.equal(where(h), '138,30')
  const other = start(151, 35)
  other.run('left', 60)
  other.run('left+jump', 60)
  other.run('left', 60)
  assert.ok(colOf(other.h.x) < 148, where(other.h))
})

// ---- Halfway up nowhere: the Arrow asleep

const listening = { gear: ['handheld'], found: ['tape:lullaby', 'tape:errand'] }

/** She stands on the left rim of the bin while the Arrow goes to and fro with something that finds no room. */
function onTheRim() {
  const world = start(83, 51, { ...listening, kept: { ...def.fresh, crumb: 5, sock: 6 } })
  const ball = throwIn(world, dot({ id: 'ball' }), 83, 50)
  assert.ok(world.run('', 3000, () => world.thing('arrow').held === ball))
  Object.assign(world.h, { x: at(138, 0).x, y: at(0, 30).y, vx: 0, vy: 0 })
  world.run('', 40)
  assert.equal(where(world.h), '138,30')
  return { ...world, ball, one: world.thing('arrow') }
}
/** Chooses a tape by its name and plays it. */
function play({ w, h, run }, name) {
  for (let n = 0; n < 9 && w.gear.tools.handheld.chosen() !== 'tune:' + name; n++) {
    run('use', 60)
    run('use+down', 6)
    run('use', 20)
    run('', 20)
  }
  assert.equal(w.gear.tools.handheld.chosen(), 'tune:' + name)
  run('use', 8)
  run('', 30)
  assert.ok(h.ground)
}

test('Halfway: to its own tune the Arrow sags halfway, and over it she gets to the rope in the roof', () => {
  const world = onTheRim()
  const { h, run, thing, one, ball } = world
  assert.ok(run('', 3000, () => one.x > at(122, 0).x))
  play(world, 'lullaby')
  assert.ok(
    run('', 4000, () => one.solid),
    one.doze + ' ' + colOf(one.x),
  )
  assert.equal(colOf(one.x), 131)
  assert.ok(thing('mouse').dozes, 'and the mouse sleeps as well')
  assert.ok(one.held === ball)
  run('left', 60, () => h.x < at(138, 0).x - 4)
  run('left+jump', 50)
  run('left', 60, () => h.ground)
  assert.ok(h.ground === one, where(h))
  assert.equal(rowOf(h.y), 27)
  // It stays under her for as long as she likes.
  run('', 120 * 130)
  assert.ok(h.ground === one)
  goTo(world, at(130, 0).x)
  run('left+jump', 12)
  assert.ok(run('left+jump+up', 60, () => h.hold))
  assert.ok(run('up', 900, () => rowOf(h.y) <= 14))
  run('right+jump', 40)
  run('right', 60, () => h.ground)
  assert.equal(rowOf(h.y), 14, where(h))
})

test('Halfway: another tune wakes it, it goes on where it was, and nothing it held is lost', () => {
  const world = onTheRim()
  const { h, run, thing, one, ball } = world
  assert.ok(run('', 3000, () => one.x > at(122, 0).x))
  play(world, 'lullaby')
  assert.ok(run('', 4000, () => one.solid))
  play(world, 'errand')
  assert.ok(!one.solid)
  assert.ok(run('', 300, () => !one.doze && one.sag === 0))
  assert.ok(one.held === ball)
  assert.ok(run('', 4000, () => colOf(ball.x) === 83 && !one.held))
  assert.ok(thing('mouse').has === null && h.ground)
})

test('Halfway: left alone it wakes by itself after two minutes', () => {
  const world = onTheRim()
  const { run, one } = world
  assert.ok(run('', 3000, () => one.x > at(122, 0).x))
  play(world, 'lullaby')
  assert.ok(run('', 4000, () => one.solid))
  assert.ok(run('', 120 * 125, () => !one.solid))
  assert.ok(run('', 300, () => !one.doze))
})

test('Halfway: with the lake in its grip that is the step, and it carries her down and up', () => {
  const { w, h, run, thing } = start(120, 58, listening)
  const [one, piece] = [thing('arrow'), thing('big')]
  assert.ok(run('', 1500, () => one.held === piece))
  Object.assign(h, { x: piece.x - 24, y: piece.y - 82, vx: 0, vy: 0 })
  assert.ok(run('', 20, () => h.ground === piece))
  w.call('tune:lullaby', one.x, one.y, h)
  assert.ok(run('', 3000, () => one.doze === 'hangs' && one.sag === 80))
  assert.ok(h.ground === piece && !one.solid)
  assert.equal(rowOf(h.y), 27)
  w.call('tune:tide', one.x, one.y, h)
  assert.ok(run('', 400, () => !one.doze))
  assert.ok(h.ground === piece)
  assert.ok(run('', 1500, () => one.held !== piece))
})

test('Halfway: whoever is in the way when it falls asleep is not shut in', () => {
  const { w, h, run, thing } = start(100, 53, { kept: { ...def.fresh, crumb: 5, sock: 6 } })
  const one = thing('arrow')
  Object.assign(one, { x: at(130, 0).x, y: at(0, 22).y, route: null, goal: null })
  w.call('tune:lullaby', one.x, one.y, h)
  // She falls through where it hangs, all the time.
  for (let n = 0; n < 60; n++) {
    Object.assign(h, { x: at(131, 0).x, y: at(0, 30).y, vx: 0, vy: 0, ground: null })
    run('', 10)
  }
  assert.ok(!one.solid)
  assert.ok(run('', 400, () => one.solid || one.doze !== 'hangs'))
  assert.ok(!h.rewound)
})
