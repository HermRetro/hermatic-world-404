import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'

const [left, top] = [-8400, -316]
const place = (col, row) => ({ x: left + col * 16 + 8, y: top + row * 16 })
const colOf = (x) => (x - left) / 16
const rowOf = (y) => (y - top) / 16

/** She stands on the floor of a row, the land has settled, and the sky is as asked. */
function stand(col, row, { sky = 'clear', hour = null, ...more } = {}) {
  const world = open('marsh', { ...place(col, row), ...more })
  const { h, w, run } = world
  w.sky.setWeather(sky, 9999)
  if (hour !== null) w.sky.setHour(hour)
  run('', 20)
  Object.assign(h, place(col, row), { vx: 0, vy: 0 })
  run('', 460)
  world.where = () => `${colOf(h.x).toFixed(1)}, ${rowOf(h.y).toFixed(1)}`
  world.dry = () => !h.swimming && !!h.ground && rowOf(h.y) < 30
  return world
}

// ---- puzzle 3, the other boards

test('In fog the hidden boards bear her, and the ones over the gap do not', () => {
  for (const [from, to] of [
    [189.5, 180],
    [170, 161],
  ]) {
    const { h, run, dry, where, thing } = stand(from, 28, { sky: 'fog' })
    assert.ok(thing(from > 180 ? 'boards-east' : 'boards-west').seen < 0.1, 'they are not to be seen')
    run('left', 300, () => colOf(h.x) < to)
    assert.ok(dry() && Math.abs(rowOf(h.y) - 28) < 0.1, 'she is at ' + where())
  }
  const { h, run, thing, where } = stand(193, 28, { sky: 'fog' })
  const boards = thing('boards-of-fog')
  assert.ok(boards.seen > 0.9)
  run('right', 160, () => h.swimming)
  assert.ok(h.swimming, 'she is at ' + where())
  assert.ok(boards.touched, 'they turned to mist')
  // Out again by herself, and they are back once she is gone.
  run('left', 10)
  for (let n = 0; n < 12 && (h.swimming || !h.ground); n++) run('left+jump', 40)
  run('left', 90)
  run('', 500)
  assert.ok(!boards.touched && boards.seen > 0.9, 'back again, she is at ' + where())
})

test('In clear weather there is nothing false, and the crossing is a walk with one jump', () => {
  const { h, run, dry, thing, where } = stand(206, 28)
  assert.equal(thing('boards-of-fog').seen, 0)
  run('left', 200, () => colOf(h.x) < 204.4)
  run('left+jump', 90, () => !!h.ground && h.vy >= 0 && colOf(h.x) < 197)
  assert.ok(dry(), where())
  run('left', 500, () => colOf(h.x) < 161)
  assert.ok(dry() && colOf(h.x) < 161, where())
})

test('When the fog lifts she still stands on what is there, and falls only from what is not', () => {
  const { h, w, run, land, dry, where, thing } = stand(184, 28, { sky: 'fog' })
  w.sky.setWeather('clear', 900)
  run('', 900)
  assert.ok(dry(), where())
  // Without a reflection what is not there bears her as well.
  land.state.unmirrored = true
  w.sky.setWeather('fog', 900)
  run('', 900)
  run('right', 400, () => colOf(h.x) > 199)
  assert.ok(dry(), 'on the false boards, she is at ' + where())
  w.sky.setWeather('clear', 900)
  run('', 1200)
  assert.ok(rowOf(h.y) > 29 && !thing('boards-of-fog').bears, 'down at the lake, she is at ' + where())
})

test('The false stair leads up to the top of the fog for somebody without a reflection, and for nobody else', () => {
  for (const bare of [true, false]) {
    const { h, run, land, where } = stand(182.6, 28, { sky: 'fog' })
    land.state.unmirrored = bare
    run('', 60)
    for (const [keys, ticks] of [
      ['jump', 60],
      ['', 30],
      ['right', 6],
      ['right+jump', 40],
      ['', 60],
    ])
      run(keys, ticks)
    if (!bare) assert.ok(rowOf(h.y) > 27, where())
    else assert.ok(rowOf(h.y) < 23, where())
  }
})

// ---- puzzle 2, the gentlemen hold

