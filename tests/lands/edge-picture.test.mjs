import assert from 'node:assert/strict'
import test from 'node:test'
import { voiceOf } from '../../src/lands/sound/voices.js'
import { open } from '../helpers/land.mjs'
import { setTime } from '../../src/nature/simulation.js'
import { darkOf } from '../../src/lands/edge/look/evening.js'
import { notes, replies } from '../../src/lands/edge/sounds.js'

// What the painter of the edge has set down: what flies there answers to bells and to whoever sits, every bell
// is answered by its place, and a long fall is easy on the eyes.
const [left, top] = [9680, -1180]
const place = (col, row) => ({ x: left + col * 16 + 8, y: top + row * 16 })
const seconds = (n) => Math.round(n * 120)

function stand(col, row, more = {}) {
  const world = open('edge', { ...place(col, row), ...more })
  world.run('', 5)
  Object.assign(world.h, place(col, row), { vx: 0, vy: 0 })
  world.run('', 10)
  return world
}

/** She stands there while one of those far away is on its way and all the others keep away. */
function stage(col, row, name, more) {
  const world = stand(col, row, more)
  const { far, close } = world.land.state.behind
  const cast = [...far, ...close]
  for (const it of cast) {
    if (!it.comes) continue
    it.comes = it.name === name ? { after: 0, rest: 999 } : { when: 'nobody ever sets this' }
  }
  const it = cast.find((one) => one.name === name)
  if (it.comes)
    assert.ok(
      world.run('', seconds(4), () => it.here),
      name + ' comes',
    )
  const ring = () => world.w.call('bell', world.h.x, world.h.y - 16, null, 260)
  return { ...world, it, ring }
}

/** All that is heard from now on, as `name` or `name note`. */
function listen({ w }) {
  const heard = []
  const noise = w.noise
  w.noise = (name, x, y, more) => {
    heard.push({ name, x, y, ...more })
    return noise.call(w, name, x, y, more)
  }
  return heard
}

test('Every bell of the land has its own answer, and every slab its own note', () => {
  const { land } = stand(90, 34)
  const named = land.things.filter(({ name }) => /-bell$/.test(name))
  assert.ok(named.length > 10)
  for (const { name } of named) assert.ok(replies[name.split('/').at(-1)], name)
  const made = Object.values(replies).map((list) => list.map(([, , , voice]) => voice).join())
  assert.equal(new Set(made).size, made.length)
  const slabs = land.things.filter(({ sink, name }) => sink && name in notes)
  assert.ok(slabs.length >= 8)
  assert.equal(new Set(Object.values(notes)).size, Object.keys(notes).length)
})

test('Whichever bell she rings, near or far, all of its answer reaches her', () => {
  const { land } = stand(90, 34)
  const named = land.things.filter(({ name }) => /-bell$/.test(name))
  for (const { name, x, y } of named) {
    const world = open('edge', { x, y })
    world.run('', 5)
    const heard = listen(world)
    const bell = world.land.things.find((it) => it.name === name)
    world.w.call('bell', bell.x, bell.y - 10, bell, 256)
    world.run('', seconds(4))
    for (const [, , , voice, { range = 520 }] of replies[name.split('/').at(-1)]) {
      const one = heard.find((it) => it.name === voice)
      assert.ok(one, name + ' is not answered by ' + voice)
      assert.ok(Math.hypot(one.x - x, one.y - y) < range, name + ' is too far from ' + voice)
    }
  }
})

test('The cave gives a bell back three times, once for each stroke however often it is struck', () => {
  const world = stand(60, 44)
  const heard = listen(world)
  const bell = world.thing('cave-bell')
  world.w.call('bell', bell.x, bell.y - 10, bell, 256)
  world.run('', 20)
  world.w.call('bell', bell.x, bell.y - 10, bell, 256)
  world.run('', seconds(3))
  const back = heard.filter(
    ({ name, note }) => name === 'triangle' || (name === 'glass-note' && note === -1),
  )
  assert.equal(back.length, 3)
})

test('A slab is struck when it leaves and an octave lower when it lies', () => {
  const world = stand(49, 34)
  const heard = listen(world)
  const slab = world.thing('doormat')
  assert.ok(world.run('', seconds(12), () => slab.mode === 'lies'))
  world.run('', 30)
  const tones = heard.filter(({ name }) => name === 'glass-note').map(({ note }) => note)
  assert.ok(tones.includes(notes.doormat) && tones.includes(notes.doormat - 5), String(tones))
})

