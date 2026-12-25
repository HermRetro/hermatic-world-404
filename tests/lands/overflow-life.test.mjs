import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/overflow/index.js'

// Who lives here, what comes after her and what there is to find, played with keys. Columns and rows are the
// land's, a row is that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const start = (col, row, { kept = {}, ...more } = {}) => {
  const world = open('overflow', { ...at(col, row), kept: { ...def.fresh, ...kept }, ...more })
  world.run('', 30)
  return world
}
/** The same game, saved and loaded, with her somewhere else. */
const again = ({ w, land }, col, row) =>
  start(col, row, { kept: structuredClone(land.kept), found: [...w.found] })
const goTo = ({ h, run }, x) => run(h.x < x ? 'right' : 'left', 900, () => Math.abs(h.x - x) < 3)
const secs = (n) => Math.round(n * 120)

// ---- what comes after her

/** She comes down the hole of the burrows. */
const falling = (more) => {
  const world = open('overflow', { x: -1056, y: 2230, kept: { ...def.fresh }, ...more })
  Object.assign(world.h, { vy: 60, ground: null })
  return world
}

test('the cup, the chair and the door arrive after her, each in its time', () => {
  const world = falling()
  const { h, run, thing } = world
  assert.ok(
    run('', secs(20), () => h.ground),
    'she lands',
  )
  assert.ok(colOf(h.x) >= 94 && colOf(h.x) <= 104, 'on the heap: ' + colOf(h.x))
  const [cup, chair, door] = [thing('fallen-cup'), thing('fallen-chair'), thing('front-door')]
  for (const [name, one] of Object.entries({ cup, chair }))
    assert.ok(rowOf(one.y) < 50, name + ' is still in the air, at row ' + rowOf(one.y))
  assert.ok(door.drop > 300)
  // Out of their way.
  goTo(world, at(90, 0).x)
  assert.ok(
    run('', secs(6), () => rowOf(cup.y) === 54),
    'the cup',
  )
  assert.ok(
    run('', secs(6), () => rowOf(chair.y) === 52),
    'the chair',
  )
  assert.ok(door.drop > 0)
  assert.ok(
    run('', secs(12), () => door.drop === 0),
    'the door',
  )
})

test('nothing comes down on her head: the door waits until she has gone', () => {
  const world = falling()
  const { h, run, thing } = world
  run('', secs(20), () => h.ground)
  goTo(world, thing('front-door').x)
  const door = thing('front-door')
  assert.equal(
    run('', secs(30), () => door.drop === 0),
    false,
  )
  goTo(world, at(104, 0).x)
  assert.ok(run('', secs(10), () => door.drop === 0))
})

test('odd:overflow comes down a minute after her, and is there for whoever comes back or another way', () => {
  const world = falling()
  const { w, h, run, land } = world
  run('', secs(20), () => h.ground)
  goTo(world, at(103, 0).x)
  assert.equal(w.on(land, 'landed'), false)
  assert.ok(run('', secs(75), () => w.on(land, 'landed')))
  goTo(world, at(108, 0).x)
  assert.ok(
    run('', 60, () => w.found.has('odd:overflow')),
    'hers by a touch',
  )
  const next = again(world, 108, 55)
  next.run('', 60)
  assert.ok(next.w.on(next.land, 'landed'))

  const other = start(115, 58)
  assert.ok(other.run('', secs(70), () => other.w.on(other.land, 'landed')))
})

test('the cup can be carried off, and then it does not fall a second time', () => {
  const world = start(99, 53)
  const { w, run, thing } = world
  const cup = thing('fallen-cup')
  goTo(world, cup.x)
  run('use', 2)
  assert.equal(w.carried, cup)
})

test('the red door opens and shuts, and once on every visit somebody knocks', () => {
  const world = start(100, 53)
  const { w, h, run, thing } = world
  const door = thing('front-door')
  goTo(world, door.x)
  assert.equal(w.target(h)?.it, door)
  run('use', 2)
  assert.equal(door.open, true)
  run('', 40)
  run('use', 2)
  assert.equal(door.open, false)
  assert.ok(run('', secs(20), () => door.knocked))
})

// ---- squares and pages

