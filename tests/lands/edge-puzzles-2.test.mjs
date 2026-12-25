import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'

// Puzzles 7 to 12 of the edge, played with keys: as somebody does who has understood, and as somebody who has
// not, or who stops halfway, comes back, or turns round.
const [left, top] = [9680, -1180]
const place = (col, row) => ({ x: left + col * 16 + 8, y: top + row * 16 })
const colOf = (it) => (it.x - left) / 16
const rowOf = (it) => (it.y - top) / 16
const at = (it) => `${colOf(it).toFixed(1)},${rowOf(it).toFixed(1)}`

/** She stands on the ground of a square, with all that belongs to it at its place. `on` signals are kept ones. */
function stand(col, row, { on = [], found = [], ...more } = {}) {
  const names = [...found, ...on.map((name) => 'on:edge/' + name)]
  const world = open('edge', { ...place(col, row), ...more, found: names })
  world.run('', 5)
  Object.assign(world.h, place(col, row), { vx: 0, vy: 0 })
  world.run('', 30)
  return world
}
const again = ({ w, land }, col, row, more) =>
  stand(col, row, { found: [...w.found], kept: { ...land.kept }, ...more })

/** Keeps her so far to the right of the middle of a slab, with the arrow keys and `more`. */
function balance({ h, run }, it, off, steps, until = () => false, more = '') {
  for (let n = 0; n < steps && !until(); n++) {
    const wrong = it.x + off - h.x
    run([Math.abs(wrong) < 3 ? '' : wrong > 0 ? 'right' : 'left', more].join('+'))
  }
}
const resting = (it) => ['lies', 'gone', 'heeds', 'home'].includes(it.mode)
const flown = (it) => () => it.mode !== 'home' && resting(it)

// ---- 7. Wednesday steers

/** From the Porch onto the slab before it, where she stays so far beside its middle. */
function withGoat(off, more) {
  const world = stand(89, 56, more)
  const slab = world.thing('porch')
  balance(world, slab, off, 3000, flown(slab))
  return { ...world, slab, goat: world.thing('wednesday'), rick: world.thing('rick') }
}

test('A little left of the middle the goat takes them both to the hay, eats it, and what lay under it is there', () => {
  for (const off of [-28, -18, -8]) {
    const world = withGoat(off)
    const { w, land, slab, goat, rick, run, thing } = world
    assert.equal(rowOf(slab).toFixed(0), '72', `at ${off}: ${at(slab)}`)
    assert.ok(!thing('stone-hay') && !thing('hay-bell'))
    // She is let eat in peace, and nobody has to wait beside her.
    run('', 1500)
    assert.ok(w.on(land, 'hay') && w.kept(rick), `at ${off}: ${goat.mood} ${rick.left}`)
    assert.ok(thing('stone-hay') && thing('hay-bell'))
    assert.equal(goat.mood, 'stands')
    assert.equal(Math.floor(colOf(goat)), 112)
    // After the next start she still lives there, the hay is gone and the stone is not.
    const next = again(world, 118, 72)
    assert.equal(Math.floor(colOf(next.thing('wednesday'))), 112)
    assert.ok(next.thing('stone-hay') && next.thing('rick').left === 0)
  }
})

test('The goat finds the hay from either end of a slab that lies there', () => {
  for (const side of [-1, 1]) {
    const { w, land, slab, h, run } = withGoat(-18)
    // A step before they come down is enough, and she has changed sides.
    Object.assign(h, { x: slab.x - side * 30, vx: 0 })
    run('', 1500)
    assert.ok(w.on(land, 'hay'), 'with the goat on side ' + side)
  }
})

test('On the right of the middle it goes into the cliff, and the goat is back on the Porch before she is', () => {
  for (const off of [12, 40]) {
    const { w, land, slab, goat, run, h } = withGoat(off)
    assert.ok(rowOf(slab) > 80 && colOf(slab) < 90, at(slab))
    assert.ok(rowOf(h) < 89)
    run('', 700)
    assert.ok(goat.mood === 'stands' && Math.floor(colOf(goat)) === 89, at(goat))
    assert.ok(!w.on(land, 'hay'))
  }
})