test('The geese go on over whoever does nothing, and turn round for a bell', () => {
  const quiet = stage(90, 34, 'geese-low')
  quiet.run('', seconds(20))
  assert.equal(quiet.it.turnAt, Infinity)
  const { it, ring, run } = stage(90, 34, 'geese-low')
  run('', seconds(14))
  ring()
  run('', 10)
  assert.ok(it.turnAt < 20)
  assert.ok(
    run('', seconds(40), () => it.over || !it.here),
    'and are gone the way they came',
  )
})

test('Somebody draws her while she sits, and rubs it out when she gets up', () => {
  const { it, run } = stage(210, 26, 'drawn')
  run('', 60)
  assert.equal(it.points, 0)
  assert.ok(run('down', seconds(40), () => it.points > 100))
  assert.ok(run('right', seconds(6), () => it.points === 0))
})

test('The lamp at the bed up there goes out when she stays, and a bell wakes the house', () => {
  const { it, run, ring, w } = stage(210, 26, 'homes')
  assert.ok(!it.tired)
  assert.ok(run('down', seconds(20), () => it.tired))
  ring()
  run('down', 10)
  assert.ok(w.time - it.rung < 1)
})

test('The square that goes is heard nine seconds later, and comes back another time', () => {
  const world = stand(160, 43)
  const it = world.land.state.behind.far.find(({ name }) => name === 'leaving')
  const heard = listen(world)
  Object.assign(it, { here: true, age: 0, over: false })
  it.act.begin(it, world.w)
  assert.ok(world.run('', seconds(11), () => heard.some(({ name }) => name.includes('thud'))) === false)
  assert.ok(world.run('', seconds(3), () => it.down))
  assert.ok(heard.some(({ name }) => name.includes('thud')))
})

test('Nothing happens behind the chair on the needle, and nobody draws her there', () => {
  const { land, run } = stand(134, 61)
  const { far, close } = land.state.behind
  run('down', seconds(16))
  assert.equal(far.find(({ name }) => name === 'drawn').points, 0)
  assert.ok(!far.find(({ name }) => name === 'homes').tired)
  const [x, y] = [left + 134 * 16, top + 61 * 16 - 8]
  for (const it of [...far, ...close].filter(({ comes }) => comes))
    for (const one of it.areas ?? it.layer.areas ?? [])
      assert.ok(x < one.left || x >= one.right || y < one.top || y >= one.bottom, it.name)
})

test('In a long fall the White comes closer, and leaves when she has ground again', () => {
  const { land, h, run } = stand(160, 43)
  assert.ok(!land.state.rush)
  // Jumping on the spot is no fall.
  run('jump', 40)
  run('', 100)
  assert.ok(land.state.rush < 0.35)
  Object.assign(h, place(190, 20), { vx: 0, vy: 0, ground: null })
  assert.ok(run('', seconds(4), () => land.state.rush > 0.9))
  Object.assign(h, place(160, 43), { vx: 0, vy: 0 })
  assert.ok(run('', seconds(4), () => land.state.rush === 0))
})

test('It is evening at noon, and night from ten to five', () => {
  const at = (hour) => {
    const world = stand(90, 34)
    setTime(world.g.world, { hour, weather: 'clear' })
    world.run('', seconds(12))
    return darkOf(world.w, world.h)
  }
  assert.equal(at(12), 0)
  assert.ok(at(23) > 0.4)
  assert.equal(at(5.5), 0)
})

test('The bell and the slabs leave no high ringing behind', () => {
  const check = (voice, options) => {
    for (const tone of voiceOf(voice, options))
      if (tone.hz > 700) assert.ok(tone.duration < 1, voice + ' ' + tone.hz)
  }
  check('triangle', { note: 0 })
  for (const list of Object.values(replies))
    for (const [, , , voice, more] of list)
      if (voice === 'triangle' || voice === 'glass-note') check(voice, more)
  for (const base of Object.values(notes))
    for (const step of [-5, 0, 2]) check('glass-note', { note: base + step, pitch: 0.25 })
})

test('Only the paper and her own answers remain at the last square', () => {
  const { w, land, h } = stand(228, 52)
  assert.notEqual(land.def.music(w, land).wind, 0)
  Object.assign(h, place(239, 52))
  const end = land.def.music(w, land)
  assert.equal(end.mix, 0)
  assert.equal(end.wind, 0)
  assert.ok(!land.def.sound.silent)
})
