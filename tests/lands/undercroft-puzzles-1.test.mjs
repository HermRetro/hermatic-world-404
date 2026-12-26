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
const supper = 'right:8 use:1 :10 left:40 left+use:4 :80'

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

test('7: A crate that fell down the shaft lies in its place again when she is back', () => {
  const world = play(23, 73, 'right:8 use:1 :10')
  // At a run she is over it. She has to stop there.
  world.run('left', 400, () => world.h.x < at(9, 0).x)
  world.more(':200 use:1 :100')
  const crate = world.thing('tower-crate')
  assert.ok(!world.w.carried && rowOf(crate.y) > 85, where(crate))
  Object.assign(world.h, at(15, 73))
  world.run('', 60)
  assert.equal(where(crate), '24,73')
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

// ---- 6. Low light

/** She stands on the bob, and with the key along its motion it swings as wide as she wants. */
function swinging(hour, degrees) {
  const world = play(65, 14)
  world.w.sky.setHour(hour)
  world.run('jump', 66)
  const bob = world.thing('heavy-bob')
  world.run('', 60)
  const on = () => world.w.rests(world.h.ground, bob)
  assert.ok(on(), where(world.h))
  const out = () => (bob.angle * 180) / Math.PI
  for (let n = 0; n < 6000 && bob.width < (degrees * Math.PI) / 180; n++)
    world.run(Math.cos(bob.turn) >= 0 ? 'right' : 'left')
  assert.ok(on(), 'pumped away at ' + out())
  return Object.assign(world, { bob, out, ridden: on, dial: world.thing('dial') })
}
/** Off the bob to one side, as far out as it swings. */
function off(world, side, before = 1.5) {
  const { bob, out } = world
  world.run('', 800, () => side * out() > (bob.width * 180) / Math.PI - before && side * Math.cos(bob.turn) > 0) // prettier-ignore
  const key = side > 0 ? 'right' : 'left'
  world.run(key, 3)
  world.run(key + '+jump', 40)
}

/** Runs into the niche and says how high she stands. */
function landed(world, side) {
  const { h } = world
  world.run(side > 0 ? 'right' : 'left', 60, () => !!h.ground)
  world.run('', 60)
  return rowOf(h.y)
}

/** From where she came down, up the ledges on that side as high as `floor`. */
function climb(world, side, floor) {
  const { h, bob } = world
  const [out, back] = side > 0 ? ['right', 'left'] : ['left', 'right']
  if (rowOf(h.y) === 10 && floor < 10) world.more(`jump:28 ${out}+jump:40 :60`)
  if (rowOf(h.y) !== 7 || floor > 4) return
  world.run(back, 200, () => side * (h.x - bob.homeX) < 194)
  world.run(back + '+jump', 90)
  world.run('', 60)
}

// Swings to the light, leaves the bob alone, is carried over and turns the pointer there.
for (const [name, hour, degrees, floor, side] of [
  ['low in the west', 7, 34, 10, -1],
  ['in the middle of the east', 15, 44, 7, 1],
  ['at the top of the west', 11, 51.9, 4, -1],
])
  test('6: The coin of light lies ' + name, () => {
    const world = swinging(hour, degrees)
    const { h, bob, dial, w } = world
    assert.equal(dial.free, null)
    off(world, side)
    landed(world, side)
    climb(world, side, floor)
    assert.equal(rowOf(h.y), floor, where(h))
    assert.equal(dial.free, 5 - dial.lit, 'the lid across stands open')
    // Even if the hour moves on meanwhile.
    w.sky.setHour(hour + 3)
    const back = side > 0 ? 'left' : 'right'
    const wide = bob.width
    // The ledge below is the place to get on from.
    if (floor === 4) world.run(side > 0 ? 'right' : 'left', 60, () => rowOf(h.y) > 4)
    if (floor < 10) {
      world.run(back, 60, () => rowOf(h.y) > 7 || side * (h.x - bob.homeX) < 176)
      world.run('', 60)
      assert.equal(rowOf(h.y), 10, where(h))
    }
    world.run(back, 200, () => side * (h.x - bob.homeX) < 158)
    // She jumps while it comes towards her.
    const near = () => side * world.out() > 0 && side * world.out() < 20 && side * Math.cos(bob.turn) > 0
    world.run('', 700, near)
    world.run(back + '+jump', 26)
    world.run(back, 10)
    world.run('', 80, world.ridden)
    assert.ok(world.ridden(), 'back on the bob ' + where(h))
    world.run('', 120)
    // At its widest her head touches the ledge above, and that costs it a little.
    assert.ok(bob.width === wide || (floor === 4 && bob.width > 0.84), String(bob.width))
    off(world, -side)
    landed(world, -side)
    climb(world, -side, floor)
    assert.equal(rowOf(h.y), floor, where(h))
    assert.ok(dial.free !== null)
    world.run(-side > 0 ? 'right' : 'left', 200, () => w.target(h)?.label === 'Turn')
    world.more('use:1 :60')
    assert.ok(world.on('sundial'))
    // From now on it swings by itself, and all lids stand open.
    world.run('', 1200)
    assert.ok(world.out() < 52.1 && bob.width > 0.9)
    const after = again(world, 65, 14)
    assert.ok(after.thing('heavy-bob').width > 0.9)
  })

test('6: Whoever pushes on the way across shuts the lid, and nobody is shut in', () => {
  const world = swinging(7, 34)
  const { h, bob, dial } = world
  off(world, -1)
  assert.equal(landed(world, -1), 10)
  h.x = bob.x
  h.y = bob.y - bob.h
  h.vy = 0
  world.run('', 150)
  assert.ok(world.ridden() && dial.free !== null)
  world.run('right', 20)
  assert.ok(dial.free !== null, 'a touch does nothing')
  world.run('right', 100)
  assert.equal(dial.free, null)
})

test('6: The brake brings the bob to rest', () => {
  const world = swinging(7, 34)
  world.h.x = at(68, 16).x
  world.h.y = at(68, 16).y
  world.run('', 60)
  world.run('left', 60, () => world.w.target(world.h)?.label === 'Pull')
  world.more('use:1 :260')
  assert.equal(world.bob.width, 0)
})

test('6: From the low niche she climbs to the middle and to the top, and is let out again', () => {
  for (const [low, way, back] of [
    [55, 'left', 'right'],
    [75, 'right', 'left'],
  ]) {
    const world = play(low, 10, 'jump:28')
    world.run(way + '+jump', 40)
    world.run('', 60)
    assert.equal(rowOf(world.h.y), 7, where(world.h))
    world.run(way, 40)
    world.run('', 20)
    world.run(back, 200, () => Math.abs(world.h.x - world.thing('heavy-bob').homeX) < 194)
    world.run(back + '+jump', 90)
    world.run('', 60)
    assert.equal(rowOf(world.h.y), 4, where(world.h))
  }
})

// ---- 5. No such address

const mail = () => {
  const world = play(94, 36, ':30')
  const { w, h } = world
  const desk = world.thing('post')
  const take = () => {
    world.run(h.x > desk.x ? 'left' : 'right', 200, () => Math.abs(h.x - desk.x) < 14)
    world.run('', 20)
    world.run('use', 1)
    assert.ok(w.paper, 'the front of a letter')
    world.run('', 30)
    world.run('use', 1)
    world.run('', 30)
    assert.ok(!w.paper)
    return desk.held
  }
  /** Climbs to a hole by the shelves and posts what she has in her hand. */
  const post = (of) => {
    const hole = world.land.things.find((one) => one.of === of && one.at === 'post')
    h.x = hole.x
    h.y = hole.y
    world.run('', 10)
    assert.equal(w.target(h)?.label, 'Post', of + ' ' + where(h))
    world.run('use', 1)
    world.run('', 10)
  }
  return Object.assign(world, { desk, take, post })
}

test('5: She climbs the case like a bookcase', () => {
  const world = play(95, 36)
  for (const floor of [34, 32, 30, 28, 26]) {
    world.more('jump:40 :40')
    assert.equal(rowOf(world.h.y), floor)
  }
})

test('5: A letter in its hole is hers to carry, a wrong one comes out of the kettle', () => {
  const world = mail()
  const { w, desk, take, post } = world
  assert.equal(take(), 'toma')
  post('seam')
  assert.ok(!desk.held && !w.found.has('letter:toma'))
  world.run('', 330)
  assert.equal(desk.misses.toma, 1)
  // It lies with the others again and says so.
  world.h.x = desk.x
  world.h.y = desk.y
  world.run('', 10)
  world.run('use', 1)
  assert.equal(desk.held, 'toma')
  world.run('', 30)
  world.run('use', 1)
  world.run('', 20)
  post('waterworks')
  assert.ok(w.found.has('letter:toma'))
  assert.ok(!world.on('sorted'))
  const later = again(world, 94, 36)
  assert.ok(later.land.things.find((one) => one.of === 'waterworks').lit)
})

test('5: Pressing again leafs on, and nothing leaves the house unsorted', () => {
  const world = mail()
  const { desk, take, h } = world
  assert.equal(take(), 'toma')
  assert.equal(take(), 'fen')
  h.x += 60
  world.run('', 20)
  assert.equal(take(), 'fen', 'after a look at the case she reads the same one again')
  Object.assign(h, at(62, 36))
  world.run('', 20)
  assert.equal(desk.held, null)
})

test('5: Six letters make a bag, and the next ones come when two have arrived', () => {
  const world = mail()
  const { w, desk, take, post } = world
  const holes = { toma: 'waterworks', fen: 'burrows', una: 'mines', mott: 'clockwork', ren: 'waterworks', hob: 'canopy' } // prettier-ignore
  for (const [who, of] of Object.entries(holes)) {
    Object.assign(world.h, at(93, 36))
    assert.equal(take(), who)
    post(of)
  }
  assert.ok(world.on('sorted'))
  assert.equal(w.target(world.h)?.label === 'Take', false)
  w.found.add('sent:toma')
  w.found.add('sent:fen')
  world.run('', 10)
  Object.assign(world.h, at(93, 36))
  assert.equal(take(), 'osa')
  // Sent back twice, a mouse shows where it belongs as soon as she keeps still.
  for (let n = 0; n < 2; n++) {
    post('seam')
    world.run('', 330)
    Object.assign(world.h, at(93, 36))
    assert.equal(take(), 'osa')
  }
  const mouse = world.thing('mail-mouse')
  world.run('', 900, () => mouse.goal && mouse.waits > 0.5)
  assert.equal(mouse.goal?.who, 'osa', String(desk.misses.osa))
})

// ---- 1. The door in the ceiling

test('1: The front door of Number 5 opens under her feet, stays open, and the bell rope leads back', () => {
  const world = play(86, 22, 'right:20 :20')
  const { h, w } = world
  assert.equal(w.target(h)?.label, 'Open')
  world.more('use:1 :120')
  assert.equal(rowOf(h.y), 36, where(h))
  const later = again(world, 88, 36)
  assert.ok(later.on('front-door'))
  later.run('right', 60, () => Math.abs(later.h.x - at(89, 0).x) < 5)
  // It ends over her head; a jump gets hold of it.
  later.more('jump+up:30 up:260 left+jump:20 left:20 :40')
  assert.equal(where(later.h).split(',')[1], '22', where(later.h))
})

// ---- 3. The dry bath

const shaft = (world) => {
  world.run('use+down', 200, () => rowOf(world.h.y) >= 63)
  return world.more('use+left+jump:20 use+left:60')
}

test('3: Water holds her up only today: down the shaft, off the ladder and into the cellar, and out again', () => {
  const world = play(24, 56, 'use:60 use+right:180', { ...screen, found: ['page:nell-3'] })
  const { h } = world
  assert.ok(h.old && !h.swimming)
  shaft(world)
  assert.equal(rowOf(h.y), 63, where(h))
  // Half in the wall of today the screen will not shut, until she has gone a step further.
  world.more(':20 left:20 :40')
  assert.ok(!h.old && colOf(h.x) >= 22 && colOf(h.x) <= 27, where(h))
  // Three soaps slip out of her hand, and then nothing stands between her and the screen.
  for (let n = 0; n < 9; n++) {
    world.run(n % 2 ? 'left' : 'right', 40, () => world.w.target(h)?.label === 'Take')
    if (world.w.target(h)?.label === 'Take') world.more('use:1 :50')
  }
  assert.ok(world.land.things.filter((one) => one.name.startsWith('soap-')).every((one) => one.loose && one.y === at(0, 63).y)) // prettier-ignore
  world.more('use:60 use+right:160')
  assert.ok(h.old && rowOf(h.y) > 66, where(h))
  world.more(':60')
  assert.ok(!h.old)
})

test('3: From the surface over the shaft she falls all the way into the tower, unhurt', () => {
  const world = play(29, 50, 'use:240', screen)
  assert.equal(where(world.h), '29,73 then')
  world.more(':30 left:60')
  assert.ok(!world.h.old && !world.h.rewound)
})

test('3: Letting go anywhere in the dry pool she only swims', () => {
  const world = play(24, 56, 'use:60 use+left:40 :20', screen)
  assert.ok(!world.h.old && world.h.swimming)
})

// ---- 4. The well

test('4: Old water carries her up from the lane, and out on either side', () => {
  for (const side of ['left', 'right']) {
    const world = play(83, 56, 'use:60', screen)
    assert.ok(world.h.old && world.h.swimming)
    world.more(`use+up:300 use+${side}+jump:20 use+${side}:60`)
    assert.equal(rowOf(world.h.y), 36, where(world.h))
    assert.ok(world.h.old && (side === 'left' ? colOf(world.h.x) < 82 : colOf(world.h.x) > 85))
  }
})

test('4: Whoever lets go in the well stands in the lane again', () => {
  const world = play(83, 56, 'use:60 use+up:100 :120', screen)
  assert.equal(where(world.h), '83,56')
})

// ---- The plain places

test('The tower: steps she runs past give notes, and then somebody comes down and goes up again', () => {
  const world = play(20, 73, 'right:120')
  const stair = () =>
    world.land.things.find((one) => one.steps && one.up && Math.abs(one.x - world.h.x) < 130)
  const it = stair()
  assert.ok(it.played >= 3, String(it.played))
  assert.ok(!it.guest)
  world.run('', 500, () => it.guest)
  assert.ok(it.guest)
  world.run('', 1200, () => !it.guest)
  assert.ok(!it.guest && it.prints.some((one) => one > 0.4))
  // He comes once for each tune.
  world.run('', 600)
  assert.ok(!it.guest)
  // Walking by quietly without having played brings nobody.
  const quiet = play(26, 73, ':600')
  assert.ok(quiet.land.things.every((one) => !one.steps || !one.guest))
})

test('The small room: she sits down, hears the land above her, and gets up in every way', () => {
  for (const [key, side] of [
    ['left', -1],
    ['right', 1],
    ['jump', 0],
    ['use', 1],
  ]) {
    const world = play(17, 94, 'right:4 use:1 :600')
    assert.equal(world.h.hold?.kind, 'armchair', key)
    assert.ok(world.thing('armchair').turn > 1)
    const { x } = world.h
    world.run(key, 6)
    world.run('', 120)
    assert.ok(!world.h.hold && world.h.ground, key)
    if (side) assert.ok(Math.sign(world.h.x - x) === side, key + ' ' + where(world.h))
  }
})

test('The small room: the lamp goes on again by itself, three times, and then it is hers', () => {
  const world = play(21, 94, 'left:14')
  const lamp = world.thing('reading-lamp')
  for (let n = 1; n <= 3; n++) {
    world.run('use', 1)
    world.run('', 10)
    assert.ok(!lamp.on, String(n))
    world.run('', 260)
    assert.ok(lamp.on === n < 3, String(n))
  }
  world.run('use', 1)
  world.run('', 10)
  assert.ok(lamp.on)
  // Nobody reads there any more.
  world.run('right', 300)
  assert.ok(!world.thing('armchair').reads)
  // In a game that is loaded he is back, and only while she keeps away.
  const later = again(world, 24, 94)
  assert.ok(later.thing('armchair').reads)
  later.run('left', 200, () => colOf(later.h.x) <= 19)
  assert.ok(!later.thing('armchair').reads)
})
