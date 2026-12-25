import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'

// Puzzles 1 to 6 of the edge, played with keys: first as somebody does who has understood, then as somebody
// who has not.
const [left, top] = [9680, -1180]
const place = (col, row) => ({ x: left + col * 16 + 8, y: top + row * 16 })
const columnOf = ({ x }) => (x - left) / 16
const rowOf = ({ y }) => Math.round((y - top) / 16)
const at = (it) => `${columnOf(it).toFixed(1)},${rowOf(it)}`

/** She stands on a floor of the land; `hay` is the goat out of the way. */
function stand(col, row, { found = [], ...more } = {}) {
  const world = open('edge', { ...place(col, row), found: ['on:edge/hay', ...found], ...more })
  const { h, run, w } = world
  run('', 5)
  Object.assign(h, place(col, row), { vx: 0, vy: 0 })
  run('', 5)
  const to = (col, keys = '') => {
    const { x } = place(col - 0.5, 0)
    const way = x > h.x ? 1 : -1
    return run((way > 0 ? 'right' : 'left') + keys, 600, () => (h.x - x) * way >= 0)
  }
  /** The same over whatever stands in her way. */
  const over = (col) => {
    for (let n = 0; n < 12 && Math.abs(columnOf(h) - col) > 0.4; n++) {
      run((columnOf(h) < col ? 'right' : 'left') + '+jump', 90, () => Math.abs(columnOf(h) - col) < 0.3)
      run('', 40)
    }
  }
  /** Jumps from board to board in a chimney. */
  const hop = (col) => {
    to(col, '+jump')
    run('jump', 20)
    run('', 60)
  }
  const wait = (it, ...modes) =>
    assert.ok(
      run('', 1800, () => modes.includes(it.mode)),
      `${it.name} ${it.mode}`,
    )
  return { ...world, to, over, hop, wait, holds: (it) => w.carried === it }
}

// ---- 1 and 2: the Doormat

test('Whoever runs over the doormat never knows, and whoever stops there is set down in the cave', () => {
  const { h, to, run, wait, thing } = stand(44, 34)
  const slab = thing('doormat')
  to(54)
  assert.equal(slab.mode, 'home')
  assert.equal(rowOf(h), 34)
  to(49.5)
  wait(slab, 'lies')
  assert.equal(rowOf(h), 43)
  // Down there lies a mat, and the way out opens to whoever pushes.
  run('', 240)
  to(42)
  assert.equal(rowOf(h), 44)
  to(41.7)
  for (let n = 0; n < 8 && rowOf(h) > 36; n++) run('jump', 90)
  run('right+jump', 60, () => columnOf(h) > 43.6)
  run('', 60)
  assert.equal(rowOf(h), 34, at(h))
})

test('A bell and a jump bring her up again, and the marks of that way stay for good', () => {
  const { h, w, to, run, wait, thing } = stand(49, 34)
  const slab = thing('doormat')
  wait(slab, 'lies')
  to(59.3)
  run('use', 2)
  to(54)
  to(52.5, '+jump')
  to(50.5)
  wait(slab, 'home')
  assert.equal(rowOf(h), 34)
  assert.ok(w.found.has('edge/called'))
})

test('Who is too late sees the road go home without her, and nothing is lost by it', () => {
  const { h, w, to, run, wait, thing } = stand(49, 34)
  const slab = thing('doormat')
  wait(slab, 'lies')
  to(59.5)
  run('use', 2)
  run('', 60)
  wait(slab, 'home')
  assert.equal(rowOf(h), 44)
  assert.ok(!w.found.has('edge/called'))
  // The mat is free now.
  to(49.5)
  assert.equal(w.target(h).it.name, 'mat')
  run('use', 2)
  run('', 5)
})

test('A boot thrown at the bell from the slab itself does as well', () => {
  const { h, w, to, run, wait, thing, holds } = stand(49, 34)
  const slab = thing('doormat')
  const boot = thing('boot')
  wait(slab, 'lies')
  to(columnOf(boot) - 0.3)
  run('use', 1)
  assert.ok(holds(boot))
  to(columnOf(slab) - 0.3, '+jump')
  run('', 40)
  run('right', 14)
  run('right+use', 1)
  wait(slab, 'home')
  assert.ok(rowOf(h) === 34 && w.found.has('edge/called'), at(h))
})

// ---- 3: the far end

test('From the far left end of the slab in the tunnel she gets to where the swallows go, and two of them stay', () => {
  const { h, w, to, run, thing } = stand(62, 45)
  const slab = thing('swallows')
  to(64.6)
  run('', 900, () => slab.x - slab.w / 2 < place(51.5, 0).x || slab.mode === 'lies')
  run('left+jump', 90, () => columnOf(h) < 49.5)
  run('', 60)
  assert.ok(rowOf(h) === 52 && columnOf(h) < 51, at(h))
  assert.ok(w.found.has('edge/ledge'))
})