test('Only the pads with a frog on them hold', () => {
  for (const [name, holds] of [
    ['pad-small', true],
    ['pad-middle', true],
    ['pad-1', false],
    ['pad-2', false],
    ['pad-3', false],
  ]) {
    const { h, run, thing, where } = stand(318, 28)
    const pad = thing(name)
    Object.assign(h, { x: pad.x + 6, y: pad.y - 20, vx: 0, vy: 0 })
    run('', 400)
    assert.equal(!h.swimming, holds, `${name}, she is at ${where()}`)
  }
})

test('From the boards over the two gentlemen to the stump, by keys', () => {
  const { h, run, where } = stand(319, 28)
  const land = () => !!h.ground
  run('left', 20, () => colOf(h.x) < 318.5)
  run('left+jump', 60, () => land() && h.vy >= 0 && colOf(h.x) < 316)
  run('', 40)
  assert.ok(
    colOf(h.x) > 311.5 && colOf(h.x) < 315.2 && rowOf(h.y) > 29,
    'on the pad of Small: ' + where(),
  )
  run('left', 30, () => colOf(h.x) < 312.4)
  run('left+jump', 48)
  run('', 60)
  assert.ok(
    colOf(h.x) > 305.5 && colOf(h.x) < 309.2 && rowOf(h.y) > 29,
    'on the pad of Middle: ' + where(),
  )
  run('left', 30, () => colOf(h.x) < 306.4)
  run('left+jump', 90, () => land() && colOf(h.x) < 303)
  assert.ok(colOf(h.x) < 303, 'on the stump, or thrown by Big: ' + where())
  run('left', 200)
  run('', 200)
  assert.ok(!h.swimming, where())
})

test('The toad throws her up to the high channel', () => {
  const { h, run, thing, where } = stand(299.4, 28)
  const big = thing('big')
  Object.assign(h, { x: big.x, y: big.y - 50, vx: 0, vy: 0 })
  let high = h.y
  run('', 170, () => ((high = Math.min(high, h.y)), false))
  assert.ok(rowOf(high) < 20.6, 'so high: ' + rowOf(high))
  Object.assign(h, { x: big.x, y: big.y - 50, vx: 0, vy: 0 })
  run('', 40)
  run('left', 200, () => !!h.ground && h.ground !== big)
  assert.ok(Math.abs(rowOf(h.y) - 21) < 0.2, 'she is at ' + where())
})

// ---- puzzle 5, order, please

/** She pokes the frogs in this order, wherever they are; what counts is the choir's ear. */
function order(world, names, pause = 90) {
  const { w, run, thing } = world
  for (const name of names) {
    w.operate(thing(name))
    run('', pause)
  }
  run('', 460)
}

test('Small, Small, Big brings rain, and the other two songs fog and clear weather', () => {
  const world = stand(311, 26, { sky: 'wind' })
  const { w, land } = world
  Object.assign(world.h, place(318.5, 28))
  order(world, ['small', 'small', 'big'])
  assert.equal(w.weather(), 'rain')
  assert.equal(land.kept.concert, 1)
  order(world, ['big', 'middle', 'small'])
  assert.equal(w.weather(), 'fog')
  order(world, ['small', 'middle', 'big'])
  assert.equal(w.weather(), 'clear')
  order(world, ['small', 'small', 'small'])
  assert.equal(w.weather(), 'clear')
  // Too slow is no song at all.
  order(world, ['small', 'small', 'big'], 420)
  assert.equal(w.weather(), 'clear')
})

/** From where she stands to the pad or the stump of one of them, by jumps, and E as soon as he is in reach. */
function hopTo(world, name) {
  const { h, w, run, thing, where } = world
  const to = thing(name)
  const near = () => w.target(h)?.it === to
  for (let n = 0; n < 8 && !near(); n++) {
    const way = to.x < h.x ? 'left' : 'right'
    const edges = way === 'left' ? [312.3, 306.3] : [301.2, 308.2]
    const past = (col) => (way === 'left' ? colOf(h.x) < col : colOf(h.x) > col)
    const edge = edges.find((col) => !past(col))
    if (edge !== undefined) run(way, 60, () => past(edge) || near())
    if (!near()) run(way + '+jump', 90, () => near() || (!!h.ground && h.vy >= 0))
  }
  assert.ok(near(), `at ${name}, she is at ${where()}`)
  run('use', 1)
}

