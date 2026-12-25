// The recipes of docs/parts/look-and-sound.md, each played once with keys.
import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import bench, { places } from './benches/guide-look-and-sound.js'
import { feet } from '../../src/lands/sound/feet.js'
import { placeOf } from '../../src/lands/sound/places.js'
import { moods } from '../../src/lands/sound/mood.js'

const second = 120
/** She stands in the room of a recipe, in the middle of a column of its map. */
function enter(name, col) {
  const { left, floor } = places[name]
  const x = (n) => left + n * 16 + 8
  const game = open(bench, { x: x(col), y: floor })
  const { h, run } = game
  /** Walks until she is at a column. */
  const go = (n) => {
    const way = x(n) > h.x ? 'right' : 'left'
    const there = () => (way === 'right' ? h.x >= x(n) : h.x <= x(n))
    assert.ok(run(way, 6 * second, there), name + ': she is stuck at ' + (h.x - left) / 16)
    run('', 20)
  }
  const inRoom = (id) =>
    game.land.things.find(
      (it) => it.room?.name === name && (it.name === id || it.name.includes('/' + id)),
    )
  return { ...game, x, go, floor, inRoom }
}

test('A room one can read: over the mound, up the ladder and along the boards', () => {
  const { h, run, go, floor } = enter('A room one can read', 14)
  go(34)
  assert.ok(run('up', 4 * second, () => h.y <= floor - 7 * 16))
  run('left', 40)
  assert.equal(h.y, floor - 7 * 16)
  assert.equal(h.ground.kind, 'boards')
})

test('A workroom: what only stands there is passed, the warm lamp shines and the vat is not hot', () => {
  const { w, x, go, floor } = enter('A workroom', 3)
  go(35)
  assert.ok(w.lit(x(23), floor - 36) > 0.5)
  assert.equal(w.lit(x(23), floor - 36, true), 0)
})

test('A window: air shows in the hole of the wall and nowhere else', () => {
  const { w, x, go, floor } = enter('A window', 3)
  go(30)
  const air = (col, row) =>
    (w.plane.bitsAt(Math.floor(x(col) / 16), Math.floor((floor - 4) / 16) - row) & 32) > 0
  assert.deepEqual([air(15, 5), air(15, 1), air(5, 5)], [true, false, false])
})

test('A cellar: dark, but the step and the way out lie in the light', () => {
  const { w, x, go, floor } = enter('A cellar', 14)
  go(30)
  assert.ok(w.dark > 0.8)
  assert.ok(w.lit(x(6), floor - 16, true) > 0.8)
  assert.ok(w.lit(x(34), floor - 90) > 0.4)
})

test('A gallery: somebody passes before her and the country stays behind', () => {
  const { land, run, h, floor } = enter('A gallery', 18)
  run('up+jump', 60)
  run('', 60)
  assert.equal(h.y, floor - 3 * 16)
  const gust = land.state.behind.close.find((it) => it.act.name === 'leaves')
  assert.ok(run('', 20 * second, () => gust.here))
})

test('An engine: heard from afar while it runs, higher the faster, and silent once it has stopped', () => {
  const { w, run, go, inRoom } = enter('An engine', 5)
  const sounds = () => [...w.held.values()].filter((one) => one.sound === 'motor')
  assert.equal(sounds().length, 0)
  go(8)
  run('use')
  run('', 30)
  const [{ pitch }] = sounds()
  run('', 3 * second)
  assert.ok(sounds()[0].pitch > pitch && inRoom('e').speed === 1)
  run('use')
  run('', 4 * second)
  assert.equal(sounds().length, 0)
})

test('A den: the snorer is only heard and seen by somebody who sits', () => {
  const { w, run, go } = enter('A den', 2)
  const heard = () => w.rings.some((one) => one.name === 'snore')
  go(22)
  assert.equal(run('', 6 * second, heard), false)
  assert.ok(run('down', 6 * second, heard))
})