for (const [name, col, row, floor] of [
  ['overflow-1', 98, 53, 53],
  ['overflow-2', 107, 62, 62],
  ['overflow-4', 77, 57, 57],
])
  test('square:' + name + ' is hers when she sits by it', () => {
    const { w, run } = start(col, row)
    assert.ok(
      run('down', secs(9), () => w.found.has('square:' + name)),
      name + ' at row ' + floor,
    )
  })

test('square:overflow-6 is on the inner rim of the bin, for whoever sits up there', () => {
  const { w, h, run } = start(143, 39)
  // The bin has to be there before she can stand on it.
  Object.assign(h, { ...at(145, 30), vx: 0, vy: 0 })
  assert.ok(run('down', secs(9), () => w.found.has('square:overflow-6')))
})

for (const [id, col, row] of [
  ['page:cal-7', 107, 56],
  ['page:kit-7', 107, 75],
  ['page:visitors-5', 118, 13],
])
  test(id + ' can be read where it lies and is kept', () => {
    const { w, h, run, thing } = start(col, row)
    goTo({ h, run }, thing(id).x)
    run('use', 2)
    assert.ok(w.found.has(id), [...w.found].join(' '))
  })

test('whoever reads the visitors’ book has found shelf b', () => {
  const world = start(118, 13)
  world.run('use', 2)
  assert.ok(world.w.on(world.land, 'b'))
})

test('shelf a counts once she has sat on its cushion, and stays found', () => {
  const world = start(88, 17)
  const { w, run } = world
  run('', secs(3))
  assert.equal(w.found.has('overflow/a'), false, 'not for standing there')
  assert.ok(run('down', secs(4), () => w.found.has('overflow/a')))
})

// ---- the old page

test('girl:overflow stands last in the queue and only in the handheld; afterwards it has moved up', () => {
  const world = start(77, 67, { gear: ['handheld'] })
  const { w, h, run } = world
  run('', secs(3))
  assert.equal(w.found.has('girl:overflow'), false)
  h.dir = 1
  assert.ok(run('use', secs(6), () => w.found.has('girl:overflow')))
})

test('on the old page there are stairs where the ramp is, and she can go up them', () => {
  const plain = start(130, 48, { gear: ['handheld'] })
  plain.run('right', secs(3))
  const slid = colOf(plain.h.x)
  const world = start(124, 50, { gear: ['handheld'] })
  world.run('use', secs(1.2))
  for (let n = 0; n < 40 && colOf(world.h.x) < 134; n++) world.run('use+right', 60)
  assert.ok(colOf(world.h.x) > slid, 'up to ' + colOf(world.h.x) + ', without it ' + slid)
})

// ---- secrets

test('overflow/six: the last frame is as wide as she is, and full once she stands in it', () => {
  const world = start(138, 14)
  const { w, h, run, thing } = world
  const frame = thing('six')
  run('right', 400, () => h.x > frame.x - 20)
  run('', 200)
  assert.equal(w.found.has('overflow/six'), false, 'not beside it')
  goTo(world, frame.x)
  assert.ok(run('', 200, () => w.found.has('overflow/six')))
  const next = again(world, 138, 14)
  assert.ok(next.w.kept(next.thing('six')))
})

test('overflow/snail: carried from its hill into the frame with its name', () => {
  const world = start(27, 36)
  const { w, h, run, thing } = world
  const [snail, frame] = [thing('hill-snail'), thing('snail')]
  assert.equal(w.target(h)?.it === frame, false, 'without it the frame asks for nothing')
  w.gear.tools.carry.lift(snail)
  goTo(world, frame.x)
  assert.equal(w.target(h)?.it, frame)
  run('use', 2)
  assert.ok(w.found.has('overflow/snail'))
  assert.equal(w.carried, null)
  // On the rug she is what runs about in there, and outside the Arrow sways.
  const arrow = thing('arrow')
  goTo(world, frame.rug[0] + 20)
  run('left', 20)
  assert.ok(w.time - arrow.sways < 1)
  assert.ok(Math.abs(frame.follows) <= 1)
  const next = again(world, 27, 36)
  next.run('', 60)
  assert.equal(next.thing('snail').has, next.thing('hill-snail'), 'still in its picture')
})