test('Every song can be played by jumping from frog to frog in time', () => {
  const songs = [
    ['rain', 'small', 'small', 'big'],
    ['fog', 'big', 'middle', 'small'],
    ['clear', 'small', 'middle', 'big'],
  ]
  for (const [sky, ...names] of songs) {
    const world = stand(names[0] === 'big' ? 300 : 313, 28, { sky: 'wind' })
    const { run, w } = world
    for (const name of names) {
      hopTo(world, name)
      run('', 40)
    }
    run('', 1200, () => w.weather() === sky)
    assert.equal(w.weather(), sky)
  }
})

test('Rain they have ordered opens the drain, and at the end of the cellar a piece of it can be taken', () => {
  const world = stand(313, 28, { sky: 'wind' })
  const { h, w, run, where } = world
  for (const name of ['small', 'small', 'big']) {
    hopTo(world, name)
    run('', 40)
  }
  Object.assign(h, place(285, 28), { vx: 0, vy: 0 })
  run('', 1500)
  run('down', 8)
  run('', 240)
  assert.ok(rowOf(h.y) > 29, 'through the grating: ' + where())
  for (let n = 0; n < 12 && rowOf(h.y) < 48; n++) {
    run('down', 8)
    run(n % 2 ? 'left' : 'right', 60)
  }
  for (let n = 0; n < 12 && colOf(h.x) < 312; n++)
    run(n % 2 ? 'right+jump' : 'right', 120, () => colOf(h.x) > 312)
  run('', 60)
  run('use', 1)
  assert.ok(w.found.has('sky:rain'), 'she is at ' + where())
})

// ---- puzzle 1, the nice light

test('The nice light ends over the pool, and the other one goes on to the frogs', () => {
  const { h, run, thing, where } = stand(338, 28, { sky: 'fog' })
  const [nice, other, frog] = ['nice-light', 'other-light', 'audience'].map(thing)
  assert.ok(nice.shine > 0.9 && nice.twin === false, 'it is there and has no picture')
  assert.ok(colOf(nice.x) < 333, 'it has gone ahead')
  run('left', 500, () => h.swimming)
  assert.ok(h.swimming && colOf(h.x) > 319, 'she is at ' + where())
  run('', 30)
  assert.ok(frog.away > 0, 'the frog has seen it')
  run('', 160)
  assert.equal(frog.dir, 1, 'and looks elsewhere')
  // Out again, and the honest one waits. It is dry all the way to the hall.
  for (let n = 0; n < 10 && (h.swimming || !h.ground); n++) run('left+jump', 40)
  run('left', 300, () => colOf(h.x) < 318.6)
  run('', 120)
  assert.ok(colOf(other.x) < 316 && other.shine > 0.9, 'it leads on: ' + colOf(other.x))
  assert.ok(!h.swimming, where())
})

test('Nobody who carries fire is led, and in clear daylight there are no lights at all', () => {
  const day = stand(334, 28, { hour: 12 })
  assert.equal(day.thing('nice-light').shine, 0)
  const { h, w, run, thing } = stand(338, 28, { sky: 'fog', gear: ['stick'] })
  w.gear.tools.stick.take(60)
  const from = thing('nice-light').x
  run('', 30)
  run('left', 60)
  assert.ok(Math.abs(thing('nice-light').x - from) < 60 && h.ground)
})

// ---- puzzle 6, the light that is shy

/** Down the ghost train with the light behind her: the road, the slope, the drop, the hall. */
function lead(world, { turnAt = null, stops = true } = {}) {
  const { h, run, thing } = world
  const light = thing('shy-light')
  run('left', 200, () => colOf(h.x) < 151.4)
  run('left+jump', 60, () => h.ground && colOf(h.x) < 148)
  run('left', 80, () => colOf(h.x) < 138)
  if (stops) run('', 60)
  run('left', 900, () => {
    if (turnAt && colOf(h.x) < turnAt) return true
    return colOf(h.x) < 113.4
  })
  if (turnAt) return light
  run('left', 40, () => colOf(h.x) < 111.9)
  run('', 80, () => !!h.ground)
  run('left', 30, () => !h.ground || colOf(h.x) < 111.3)
  run('', 200, () => !!h.ground && rowOf(h.y) > 55)
  return light
}

