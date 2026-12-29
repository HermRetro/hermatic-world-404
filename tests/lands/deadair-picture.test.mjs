import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/deadair/index.js'
import { hiss, music, sky } from '../../src/lands/deadair/air.js'
import { tune } from '../../src/lands/deadair/channels.js'
import { bar, noise } from '../../src/lands/deadair/look/screen.js'

const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const hall = at(60, 74)
const actor = (land, name) => land.state.behind.far.find((it) => it.act.name === name)
const shows = (it, w) => it.shown > 0 && (it.layer.shows?.(w) ?? 1) > 0

/** The hall with a programme on, after everything has settled. */
function on(knob, place = hall) {
  const world = open('deadair', place)
  world.run('', 60)
  if (knob === 5) world.w.set(world.land, 'fifth', true)
  tune(world.land, world.w, knob)
  world.run('', 120)
  return world
}

test('Every programme has somebody of its own behind it, and only there', () => {
  const own = ['sun-eye', 'neighbour', null, 'lamp', 'far-window']
  for (const [n, name] of own.entries()) {
    const { w, land } = on(n + 1)
    for (const [k, other] of own.entries())
      if (other) assert.equal(shows(actor(land, other), w), k === n, `${other} on ${n + 1}, not ${name}`)
  }
})

test('Whoever stands is read the weather once, and one step makes him go', () => {
  const { w, land, run } = on(3)
  const he = actor(land, 'announcer')
  run('', 7 * 120)
  assert.ok(he.here)
  const said = []
  for (let n = 0; n < 12; n++) {
    run('', 60)
    if (w.line && !said.includes(w.line)) said.push(w.line)
  }
  assert.ok(said.length >= 2, 'he reads more than one line')
  run('right', 40)
  run('', 30)
  assert.equal(he.here, false)
  run('', 12 * 120)
  assert.equal(he.here, false, 'once a visit')
})

test('He keeps away from the walkers, from the kitchen, and from the sun while it looks', () => {
  for (const [knob, place, seconds] of [
    [3, at(50, 60), 9],
    [2, at(79, 68), 9],
    [1, hall, 40],
  ]) {
    const { land, w, run } = on(knob, place)
    const [he, eye] = [actor(land, 'announcer'), actor(land, 'sun-eye')]
    let looked = false
    for (let n = 0; n < seconds * 12; n++) {
      run('', 10)
      if (knob > 1) assert.equal(he.here, false, `on ${knob}, ${w.hero.x}, ${w.hero.y}`)
      else assert.ok(he.shown < 0.5 || eye.open === 0, 'never two large ones at once')
      looked ||= eye.open === 1
    }
    if (knob === 1) assert.ok(looked, 'the sun has its turn after him')
  }
})

test('On Nature a head comes down to whoever sits, and goes up again when she rises', () => {
  const { land, w, run } = on(3)
  const head = actor(land, 'looks-down')
  run('down', 9 * 120)
  assert.ok(w.hero.sit > 3)
  assert.ok(head.here && head.down > 0.9)
  run('', 30)
  run('right', 4 * 120)
  assert.equal(head.here, false)
})

test('Somebody in First Snow walks while she stands, and stands while she walks', () => {
  const { land, run } = on(1, at(92, 94))
  const one = actor(land, 'stroller')
  run('', 240)
  const { x } = one
  run('', 240)
  assert.ok(one.x > x + 20)
  run('right', 60)
  const stopped = one.x
  run('right', 60)
  assert.ok(Math.abs(one.x - stopped) < 2)
})

test('The neighbour across the street does what she does, half a second later, and comes nearer behind her back', () => {
  const { land, w, run } = on(2, at(80, 74))
  const they = actor(land, 'neighbour')
  run('', 120)
  assert.equal(they.pose, 0)
  const far = they.close
  run('down', 24)
  const before = they.pose
  run('down', 120)
  assert.ok(w.hero.sit > 0)
  assert.equal(before, 0)
  assert.equal(they.pose, 4)
  run('', 10 * 120)
  assert.ok(they.close < far)
})

test('A quarter of the song goes out on every channel, and the mast puts them together', () => {
  const parts = ['lead', 'second', 'floor', 'beat']
  for (const [n, part] of parts.entries()) {
    const { w, land } = on(n + 1)
    const { mix } = music(w, land)
    assert.deepEqual(
      parts.filter((one) => mix[one] > 0),
      [part],
    )
  }
  const { w, land } = on(1)
  w.set(land, 'carrier', true)
  const { mix } = music(w, land)
  assert.ok(parts.every((part) => mix[part] > 0))
})

test('The noise is heard while she walks and stops when she stands, and no rain falls through it', () => {
  const { w, land, run } = on(1, at(100, 74))
  let holds = 0
  const listening = {
    ...w,
    on: w.on.bind(w),
    hold: () => holds++,
    noise() {},
    get time() {
      return w.time
    },
  }
  hiss(land, listening)
  assert.equal(holds, 0)
  run('right', 20)
  hiss(land, listening)
  assert.equal(holds, 1)
  assert.equal(sky(w, land).rain, 0)
  land.state.away = 1
  assert.equal(sky(w, land), null)
})

test('The snow stops above the Harbour even when both lands are awake', () => {
  const { w, land } = on(1)
  for (const [W, H] of [
    [598, 332],
    [390, 844],
    [1200, 640],
  ]) {
    for (const oy of [land.bottom - 160, land.bottom - 10, land.bottom]) {
      const [snow] = noise({ w, land, ox: 5288 - W / 2, oy, W, H })
      assert.ok(snow.area.bottom <= land.bottom)
    }
  }
})

test('A bar without snow wanders down the picture now and then, and never with reduced motion', () => {
  const { w, land } = on(1)
  const scene = { w, land, ox: 0, oy: 0, W: 640, H: 360 }
  const seen = []
  const { time } = w
  for (let s = 0; s < 90; s += 0.25) {
    w.time = time + s
    const plot = bar(scene)
    if (plot) seen.push(plot)
    const [{ clear }] = noise({ ...scene, ox: hall.x - 320, oy: hall.y - 230 })
    assert.ok(clear.filter((one) => one.left !== undefined).length <= 8)
    assert.ok(clear.filter((one) => one.r !== undefined).length <= 12)
  }
  assert.ok(seen.length > 20 && seen.length < 60)
  assert.ok(seen.every(({ top, bottom }) => bottom - top < 72))
  w.reduced = true
  for (let s = 0; s < 90; s++) {
    w.time = time + s
    assert.equal(bar(scene), null)
  }
})

test('With reduced motion everybody is there and nobody moves', () => {
  const { g, land, run } = on(1, at(100, 16))
  g.world.reduced = true
  run('', 240)
  const moons = actor(land, 'drying-moons')
  assert.ok(moons.shown > 0)
  const aerials = actor(land, 'ridge-deck')
  const { turn } = aerials
  run('', 40 * 120)
  assert.equal(aerials.turn, turn)
})