test('In the middle of it she only comes down in the hall, and the bell there brings it back', () => {
  const { h, w, to, run, wait, thing } = stand(62, 45)
  const slab = thing('swallows')
  to(66.5)
  wait(slab, 'lies')
  assert.equal(rowOf(h), 57)
  assert.ok(!w.found.has('edge/ledge'))
  to(72.5)
  run('use', 2)
  wait(slab, 'home')
})

test('With one foot on a slab and the other on the rock she goes down with it all the same', () => {
  for (const [id, col, row] of [
    ['swallows', 63.4, 45],
    ['doormat', 46.4, 34],
  ]) {
    const { h, run, wait, thing } = stand(col, row)
    const slab = thing(id)
    wait(slab, 'lies')
    assert.ok(rowOf(h) > row + 6, `${id}: ${at(h)}`)
  }
})

test('A crate laid down at the top of the way into the hall closes it for nobody', () => {
  const world = stand(73, 45)
  const { w, h, run, thing } = world
  const crate = thing('glider-parts')
  Object.assign(crate, place(75, 46))
  run('', 60)
  run('right', 60)
  run('', 20)
  run('use', 2)
  assert.ok(w.carried === crate, 'she lifts it without having to duck')
  run('', 20)
  run('use', 2)
  run('', 40)
  assert.ok(!w.carried)
  run('right+jump', 60)
  run('right', 60)
  assert.ok(h.x > crate.x + 16, `and gets over it: ${at(h)}, it lies at ${at(crate)}`)
})

// ---- 4: the keys

const keys = (thing) => Array.from({ length: 8 }, (_, n) => thing('key-' + n))

test('Each key plays its note once, and when all lie the lid opens and stays open', () => {
  const { w, land, to, run, thing } = stand(48, 65)
  const notes = []
  const play = w.play
  w.play = (it, note, how) => {
    if (how?.name === 'key') {
      assert.equal(how.pitch, 0.25)
      notes.push(note)
    }
    return play(it, note, how)
  }
  to(70)
  run('', 240)
  assert.deepEqual(notes, [0, 1, 2, 3, 4, 5, 6, 7, 5, 8, 10])
  assert.ok(w.on(land, 'keys') && w.found.has('edge/keyboard'))
  // The bell takes the floor back up, and not what she has understood.
  to(73)
  run('use', 2)
  run('', 900, () => keys(thing).every((key) => key.mode === 'home'))
  assert.ok(keys(thing).every((key) => key.mode === 'home') && w.on(land, 'keys'))
})

test('With one key missing nothing is played to its end, and she gets off the lonely one in the middle', () => {
  const { h, w, land, run, to, wait, thing } = stand(47, 65)
  // She leaps over the first ones and rides the fourth into the trough.
  to(50.5)
  run('right+jump', 60, () => columnOf(h) > 57.4)
  const landed = keys(thing).find((key) => w.rests(h.ground, key)) ?? thing('key-3')
  wait(landed, 'lies')
  run('', 10)
  assert.ok(!w.on(land, 'keys') && rowOf(h) === 73, at(h))
  run('left', 4)
  to(48, '+jump')
  run('', 200)
  assert.ok(h.ground && !w.rewinding, at(h))
})

// ---- 5: the floor of the guest room

/** Up the chimney from the road, with or without something on her head. */
function climb({ to, hop, run, h }) {
  to(70)
  run('', 10)
  for (const col of [73, 70.6, 73, 70.6, 73, 70.6]) hop(col)
  assert.equal(rowOf(h), 22, 'she is at ' + at(h))
}

/** The whole way of the guest room, up to where she stands in it. */
function visit(world, stone) {
  const { h, w, run, to, wait, thing, holds } = world
  const slab = thing('guest')
  to(columnOf(stone) - 0.6)
  run('use', 1)
  assert.ok(holds(stone), `she is at ${at(h)}, the stone at ${at(stone)}`)
  climb(world)
  to(70)
  run('left', 2)
  run('', 10)
  run('use', 1)
  wait(slab, 'lies')
  assert.ok(w.rests(stone.under, slab), 'the stone came down on it: ' + at(stone))
  // Down the chimney again, the stone off the slab, the bell, and up onto it.
  for (let n = 0; n < 12 && rowOf(h) < 34; n++) {
    run('down', 3)
    run('', 50)
    if (n % 2) to(rowOf(h) % 4 ? 70.5 : 72.5)
  }
  return slab
}