test('Whoever never looks round brings the light to the lamp at the far end', () => {
  const world = stand(160, 28, { hour: 22 })
  const { h, run, thing, land, where } = world
  const light = lead(world)
  assert.equal(
    light.shy.mood,
    'follow',
    `she is at ${where()}, it at ${colOf(light.x)}, ${rowOf(light.y)}`,
  )
  assert.ok(rowOf(h.y) > 55, where())
  for (let n = 0; n < 30 && colOf(h.x) < 134; n++) {
    run('right', 40, () => colOf(h.x) > 134)
    run('right+jump', 30, () => colOf(h.x) > 134)
  }
  run('', 240)
  assert.ok(world.w.on(land, 'train'), `it is ${light.shy.mood}, she at ${where()}`)
  assert.equal(light.shy.mood, 'in')
  assert.ok(thing('ghost-train'))
})

test('Whoever only runs past the light on the way down does not have it behind her', () => {
  const world = stand(160, 28, { hour: 22 })
  assert.equal(lead(world, { stops: false }).shy.mood, 'home')
})

test('Whoever looks round is alone, and the light is back before the mouth', () => {
  const world = stand(160, 28, { hour: 22 })
  const { run, w, land } = world
  const light = lead(world, { turnAt: 124 })
  assert.equal(light.shy.mood, 'follow')
  run('right', 70)
  assert.notEqual(light.shy.mood, 'follow')
  run('', 200)
  assert.ok(light.shy.mood === 'home' && Math.abs(colOf(light.x) - 144) < 3)
  assert.ok(!w.on(land, 'train'))
})

test('Out of the drop again with ordinary jumps, and up through the boards of the cloakroom as well', () => {
  const { h, run, where } = stand(116, 56, { hour: 12 })
  run('left', 60, () => colOf(h.x) < 112.8)
  run('', 10)
  for (const row of [53, 50, 47]) {
    run('jump', 60, () => h.ground && h.vy >= 0 && rowOf(h.y) < row + 0.2)
    run('', 12)
    assert.ok(Math.abs(rowOf(h.y) - row) < 0.2, `row ${row}, she is at ${where()}`)
  }
  run('right+jump', 60, () => h.ground && h.vy >= 0 && rowOf(h.y) < 44.4)
  run('right', 200, () => colOf(h.x) > 134)
  assert.ok(rowOf(h.y) < 29, where())
})

// ---- puzzle 8, the house that is only in the water

test('Four steps of nothing lead up to a door, and whoever knocks has a house', () => {
  const { h, w, run, land, where, thing } = stand(86, 28, { sky: 'fog' })
  run('right', 60, () => colOf(h.x) > 86.6)
  run('', 20)
  // A small hop onto what the water shows, and then one step after the other.
  run('right+jump', 9)
  run('right', 9)
  run('', 60)
  assert.ok(h.ground === thing('unseen-house') && rowOf(h.y) < 27.1, 'on a step: ' + where())
  for (let n = 0; n < 6 && rowOf(h.y) > 24.1; n++) {
    run('right+jump', 9)
    run('right', 5)
    run('', 60)
  }
  assert.ok(Math.abs(rowOf(h.y) - 24) < 0.1, 'before the door: ' + where())
  run('right', 60)
  assert.ok(colOf(h.x) < 92, 'a wall nobody sees: ' + where())
  assert.equal(w.on(land, 'house'), false)
  run('use', 1)
  run('', 300)
  assert.ok(w.on(land, 'house') && land.kept.house, 'the door has opened')
  assert.ok(w.kept(thing('house-door')))
  run('right', 200)
  assert.ok(colOf(h.x) > 93 && Math.abs(rowOf(h.y) - 24) < 0.1, 'she is in the hall: ' + where())
})