test('overflow/moon: the frame in the Reading Room waits until the moon has been mended', () => {
  const early = start(204, 41)
  early.run('', secs(2))
  assert.equal(early.thing('moon-frame').glow, 0)
  const world = start(204, 41, { found: ['on:road/home-deadair'] })
  const { w, h, run, thing, land } = world
  run('', secs(2))
  assert.equal(thing('moon-frame').glow, 1)
  goTo({ h, run }, thing('moon').x)
  run('use', 2)
  assert.ok(w.on(land, 'moon'), 'the note is read')
})

// ---- the letter

test('the letter to the Arrow goes into the sock, and only one strip of it is shown', () => {
  const none = start(24, 36)
  assert.notEqual(none.w.target(none.h)?.it, none.thing('letter-arrow'), 'nothing to post')
  const world = start(24, 36, { found: ['letter:arrow'] })
  const { w, h, run, thing } = world
  const sock = thing('letter-arrow')
  goTo(world, sock.x)
  // The mouse is wary of whoever stands so near, and she is not in its way for long.
  assert.equal(w.target(h)?.it, sock, w.target(h)?.label)
  run('use', 2)
  assert.ok(w.found.has('sent:arrow'))
  run('', secs(4))
  assert.ok(sock.bitten)
  const next = again(world, 24, 36)
  assert.notEqual(next.w.target(next.h)?.it, next.thing('letter-arrow'), 'only once')
})

// ---- what answers

test('she lies in half a bed and yawns, and gets up where she lay down', () => {
  const world = start(4, 36)
  const { h, run, thing } = world
  const bed = thing('half-bed')
  goTo(world, bed.x)
  run('use', 2)
  assert.equal(h.ride?.stance, 'lie')
  run('', secs(2))
  assert.ok(bed.yawned)
  run('right', 60)
  assert.equal(h.ride, null)
  assert.equal(rowOf(h.y), 36)
})

test('the commas go up when she comes and are back when she has gone', () => {
  const world = start(64, 48)
  const { land, run, h } = world
  const flock = land.things.find((it) => it.flock && it.seed === 5)
  goTo(world, flock.x)
  assert.ok(flock.flock.some((one) => one.away))
  run('left', 600, () => h.x < flock.x - 160)
  run('down', secs(9))
  assert.ok(flock.flock.every((one) => !one.away))
})

test('every room has at least three things that answer E', () => {
  const { land } = start(100, 53)
  const answers = new Map()
  for (const it of land.things) {
    if (!it.kind.use || it.era === 'then') continue
    const room = [Math.floor(colOf(it.homeX) / 40), Math.floor((it.homeY - 1 - def.at[1]) / 320)].join()
    answers.set(room, (answers.get(room) ?? 0) + 1)
  }
  // Of the rooms with ground to stand on.
  for (const { at: place, name } of def.rooms) {
    if (!name || place.join() === '1,0') continue
    assert.ok((answers.get(place.join()) ?? 0) >= 3, name + ' has ' + answers.get(place.join()))
  }
})

test('The counter carries past the cup, chair and door and each lands on one note', () => {
  const world = falling({ kept: { ...def.fresh, counts: true }, found: ['home:overflow-1'] })
  const { w, h, run, land, thing } = world
  const heard = []
  const noise = w.noise
  w.noise = (sound, x, y, more) => {
    if (sound === 'glass-note' && more.note === 0) assert.equal(x, thing('fallen-cup').x)
    if (sound === 'glass-note' || sound === 'clack') heard.push({ sound, x, ...more })
    noise(sound, x, y, more)
  }
  assert.ok(run('', secs(20), () => h.ground))
  assert.equal(land.state.arriving, true)
  goTo(world, at(90, 0).x)
  assert.ok(run('', secs(18), () => !land.state.arriving))
  const glass = heard.filter(({ sound }) => sound === 'glass-note')
  assert.deepEqual(
    glass.map(({ note }) => note),
    [0, 3, 2],
  )
  assert.ok(heard.some(({ sound, range }) => sound === 'clack' && range > 2600))
  assert.ok(glass.every(({ range }) => range < 400))
})