test('A stone through the slot brings the floor of the guest room down, and the bell takes her up on it', () => {
  const world = stand(60, 34)
  const { h, w, run, to, over, wait, thing, holds } = world
  const stone = thing('stone-horn')
  const slab = visit(world, stone)
  // Off the slab with it, and on without it.
  if (Math.abs(columnOf(h) - columnOf(stone)) > 1.2) to(columnOf(stone) + (h.x < stone.x ? -1 : 1))
  run('use', 1)
  assert.ok(holds(stone), `she is at ${at(h)}, the stone at ${at(stone)}`)
  to(columnOf(slab) + 5)
  run('', 10)
  run('use', 1)
  assert.ok(!w.carried && !w.rests(stone.under, slab), at(stone))
  over(58.5)
  run('use', 2)
  over(columnOf(slab) - 2)
  assert.ok(w.rests(h.ground, slab), 'she is on it: ' + at(h))
  wait(slab, 'home')
  assert.equal(rowOf(h), 22)
  run('', 30)
  assert.ok(w.found.has('edge/candle'))
  // What was left for her hangs on the wall and lies under the pillow.
  to(66.5)
  run('use', 2)
  assert.ok(w.found.has('page:nell-8'))
  run('', 30)
  run('use', 2)
  run('', 30)
  // Out again: off it once, and it takes her down.
  to(67.6)
  run('', 20)
  to(64.5)
  wait(slab, 'lies')
  assert.equal(rowOf(h), 33)
})

test('With the stone left on it both ride up, and a stone that finds no floor lies on the road', () => {
  const world = stand(60, 34)
  const { h, w, over, run, wait, thing } = world
  const stone = thing('stone-horn')
  const slab = visit(world, stone)
  over(58.5)
  run('use', 2)
  over(columnOf(slab) - 2)
  wait(slab, 'home')
  assert.equal(rowOf(h), 22, at(h))
  assert.equal(rowOf(stone), 22, at(stone))
  assert.ok(w.found.has('edge/candle'))
  const later = stand(60, 34)
  const it = later.thing('stone-horn')
  const floor = later.thing('guest')
  floor.mode = 'gone'
  floor.wait = 99
  Object.assign(floor, { y: floor.y + 2000 })
  later.w.gear.tools.carry.lift(it)
  Object.assign(later.h, place(69, 22), { vx: 0, vy: 0 })
  later.run('left', 2)
  later.run('', 10)
  later.run('use', 1)
  later.run('', 300)
  assert.equal(rowOf(it), 34, at(it))
})

// ---- 6: ballast

/** With the stone in the middle of the slab and herself at its right end, as far as that goes. */
function ballast(world) {
  const { h, run, to, thing, holds } = world
  const [stone, slab] = [thing('stone-porch'), thing('porch')]
  run('use', 1)
  assert.ok(holds(stone), `she is at ${at(h)}, the stone at ${at(stone)}`)
  to(92.3)
  run('', 4)
  run('use', 1)
  run('right+jump', 26)
  run('right', 200, () => h.x > slab.x + slab.w / 2 - 9)
  run('', 1800, () => ['lies', 'gone'].includes(slab.mode))
  return { stone, slab }
}

test('A stone in the middle brings her to the slot in the cliff, and the same stone lets the post go', () => {
  const world = stand(88, 56)
  const { h, w, land, run, to, thing, holds } = world
  const { stone, slab } = ballast(world)
  assert.ok(slab.mode === 'lies' && columnOf(h) > 112 && rowOf(h) === 82, at(h))
  to(columnOf(stone) + 1)
  run('use', 1)
  assert.ok(holds(stone), `she is at ${at(h)}, the stone at ${at(stone)}`)
  to(114.5)
  run('right+use', 1)
  run('', 20)
  assert.ok(w.found.has('edge/wedge'))
  run('', 240)
  assert.ok(w.on(land, 'chute'))
  assert.equal(at(stone), '110.0,89')
  // And she goes the way of all post.
  to(117.5)
  run('', 10)
  assert.equal(w.target(h).label, 'Slide')
  run('use', 2)
  run('', 500, () => !h.ride && h.ground && rowOf(h) >= 88)
  assert.ok(rowOf(h) >= 88 && columnOf(h) < 112, at(h))
  run('', 60)
  to(columnOf(thing('cal-5') ?? { x: place(110, 0).x }) + 0.5)
  run('', 10)
  for (let n = 0; n < 3 && !w.found.has('page:cal-5'); n++) run('use', 2)
  assert.ok(w.found.has('page:cal-5'))
})