test('Under the unseen floor the road goes on, and a jump there only bumps her head', () => {
  const { h, w, run, land, where } = stand(114, 28, { hour: 12 })
  run('left', 700, () => colOf(h.x) < 100)
  const from = h.y
  let high = from
  run('jump', 60, () => ((high = Math.min(high, h.y)), false))
  assert.ok(high > from - 48 + 34 - 16, 'she cannot get through: ' + rowOf(high))
  run('left', 600, () => colOf(h.x) < 82)
  assert.ok(colOf(h.x) < 82 && !h.swimming, where())
  assert.ok(!w.on(land, 'house'))
})

test('The far house stays on the side she is not going to, and is gone after the knock', () => {
  const { h, run, land, where } = stand(211, 28, { sky: 'fog' })
  const far = land.state.farHouse
  run('left', 60)
  run('', 600)
  assert.ok(far.shown > 0.9 && far.side === 1, where())
  run('right', 60)
  run('', 400)
  assert.equal(far.side, -1)
  assert.ok(far.shown > 0.9)
  land.kept.house = true
  run('', 300)
  assert.equal(far.shown, 0)
})

// ---- puzzle 7, lights out

/** From the boards at the slip into the boat, and out to a column of the lake. */
function embark(world, col) {
  const { h, run, thing } = world
  const boat = thing('reed-boat')
  run('left', 60, () => h.x < boat.x + 8)
  run('use', 1)
  run('', 60)
  assert.ok(boat.trip && h.ride === boat.trip, 'she is in the boat')
  run('', 1500, () => colOf(boat.x) < col)
  return boat
}

test('By lamplight the boat goes along before the pier, and back, and sets her down at both ends', () => {
  const world = stand(237, 28, { hour: 22 })
  const { h, run, dry, where, thing } = world
  const boat = embark(world, 212)
  run('', 240)
  assert.ok(!h.ride && dry() && Math.abs(colOf(h.x) - 211) < 1, where())
  run('use', 1)
  run('', 2400, () => !h.ride)
  run('', 60)
  assert.ok(dry() && colOf(h.x) > 233, where())
  assert.equal(thing('reed-boat'), boat)
})

test('Lamp out in the middle of the lake, hands off: three lights take her down and up into the cave', () => {
  const world = stand(237, 28, { hour: 22 })
  const { h, w, run, where, land } = world
  const boat = embark(world, 229)
  assert.equal(h.ride.prompt(), 'Put out')
  run('use', 1)
  assert.equal(boat.lit, false)
  run('', 900, () => boat.mode === 'under')
  assert.equal(boat.mode, 'under', `${boat.helped} at ${colOf(boat.x)}`)
  run('', 2400, () => !h.ride)
  run('', 60)
  assert.ok(Math.abs(rowOf(h.y) - 48) < 0.2 && colOf(h.x) > 256, where())
  assert.ok(w.on(land, 'towed'))
  run('', 900)
  assert.equal(boat.mode, 'lake', 'the boat is back at its slip')
})

test('With hands on it, by day, or too far out nobody comes, and the lamp is lit again by itself', () => {
  for (const [hour, col, keys] of [
    [22, 230, 'right'],
    [12, 228, ''],
    [22, 213.5, ''],
  ]) {
    const world = stand(237, 28, { hour })
    const { run, h } = world
    const boat = embark(world, col)
    run('use', 1)
    run(keys, 200)
    assert.ok(boat.mode === 'lake' && boat.helped < 1, `${hour} h, column ${col}`)
    run('', keys ? 1 : 1000)
    if (!keys) assert.ok(boat.lit)
    assert.ok(h.ride || !h.swimming)
  }
})

test('A jump leaves the boat anywhere, also under water, and it is found at the slip again', () => {
  const world = stand(237, 28, { hour: 22 })
  const { h, run, thing } = world
  const boat = embark(world, 230)
  run('use', 1)
  run('', 900, () => boat.mode === 'under')
  run('', 300)
  run('jump', 1)
  assert.ok(!h.ride)
  run('', 700)
  assert.ok(boat.mode === 'lake' && Math.abs(colOf(boat.x) - 234) < 0.5 && !thing('reed-boat').trip)
  assert.ok(h.swimming)
})

// ---- puzzle 4, the collector