test('Floors that sound: every ground has a step of its own', () => {
  const { w, h, run } = enter('Floors that sound', 3)
  const steps = new Set()
  const walk = feet((name) => steps.add(name))
  const weather = { sky: 0, cover: 0, wet: 0 }
  const place = placeOf(bench)
  run('right', 4 * second, () => {
    walk(w, h, place.steps, weather)
    return false
  })
  assert.deepEqual([...steps].sort(), ['step dirt', 'step metal', 'step mud', 'step wood'])
})

test('Three jars: the song from low to high opens the gate, another order does not', () => {
  const { w, land, run, go, h, x } = enter('Three jars', 3)
  const tap = (col) => {
    go(col)
    run('use')
    run('', 30)
  }
  for (const col of [8, 14, 20]) tap(col)
  run('', 2 * second)
  assert.equal(w.on(land, 'open'), false)
  for (const col of [14, 20, 8]) tap(col)
  run('', 3 * second)
  assert.ok(w.on(land, 'open'))
  go(38)
  assert.ok(h.x > x(33))
})

test('A knock behind the wall: she listens, then walks into it', () => {
  const { w, land, run, go, events } = enter('A knock behind the wall', 6)
  go(24)
  assert.ok(run('down', 6 * second, () => w.rings.some((one) => one.name === 'knock')))
  run('', 40)
  go(33)
  assert.ok(events.includes('secret'))
  assert.ok(land.veils.some((one) => one.found))
})

test('A dyed wall: the lever turns the look of the room, and back', () => {
  const { w, land, run, go, h } = enter('A dyed wall', 4)
  const page = () => w.plane.pageAt(h.x, h.y - 20, false)
  go(17)
  assert.equal(page(), 'now')
  run('use')
  run('', second)
  assert.deepEqual([page(), land.kept.dyed], ['dyed', 1])
  run('use')
  run('', second)
  assert.equal(page(), 'now')
})

test('The band comes back: each lever brings one part of the music', () => {
  const { w, land, run, go } = enter('The band comes back', 3)
  const room = bench.rooms.find((one) => one.name === 'The band comes back')
  const mood = moods()
  const mix = () => {
    let now
    for (let n = 0; n < 120; n++) now = mood(1 / 60, placeOf(bench), w, land, room).mix
    return [now.lead, now.second, now.beat]
  }
  assert.deepEqual(mix(), [1, 0, 0])
  go(9)
  run('use')
  assert.deepEqual(mix(), [1, 1, 0])
  go(27)
  run('use')
  assert.deepEqual(mix(), [1, 1, 1])
})

test('Cloth before her: it thins while she stands behind it', () => {
  const { go, run, inRoom } = enter('Cloth before her', 5)
  const cloth = inRoom('c')
  assert.equal(cloth.solid, 1)
  go(13)
  run('', 60)
  assert.ok(Math.abs(cloth.solid - 0.35) < 0.01)
  go(19)
  run('', 60)
  assert.equal(cloth.solid, 1)
})

test('Things in the rock: a way through deep ground, painted with a material of the room', () => {
  const { go, land, inRoom, w } = enter('Things in the rock', 20)
  go(6)
  assert.ok(w.lights.some((lamp) => Math.abs(lamp.x - inRoom('l').x) < 10))
  const room = land.def.rooms.find(({ name }) => name === 'Things in the rock')
  assert.notEqual(room.materials[4], land.look.materials[4])
})

test('Scraps: what is called out is heard, and a tune of its own replaces that of the land', () => {
  const { w, land, run, go, inRoom } = enter('Scraps', 4)
  const room = bench.rooms.find((one) => one.name === 'Scraps')
  const { tune } = moods()(1 / 60, placeOf(bench), w, land, room)
  assert.equal(tune.length, 2)
  go(11)
  assert.equal(inRoom('b').heard, '')
  run('use')
  run('', 10)
  assert.equal(inRoom('b').heard, 'flap')
  // Over the hill of salt: its steps are natural ground and roll.
  go(36)
})