test('She changes sides whenever the middle is passed, and whoever gets off again has her home with the slab', () => {
  const world = stand(89, 56)
  const { h, run, thing } = world
  const [slab, goat] = [thing('porch'), thing('wednesday')]
  balance(world, slab, 30, 200)
  assert.ok(goat.mood === 'rides' && goat.x < slab.x)
  balance(world, slab, -30, 150)
  assert.ok(goat.mood === 'rides' && goat.x > slab.x, `${goat.x} ${slab.x}`)
  // Off to the right, into the depth: the goat flies on alone for a while and then finds her own way.
  run('right+jump', 260)
  run('', 2400)
  assert.equal(goat.mood, 'stands')
  assert.ok([89, 112].includes(Math.floor(colOf(goat))), at(goat))
  assert.ok(rowOf(h) < 100 && !h.ride)
})

test('Once she has the rock she only comes over when somebody rings for her on the Porch', () => {
  const { w, h, run, thing } = stand(88, 56, { on: ['hay'] })
  const [slab, goat] = [thing('porch'), thing('wednesday')]
  run('right', 30)
  run('', 200)
  assert.ok(slab.mode === 'flies' && !slab.riders.size)
  Object.assign(h, place(84, 56), { vx: 0, vy: 0 })
  run('', 60)
  run('use', 2)
  run('', 400)
  assert.equal(Math.floor(colOf(goat)), 89, at(goat))
  assert.ok(w.on(goat.land, 'hay'))
})

// ---- 8. Company

test('A slab that has only just caught on the face of the Horn slides off it and goes on', () => {
  for (const off of [-12, -4, 0]) {
    const world = stand(74, 12)
    const it = world.thing('horn')
    balance(world, it, off, 3000, flown(it))
    assert.ok(rowOf(it) > 30, `at ${off}: ${at(it)} ${it.mode}`)
  }
})

/** From the tip of the Horn, always at the right end; a hop after so many seconds, or none. */
function fly(off, every) {
  const world = stand(74, 12)
  const { h, run, thing } = world
  const [slab, birds] = [thing('horn'), thing('company').birds]
  let [since, most] = [0, 0]
  for (let n = 0; n < 3000 && !flown(slab)(); n++) {
    since += 1 / 120
    const wrong = slab.x + off - h.x
    const walk = Math.abs(wrong) < 3 ? '' : wrong > 0 ? 'right' : 'left'
    if (every && since > every && h.ground) {
      run('jump+' + walk)
      since = 0
    } else run(walk)
    most = Math.max(most, birds.filter((one) => one.sits).length)
  }
  return { ...world, slab, birds, most }
}

test('Four swallows on the other end hold the slab of the Horn back, and it comes down on the terrace', () => {
  const { slab, birds, most } = fly(48, 0)
  assert.equal(most, 4)
  assert.equal(at(slab), '117.5,50.0')
  // They are off as soon as it lies.
  assert.ok(!birds.some((one) => one.sits) && !slab.riders.size)
})

test('Whoever hops now and then has nobody on board and gets to the island', () => {
  for (const every of [2.2, 3.9, 4.6]) {
    const { slab, h, run } = fly(48, every)
    assert.ok(colOf(slab) > 146 && rowOf(slab) < 46, `every ${every}: ${at(slab)}`)
    run('right', 80)
    run('', 60)
    assert.equal(h.ground?.kind, 'ground')
    assert.ok(colOf(h) > 150 && rowOf(h) < 46, at(h))
  }
})

// ---- 9. The stranger's bridge

/** She takes a stone up and sets it down where he can see it. */
function gives(col, row, id, more) {
  const world = stand(col, row, more)
  const { w, run, thing } = world
  assert.ok(w.gear.tools.carry.lift(thing(id)))
  run('', 10)
  run('down+use', 4)
  return { ...world, he: thing('stranger') }
}

test('A stone on the Shelf, at the end of the road or on the island is fetched, and hangs in the rope for good', () => {
  for (const [col, row, id, letter] of [
    [86, 88, 'stone-porch', 'p'],
    [94, 34, 'stone-horn', 'h'],
    [160, 44, 'stone-island', 'i'],
  ]) {
    const world = gives(col, row, id)
    const { land, run, thing, he } = world
    const before = land.state.stones
    assert.ok(
      run('', 3600, () => land.kept.hung.includes(letter)),
      `${id}: ${he.mode} ${at(he)}`,
    )
    assert.ok(!thing(id))
    assert.ok(
      run('', 3600, () => land.state.stones === before + 1),
      `${id}: ${he.mode} ${at(he)}`,
    )
    const next = again(world, col, row)
    assert.ok(!next.thing(id) && next.land.kept.hung === letter)
  }
})