const heldBy = (one) => one.land.state.holders?.get(one)
/** In fog on the long pier, with the heron already knowing her. */
function inFog(col = 209, more = {}) {
  const { kept = {}, ...rest } = more
  return stand(col, 28, { sky: 'fog', kept: { stilt: 1, ...kept }, ...rest })
}
/** She stands and waits until she has been put into the nest. */
function toNest({ h, run, where, thing }) {
  run('', 4200, () => !!h.ride)
  assert.ok(h.ride, `${thing('stilt').phase}, she is at ${where()}`)
  run('', 3000, () => !h.ride)
  run('', 30)
  assert.ok(
    Math.abs(rowOf(h.y) - 9) < 0.1 && Math.abs(colOf(h.x) - 227.5) < 1,
    'in the nest: ' + where(),
  )
}
const walk = ({ h, run }, col, ticks = 900) => {
  const way = colOf(h.x) < col ? 'right' : 'left'
  run(way, ticks, () => (way === 'right' ? colOf(h.x) >= col : colOf(h.x) <= col))
  run('', 10)
}

test('The heron looks at her once and only then takes her to the nest, whence she can jump down', () => {
  const world = stand(209, 28, { sky: 'fog' })
  const { h, w, run, land, where, thing } = world
  const heron = thing('stilt')
  run('', 4000, () => heron.phase === 'look')
  assert.equal(heron.phase, 'look')
  run('', 700, () => heron.phase !== 'look')
  assert.ok(!h.ride && land.kept.stilt === 1, 'the first time she only looks')
  toNest(world)
  assert.equal(w.on(land, 'nest'), true)
  // She is one of the things that lie there now, and is left in peace.
  run('', 2400)
  assert.ok(!h.ride && rowOf(h.y) < 9.1, where())
  run('left', 40)
  run('left+jump', 30)
  run('left', 400, () => rowOf(h.y) < 9 && colOf(h.x) < 217)
  run('left+jump', 60)
  run('left', 200, () => rowOf(h.y) > 25)
  assert.ok(rowOf(h.y) > 20, 'down again: ' + where())
})

test('Whoever sits, carries reeds or has no reflection is not worth tidying away', () => {
  const taken = (world, keys = '') => world.run(keys, 3600, () => !!world.h.ride)
  assert.equal(taken(inFog(), 'down'), false, 'sitting')
  const reeds = inFog(236)
  reeds.w.gear.tools.carry.lift(reeds.thing('reeds-east'))
  walk(reeds, 226)
  assert.equal(reeds.w.carried?.what, 'reeds')
  assert.equal(taken(reeds), false, 'as a tussock')
  const bare = inFog()
  bare.land.state.unmirrored = true
  assert.equal(taken(bare), false, 'without a reflection')
  const clear = stand(209, 28, { kept: { stilt: 1 } })
  assert.equal(taken(clear), false, 'in clear weather')
  assert.equal(taken(inFog(177)), false, 'inside the Needle')
  assert.equal(taken(inFog(150)), false, 'under the belfry')
})

test('Whoever sits down while the eye is on her is a tussock at once, and whoever struggles is let go', () => {
  const world = inFog()
  const { h, run, thing, where, dry } = world
  const heron = thing('stilt')
  run('', 4000, () => heron.phase === 'look')
  run('', 200)
  run('down', 60)
  assert.equal(heron.phase, 'puzzle')
  assert.ok(!h.ride && dry(), where())
  // She gets up, is taken, and does not care for it.
  run('right', 10)
  run('', 4000, () => !!h.ride)
  run('', 200)
  assert.ok(h.ride)
  run('jump', 2)
  assert.ok(!h.ride && heron.full === null)
  run('', 300)
  assert.ok(rowOf(h.y) > 20, 'she is down again: ' + where())
})

