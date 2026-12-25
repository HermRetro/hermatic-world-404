import assert from 'node:assert/strict'
import test from 'node:test'
import { clock } from '../../src/lands/undercroft/sound.js'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/undercroft/index.js'
import { behind } from '../../src/lands/undercroft/behind.js'
import { answers } from '../../src/lands/undercroft/furniture/answers/index.js'
import { keep } from '../../src/lands/index.js'
import { places } from '../../src/lands/sound/places.js'
import { voiceNamed } from '../../src/lands/sound/voices.js'

// What only stands, answers, passes and sounds in the Undercroft. Columns and rows of the land; a row is that of a
// floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const second = 120

function stand(col, row, { calm = false, ...more } = {}) {
  const world = open('undercroft', { ...at(col, row), ...more })
  world.g.world.reduced = calm
  const { far, close } = world.land.state.behind
  const who = (id) => [...far, ...close].find((one) => one.name === id)
  const heard = []
  const { noise } = world.w
  world.w.noise = (name, ...rest) => (heard.push(name), noise.call(world.w, name, ...rest))
  world.run('', 20)
  return { ...world, who, heard }
}
const again = ({ w }) => JSON.parse(JSON.stringify(keep(w))).kept.undercroft

// ---- furniture

/** Somewhere near it she can stand and E belongs to it. */
function before(world, it) {
  const { h, w, run } = world
  for (const down of [0, 16, 32, 48, 64, 96, -16, -32, -48])
    for (const dx of [0, 12, -12, 24, -24, 36, -36]) {
      Object.assign(h, { x: it.x + dx, y: it.y + down - 1, vx: 0, vy: 0, old: false, hold: null })
      run('', 24)
      if (h.ground && w.target(h)?.it === it) return true
    }
  return false
}

test('All my furniture can be reached, answers with a sound, and is as it was a little later', () => {
  const all = answers.flat(Infinity)
  assert.ok(all.length > 20, String(all.length))
  for (const one of all) {
    const world = stand(...squareOf(one))
    const it = world.land.things.find(
      (thing) => thing.kind === one.kind && thing.x === one.x && thing.y === one.y,
    )
    const name = squareOf(one).join() + ' ' + one.word
    assert.ok(it, name)
    assert.ok(before(world, it), name + ' is out of reach')
    world.heard.length = 0
    world.run('use', 2)
    assert.equal(it.want, 1, name)
    assert.ok(one.sounds.length && one.sounds.every(([sound]) => voiceNamed(sound)), name)
    assert.ok(world.heard.includes(one.sounds[0][0]), name + ' is silent')
    world.run('', Math.ceil((one.lasts + 1.5) * second))
    assert.ok(!it.want && !it.k, name + ' does not settle')
  }
})

function squareOf({ x, y }) {
  return [Math.floor((x - def.at[0]) / 16), Math.round((y - def.at[1]) / 16)]
}

// ---- behind the picture

test('A house comes down behind the square, once in a game, and other lands may know', () => {
  const world = stand(76, 56)
  const house = world.who('falling-house')
  world.run('', 30 * second)
  assert.ok(!house.here, 'she has looked around first')
  assert.ok(world.run('', 60 * second, () => house.here))
  assert.ok(world.run('', 30 * second, () => !house.here))
  assert.ok(world.w.on(world.land, 'fallen-house'))
  const later = stand(76, 56, { kept: again(world) })
  later.run('', 100 * second)
  assert.ok(!later.who('falling-house').here)
  assert.ok(later.w.on(later.land, 'fallen-house'))
})

test('With reduced motion it is seen at three places and never moves between them', () => {
  const world = stand(76, 56, { calm: true })
  const house = world.who('falling-house')
  assert.ok(world.run('', 90 * second, () => house.here))
  const seen = new Set()
  world.run('', 30 * second, () => (house.here && seen.add(house.gone), !house.here))
  assert.deepEqual([...seen], [0.36, 0.42, 0.48])
})

test('Windows go dark ahead of her while she runs and light up again when she sits, all but the last', () => {
  const world = stand(92, 56)
  const town = world.who('windows')
  const dark = () => Object.values(town.off).filter(Boolean).length
  world.run('left', 200)
  assert.ok(dark() > 0)
  world.run('down', 12 * second)
  assert.equal(dark(), 0)
  // When a bell rings everybody sits down to supper.
  world.w.call('bell', world.h.x, world.h.y, null, 600)
  world.run('', 4)
  assert.ok(town.supper > 0)
})

test('From the doorstep with nothing behind it one sees the far lantern, and that is kept', () => {
  const world = stand(50, 52)
  const lantern = world.who('lantern:undercroft')
  world.run('down', 2 * second)
  assert.ok(!lantern.held)
  world.run('down', 3 * second)
  assert.ok(lantern.held)
  assert.ok(world.w.kept(lantern))
  world.run('right', 40)
  world.run('', 10)
  assert.ok(!lantern.held)
})

test('The coat goes by only after the statue, only while she goes left, and puts its lantern down when she sits', () => {
  const plan = behind.actors.find((one) => one.id === 'coat')
  const w = (on, visit) => ({ on: () => on, visits: () => visit })
  assert.ok(plan.comes.when(w(true, 5)) && !plan.comes.when(w(false, 5)) && !plan.comes.when(w(true, 4)))
  const world = stand(78, 88)
  const coat = world.who('coat')
  Object.assign(coat.comes, { when: () => true, after: 0 })
  assert.ok(world.run('', second, () => coat.here))
  const { x } = coat
  world.run('', second)
  assert.equal(coat.x, x)
  world.run('left', second)
  assert.ok(coat.x < x)
  world.run('down', 7 * second)
  assert.equal(coat.down, 1)
})

// ---- sound

test('Every room has an air of its own making and only sounds that exist', () => {
  for (const room of def.rooms) {
    assert.ok(room.air, room.name)
    if (typeof room.air === 'string') continue
    for (const [name, pause] of room.air.small) {
      assert.ok(voiceNamed(name), room.name + ': ' + name)
      assert.ok(pause > 0)
    }
  }
})

test('The waltz limps, but not over the floor of the post office, not in the inn and not on the old page', () => {
  assert.ok(places.undercroft.limp)
  const whole = (name, old) => {
    const { music } = def.rooms.find((room) => room.name === name)
    return music({ hero: { old } }).whole ?? 0
  }
  const upright = def.rooms.filter(
    ({ at: [c, r], music }) => music && [2, 3].includes(c) && r === 2 * c - 3,
  )
  assert.deepEqual(
    upright.map(({ name }) => whole(name, false)),
    [1, 1],
  )
  assert.equal(whole(def.rooms.find((room) => room.at.join() === '1,1').name, false), 0)
  assert.equal(whole(def.rooms.find((room) => room.at.join() === '1,1').name, true), 1)
})

test('The same clock keeps the third beat across both streets', () => {
  const { land, w } = open('undercroft', at(90, 34))
  const ticks = []
  w.noise = (name, x, y) => ticks.push([name, x, y])
  w.barLong = 3
  for (const old of [false, true]) {
    w.hero.old = old
    for (const beat of [0, 1, 2, 2]) {
      w.bar = beat / 3
      clock(land, w)
      if (beat !== 2) w.time++
    }
    w.time++
  }
  assert.equal(ticks.length, 2)
  assert.equal(ticks[0][0], 'tock')
  assert.deepEqual(ticks[0], ticks[1])
})