test('She may take the stone away again while he comes, or stand in his way, and he waits for her politely', () => {
  const world = gives(86, 88, 'stone-porch')
  const { w, h, land, run, thing, he } = world
  const stone = thing('stone-porch')
  run('', 200)
  assert.equal(he.mode, 'comes')
  assert.ok(w.gear.tools.carry.lift(stone))
  run('', 900)
  assert.ok(!land.kept.hung && w.carried === stone)
  run('down+use', 4)
  // In the middle of his way: he stops before her for as long as she stays.
  Object.assign(h, place(76, 85), { vx: 0, vy: 0 })
  run('', 1500)
  assert.ok(!land.kept.hung && he.mode === 'comes' && he.x < h.x, `${he.mode} ${at(he)}`)
  run('right', 90)
  assert.ok(
    run('', 4800, () => land.kept.hung === 'p'),
    `${he.mode} ${at(he)}`,
  )
})

test('With eight stones in it the bridge can be walked from the road to the island, and that stays so', () => {
  // He has hung one of his own for every time she has come back, three at most.
  const world = stand(94, 34, { kept: { hung: 'hkpyc' } })
  const { w, h, land, run } = world
  assert.ok(!w.on(land, 'bridge'))
  w.visits = () => 4
  run('', 60)
  assert.ok(w.on(land, 'bridge'), String(land.state.stones))
  // A short jump wherever a stone ends, and a long one at the last.
  for (let n = 0; n < 400 && colOf(h) < 151; n++) {
    const x = Math.round(h.x) + 3
    const goesOn =
      w.plane.filled(x, h.y + 2, h.y + 6) ||
      w.boxes.some((b) => b.left <= x && b.right > x && Math.abs(b.top - h.y) < 3)
    if (h.ground && !goesOn) {
      run('right+jump', colOf(h) < 141 ? 6 : 30)
      run('right', 300, () => h.ground)
    }
    run('right', 2)
  }
  run('', 60)
  assert.ok(colOf(h) > 150 && rowOf(h) < 46, at(h))
})

// ---- 10. The third lamp

test('Under each of the five lamps of the old road, whoever lets go falls beside a light and stands on nothing', () => {
  for (const col of [176, 180, 184, 188, 192]) {
    const { h, w, run, thing } = stand(94, 34, { gear: ['handheld'] })
    run('use', 60)
    const { x } = place(col, 34)
    for (let n = 0; n < 2400 && h.x < x - 4; n++) run('use+right')
    assert.ok(h.old && rowOf(h) === 34)
    run('', 700)
    const holder = thing('holder')
    assert.ok(h.ground === holder && w.kept(holder), `${col}: ${at(h)}`)
  }
})

/** From a stone of the far walk into the gap beside it. */
const steps = (run, h) => run('right', 200, () => h.x > place(179, 0).x + 2)

test('Without the handheld a step beside the far walk does the same, and nothing brings her back from there', () => {
  const { h, run, thing } = stand(178, 46)
  steps(run, h)
  run('', 500)
  assert.ok(h.ground === thing('holder'), at(h))
  const { x, y } = h
  run('', 240)
  assert.ok(h.x === x && Math.abs(h.y - y) < 3)
})

// ---- 11. The landing lights

function evening(more) {
  const world = stand(84, 34, { found: ['item:lens', 'item:coat'], ...more })
  world.run('use', 2)
  world.run('', 420)
  return world
}
/** To Ori with the coat, and with him into the air. */
function boards(world) {
  const { w, h, run, land, thing } = world
  Object.assign(h, place(90, 50), { vx: 0, vy: 0 })
  run('', 60)
  run('use', 2)
  run('', 900)
  assert.ok(w.on(land, 'flies'))
  Object.assign(h, place(117, 50), { vx: 0, vy: 0 })
  run('', 30)
  run('use', 2)
  return thing('glider')
}