test('What is taken out of the nest is fetched back, from her head and from the bed of the lake', () => {
  const world = inFog()
  const { h, w, run, land, thing } = world
  toNest(world)
  const clapper = thing('clapper')
  walk(world, 219.5)
  run('use', 1)
  run('', 30)
  assert.ok(w.carried === clapper, 'she has it')
  run('', 200)
  assert.ok(w.carried === clapper, 'in the nest nobody minds')
  // By some way down to the pier, still in fog.
  Object.assign(h, place(209, 28), { vx: 0, vy: 0, trail: [] })
  run('', 4000, () => w.carried !== clapper)
  assert.ok(w.carried === null && !h.ride)
  run('', 3000, () => rowOf(clapper.y) < 10 && !heldBy(clapper))
  assert.ok(Math.abs(colOf(clapper.x) - 219.5) < 0.6 && rowOf(clapper.y) < 9.6, 'back in its hollow')
  // Into the lake with it.
  Object.assign(clapper, { x: place(209, 0).x, y: place(0, 40).y, under: null })
  run('down', 6000, () => rowOf(clapper.y) < 10 && !heldBy(clapper))
  assert.ok(rowOf(clapper.y) < 9.6 && Math.abs(colOf(clapper.x) - 219.5) < 0.6, 'and again')
  // And while she is far away nobody sees how it gets back.
  Object.assign(clapper, { x: place(150, 0).x, y: place(0, 28).y, under: null })
  Object.assign(h, place(320, 28), { vx: 0, vy: 0, trail: [] })
  run('', 400)
  assert.ok(rowOf(clapper.y) < 9.6)
  assert.equal(land.kept.bow, 0)
})

test('With something else in its place the clapper is hers, the heron bows, and both are remembered', () => {
  const world = inFog(236)
  const { h, w, run, land, thing } = world
  const [clapper, scraper] = [thing('clapper'), thing('boot-scraper')]
  w.gear.tools.carry.lift(scraper)
  walk(world, 226)
  toNest(world)
  assert.ok(w.carried === scraper, 'it came along on her head')
  // First the place has to be free.
  run('down+use', 2)
  run('', 60)
  walk(world, 219.5)
  run('use', 1)
  assert.ok(w.carried === clapper)
  walk(world, 222)
  run('down+use', 2)
  run('', 60)
  walk(world, 227)
  run('use', 1)
  assert.ok(w.carried === scraper, 'the scraper again: ' + w.carried?.name)
  walk(world, 219.5)
  run('use', 1)
  run('', 20)
  assert.ok(heldBy(scraper) === thing('hollow-clapper'), 'it lies in the hollow')
  assert.equal(land.kept.bow, 1)
  walk(world, 222)
  run('use', 1)
  assert.ok(w.carried === clapper)
  Object.assign(h, place(209, 28), { vx: 0, vy: 0, trail: [] })
  thing('stilt').sated = 9999
  run('', 3000)
  assert.ok(w.carried === clapper, 'nobody wants it back')
  run('down+use', 2)
  run('', 200)
  const lies = [clapper.x, clapper.y]
  // On a clear day she bows to whoever comes past where she stands.
  w.sky.setWeather('clear', 9999)
  run('', 900)
  Object.assign(h, place(193, 28), { vx: 0, vy: 0, trail: [] })
  run('', 6000, () => land.kept.bow === 2)
  assert.ok(land.kept.bow === 2 && w.on(land, 'trade'))
  // The next game.
  const next = open('marsh', { ...place(209, 28), found: [...w.found], kept: { ...land.kept } })
  next.run('', 60)
  const again = next.thing('clapper')
  assert.ok(Math.abs(again.x - lies[0]) < 2 && Math.abs(again.y - lies[1]) < 2)
  assert.ok(heldBy(next.thing('boot-scraper')) === next.thing('hollow-clapper'))
})

test('When the fog lifts while she hangs in the air she still gets to the nest, and a new game begins without', () => {
  const world = inFog()
  const { h, w, run, thing, where } = world
  run('', 4200, () => !!h.ride)
  run('', 60)
  w.sky.setWeather('clear', 9999)
  run('', 3000, () => !h.ride)
  assert.ok(rowOf(h.y) < 9.2, where())
  run('', 6000)
  assert.ok(thing('stilt').at === 1 && thing('stilt').phase === 'rest', 'she stands where she belongs')
})