test('Alone or with something light she gets no further than the wedge', () => {
  const { h, w, land, run, to, thing } = stand(114, 83)
  const parts = thing('glider-parts')
  to(116)
  run('', 10)
  assert.equal(w.target(h).it.name, 'wedge')
  run('use', 2)
  assert.ok(!w.on(land, 'chute'))
  to(113)
  w.gear.tools.carry.lift(parts)
  run('', 3)
  to(114.5)
  run('right+use', 1)
  run('', 120)
  assert.ok(!w.on(land, 'chute') && !w.found.has('edge/wedge'))
  // Out of the slot she falls to the Shelf.
  to(110)
  run('', 200)
  assert.ok(rowOf(h) >= 88, at(h))
})

test('Once a stone hangs in the rope of the stranger, something as heavy lies where it was', () => {
  const { run, thing } = stand(60, 34, { kept: { hung: 'hp' } })
  run('', 200)
  assert.ok(!thing('stone-horn'))
  const flint = thing('flint-horn')
  assert.equal(flint.weight, 2)
  assert.equal(at(flint), '63.5,34')
})

// ---- left in the middle, saved, and come back

/** The same land out of a save, with her somewhere in it. */
const again = ({ w, land }, col, row) => stand(col, row, { found: [...w.found], kept: { ...land.kept } })

test('What has been understood is still so after a save, and what was only begun begins anew', () => {
  const played = stand(48, 65)
  played.to(70)
  played.run('', 240)
  const heard = again(played, 48, 65)
  assert.ok(heard.w.on(heard.land, 'keys'))
  const notes = []
  heard.w.play = (it, note, how) => how?.name === 'key' && notes.push(note)
  heard.to(70)
  heard.run('', 240)
  // The keys may be played for ever, the closing bars come once.
  assert.deepEqual(notes, [0, 1, 2, 3, 4, 5, 6, 7])

  // Saved while the stone is still on its way down the chute.
  const thrown = stand(88, 56)
  const { stone } = ballast(thrown)
  thrown.to(columnOf(stone) + 1)
  thrown.run('use', 1)
  thrown.to(114.5)
  thrown.run('right+use', 1)
  thrown.run('', 40)
  assert.ok(thrown.w.found.has('edge/wedge') && thrown.w.carried !== stone)
  const later = again(thrown, 115, 83)
  assert.ok(later.w.on(later.land, 'chute'))
  assert.equal(at(later.thing('stone-porch')), '87.5,56')

  const lit = again({ w: { found: ['edge/candle'] }, land: { kept: {} } }, 60, 34)
  assert.equal(lit.thing('guest').mode, 'home')
})

test('The bell sends an empty floor home under the guest room, and it can be brought down again', () => {
  const world = stand(60, 34)
  const { h, w, run, over, wait, thing } = world
  const stone = thing('stone-horn')
  const slab = visit(world, stone)
  over(58.5)
  run('use', 2)
  wait(slab, 'home')
  // The stone went up without her, and before long the floor brings it down again.
  run('', 1800, () => slab.mode === 'lies')
  assert.equal(rowOf(stone), 33, `${at(stone)} ${slab.mode}`)
  assert.equal(rowOf(h), 34, at(h))
})

test('A bell rung while she runs over the keys costs her nothing but the tune', () => {
  const { h, w, land, run, to, wait, thing } = stand(48, 65)
  const bell = thing('keys-bell')
  to(56)
  w.call('bell', bell.x, bell.y, bell, bell.range)
  run('', 400)
  assert.ok(h.ground && !w.rewinding && !w.on(land, 'keys'), at(h))
})

test('Whoever gives the keys up halfway finds them hanging again, bell or no bell', () => {
  const { h, w, land, run, to, wait, thing } = stand(48, 65)
  // As far as the fourth, back over the hole they leave, and up on the left.
  to(60.3)
  run('', 200)
  for (const col of [50.5, 46.5, 49.5]) {
    to(col, '+jump')
    run('', 60)
  }
  run('jump', 60)
  run('', 600)
  assert.ok(!w.rewinding && !w.on(land, 'keys'), at(h))
  for (const key of keys(thing)) wait(key, 'home')
  assert.equal(rowOf(h), 65, at(h))
  to(70)
  run('', 240)
  assert.ok(w.on(land, 'keys'), at(h))
})

test('The goat at its breakfast does not keep her from the stone beside it', () => {
  const { h, w, run } = open('edge', place(85, 56))
  run('', 20)
  run('right', 60, () => h.x >= place(86.4, 0).x)
  run('', 5)
  run('use', 1)
  assert.equal(w.carried?.name, 'stone-porch', at(h))
})