test('The evening through the lens lights the lamps on the needle for good, and the glider lands there', () => {
  const world = evening()
  const { w, h, run, land, thing } = world
  assert.ok(w.on(land, 'strip') && thing('strip').lit > 5)
  const glider = boards(world)
  assert.ok(run('', 6000, () => !h.ride))
  assert.ok(glider.at === 'landing' && w.kept(glider))
  run('', 60)
  assert.equal(rowOf(h), 26)
  assert.ok(Math.abs(colOf(h) - 208) < 5, at(h))
  assert.ok(again(world, 94, 34).w.on(land, 'strip'))
  // And home again with it.
  run('use', 2)
  assert.ok(h.ride && run('', 4000, () => !h.ride))
  assert.equal(glider.at, 'house')
  run('', 60)
  assert.equal(rowOf(h), 50)
})

test('Without the lens it takes her to the last step, and whoever jumps off comes down somewhere', () => {
  const far = stand(90, 50, { found: ['item:coat'] })
  const glider = boards(far)
  assert.ok(far.run('', 6000, () => !far.h.ride))
  assert.equal(glider.at, 'step')
  far.run('', 60)
  assert.ok(Math.abs(rowOf(far.h) - 51) < 2, at(far.h))
  for (const after of [200, 900, 1700, 2600, 3200]) {
    const { h, run, ...world } = stand(90, 50, { found: ['item:coat'] })
    const it = boards({ h, run, ...world })
    run('', after)
    run('jump', 2)
    assert.ok(!h.ride)
    run('', 1600)
    assert.ok(h.ground && !h.ride, `${after}: ${at(h)}`)
    assert.ok(run('', 4000, () => it.at === 'house'))
  }
})

test('Before he has his coat back the glider is only to be looked at', () => {
  const { h, w, land, run, thing } = stand(117, 50)
  run('use', 2)
  run('', 60)
  assert.ok(!h.ride && !w.on(land, 'flies') && thing('glider').at === 'house')
})

// ---- 12. Holding

/** From the right end of the slab of the Porch, up into the ring of the pin and to and fro. */
function pulls(world, swings) {
  const { h, w, run, thing } = world
  const [slab, pin] = [thing('porch'), thing('pin')]
  const { cable } = w.gear.tools
  for (let n = 0; n < 3000 && cable.hanging !== pin; n++) {
    const near = Math.abs(h.x - pin.x) < 60 && n % 5 === 0
    run(near ? 'up+use' : h.x < slab.x + 40 ? 'right' : '')
  }
  assert.ok(cable.hanging === pin, at(h))
  for (let n = 0; n < 3000 && cable.hanging === pin && pin.halves < swings * 2; n++)
    run(h.vx > 8 ? 'right' : h.vx < -8 ? 'left' : h.x > pin.x ? 'left' : 'right')
  return pin
}

test('Four swings on the cable take the pin out, and she comes down in one piece', () => {
  const world = stand(89, 56, { gear: ['cable'], on: ['hay'] })
  const { h, w, land, run } = world
  const pin = pulls(world, 4)
  run('', 120)
  assert.ok(pin.fallen && w.on(land, 'pin') && w.kept(pin))
  run('', 600)
  assert.ok(h.ground && rowOf(h) < 97, at(h))
  const next = again(world, 105, 88)
  assert.ok(next.thing('pin').fallen && next.w.on(next.land, 'pin'))
})

test('Whoever lets go after two swings finds it half out later, and hanging still does nothing', () => {
  const world = stand(89, 56, { gear: ['cable'], on: ['hay'] })
  const { w, land, run } = world
  const pin = pulls(world, 2)
  assert.equal(pin.halves, 4)
  run('jump', 4)
  run('', 900)
  assert.ok(pin.out > 0 && !pin.fallen && !w.on(land, 'pin'))
})

/** She sits at the outer end of the house until it is down on the needle or gone. */
function leaves(more) {
  const world = stand(122, 50, { on: ['pin'], ...more })
  const house = world.thing('house')
  world.run('down', 2400, flown(house))
  return { ...world, house }
}
const under = ({ h, run, house }) => {
  run('left', 600, () => h.x < house.x + 60)
  run('', 900, () => house.stays)
}

test('Nobody sits, or somebody sits elsewhere, or the pin is in: the house stays', () => {
  for (const [col, keys, on] of [
    [122, '', ['pin']],
    [116, 'down', ['pin']],
    [101, 'down', ['pin']],
    [122, 'down', []],
  ]) {
    const { run, thing } = stand(col, 50, { on })
    run(keys, 900)
    assert.equal(thing('house').mode, 'home')
  }
})