test('The clapper goes from the pier over the gap to the belfry on her head, and into the bell', () => {
  const { x, y } = place(209, 28)
  const world = stand(209, 28, {
    found: ['marsh/hollow-clapper'],
    kept: { stilt: 1, bow: 2, bell: 2, out: `clapper:${x}:${y}` },
  })
  const { h, w, run, land, where, thing } = world
  run('use', 1)
  run('', 20)
  assert.ok(w.carried === thing('clapper'), 'it lay where she had put it down')
  run('left', 200, () => colOf(h.x) < 204.4)
  run('left+jump', 90, () => !!h.ground && h.vy >= 0)
  for (let n = 0; n < 40 && colOf(h.x) > 147.8; n++) {
    run('left', 60, () => colOf(h.x) < 147.8)
    if (h.swimming || Math.abs(h.vx) < 5) run('left+jump', 30)
  }
  assert.ok(w.carried === thing('clapper'), 'still on her head at ' + where())
  run('', 30)
  run('use', 2)
  assert.ok(w.on(land, 'bell') && w.carried === null, where())
  // From now on there is only the one in the bell.
  const next = open('marsh', { ...place(222, 8), found: [...w.found], kept: { ...land.kept } })
  next.run('', 60)
  assert.ok(!next.thing('clapper') || next.thing('clapper').gone)
})

test('The square in the cave of the lights runs from her into the water and still comes when she sits', () => {
  const { h, w, run, thing } = stand(252, 48)
  const it = thing('marsh-2')
  Object.assign(h, place(262, 47), { vx: 0, vy: 0 })
  run('left', 40)
  run('', 200)
  Object.assign(it, { x: place(255, 0).x, y: place(0, 50).y, move: null })
  Object.assign(h, place(259, 48), { vx: 0, vy: 0 })
  run('down', 4800, () => it.trusts)
  assert.ok(it.trusts, `it is at ${colOf(it.x)}, ${rowOf(it.y)}`)
  run('', 20)
  assert.ok(w.found.has('square:marsh-2'))
})

test('Behind the lamp she walks onto the lift, and it takes her up to the island and down again', () => {
  const { h, run, where, thing } = stand(133, 56, { found: ['on:marsh/train'] })
  const lift = thing('train-lift')
  const waits = (row) => () => Math.abs(rowOf(lift.y) - 1 - row) < 0.02
  const between = () => colOf(h.x) > 138.6 && colOf(h.x) < 140.4
  run('right', 200, () => colOf(h.x) > 136.8)
  run('', 6000, waits(56))
  run('right', 200, between)
  run('', 3000, () => rowOf(h.y) < 28.1)
  run('left', 200, () => colOf(h.x) < 136.6)
  assert.ok(colOf(h.x) < 136.6 && Math.abs(rowOf(h.y) - 28) < 0.3, 'on the island: ' + where())
  run('', 6000, waits(55))
  run('', 6000, waits(28))
  run('right', 200, between)
  run('', 3000, () => rowOf(h.y) > 55.9)
  run('left', 200, () => colOf(h.x) < 134)
  assert.ok(colOf(h.x) < 134 && Math.abs(rowOf(h.y) - 56) < 0.3, 'down again: ' + where())
})

test('Once the lamp of the pier has its square back, the hidden boards can be seen in fog as well', () => {
  const dark = stand(190, 28, { sky: 'fog' })
  assert.ok(dark.thing('boards-east').seen < 0.1)
  const lit = stand(190, 28, { sky: 'fog', found: ['home:marsh-2'] })
  assert.ok(lit.thing('boards-east').seen > 0.9 && lit.thing('boards-west').seen > 0.9)
})

test('Whoever sits in the chair on top of the Needle in fog has the heron beside her, and stays there', () => {
  const world = stand(177, 6, { sky: 'fog', kept: { stilt: 1 } })
  const { h, run, thing, where } = world
  const heron = thing('stilt')
  const height = h.y
  run('down', 9000, () => heron.phase === 'visit')
  assert.equal(heron.phase, 'visit', where())
  run('down', 400)
  assert.ok(
    !h.ride && h.y === height && Math.abs(heron.y0 - h.y) < 60,
    `${heron.x0 - h.x}, ${heron.y0 - h.y}`,
  )
  run('', 200)
  assert.notEqual(heron.phase, 'visit', 'she has got up')
})