test('It comes down on the needle, waits for her to get up from under the island, and then holds it', () => {
  const world = leaves()
  const { h, w, land, run, house, thing } = world
  const stone = thing('stone-chair')
  assert.ok(house.mode === 'lies' && Math.round(rowOf(house)) === 61, at(house))
  // Sitting on where the island has to go: it does not squeeze her.
  run('down', 900)
  assert.ok(!house.stays && !w.on(land, 'held') && h.ground)
  under(world)
  assert.ok(house.stays && w.on(land, 'held'))
  run('', 12)
  assert.ok(!thing('fold'))
  assert.ok(w.rests(stone.under, house), at(stone))
  // It settles, waits to be sure, and goes.
  assert.ok(!w.on(land, 'free'))
  run('', 800)
  assert.ok(w.on(land, 'free') && !thing('holder').kind.floor(thing('holder'), thing('holder').x))
  // No bell takes the house back now.
  const { x } = house
  w.call('bell', house.x, house.y, null, 400)
  run('', 400)
  assert.ok(house.x === x && house.mode === 'lies')
})

test('After the next start the house stands where it stood, and one can live there', () => {
  const world = leaves()
  under(world)
  world.run('', 60)
  // Saved before anybody down there had left.
  const { h, w, land, run, thing } = again(world, 140, 60)
  const house = thing('house')
  assert.ok(house.stays && house.mode === 'lies' && Math.round(rowOf(house)) === 61, at(house))
  assert.ok(Math.abs((house.x + house.w / 2 - left) / 16 - 153) < 0.4)
  assert.ok(w.on(land, 'free') && !thing('fold'))
  assert.ok(h.ground === house, at(h))
  run('left', 300)
  run('', 200)
  assert.ok(h.ground, at(h))
})

test('Too short, and it lies on the rock with the hay; any bell takes it home with her and what it found', () => {
  const short = stand(122, 50, { on: ['pin'] })
  const house = short.thing('house')
  short.run('down', 600, () => house.mode === 'flies')
  balance(short, house, 0, 6000, flown(house))
  assert.ok(house.mode === 'lies' && rowOf(house) > 70, at(house))
  assert.ok(!short.w.on(short.land, 'held'))
  short.w.call('bell', house.x, house.y, null, 400)
  assert.ok(
    short.run('', 7000, () => house.mode === 'home'),
    house.mode,
  )
  short.run('', 30)
  assert.ok(short.h.ground && Math.round(rowOf(short.h)) === 50, at(short.h))

  const rung = leaves()
  rung.w.call('bell', rung.house.x, rung.house.y, null, 400)
  assert.ok(rung.run('', 4000, () => rung.house.mode === 'home'))
  assert.equal(Math.round(rowOf(rung.h)), 50)
  // The stone from the needle stands on the terrace now, and the house still goes where she leans.
  rung.run('', 30)
  assert.ok(rung.w.rests(rung.thing('stone-chair').under, rung.house))
  balance(rung, rung.house, 190, 200)
  rung.run('down', 3000, flown(rung.house))
  assert.ok(rung.house.mode === 'lies' && Math.round(rowOf(rung.house)) === 61, at(rung.house))
})

test('A game begun again on the needle finds the house at home and everything as it was before', () => {
  const world = leaves()
  const next = again(world, 122, 50)
  assert.equal(next.thing('house').mode, 'home')
  assert.equal(at(next.thing('stone-chair')), '138.5,61.0')
  next.run('down', 2400, flown(next.thing('house')))
  under({ ...next, house: next.thing('house') })
  assert.ok(next.thing('house').stays)
})

test('From then on whoever falls is caught and carried up to where she last stood', () => {
  const { h, run, thing } = stand(178, 46, { on: ['held', 'free'] })
  steps(run, h)
  assert.ok(run('', 1200, () => !!h.ride))
  // Four seconds, and no key takes her off.
  run('right+jump', 240)
  assert.ok(h.ride)
  assert.ok(run('', 400, () => !h.ride))
  run('', 60)
  assert.ok(Math.abs(rowOf(h) - 46) < 1 && Math.abs(colOf(h) - 179) < 1 && h.ground, at(h))
  assert.ok(thing('holder').away)
})
