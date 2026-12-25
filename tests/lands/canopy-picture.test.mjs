import assert from 'node:assert/strict'
import test from 'node:test'
import { music } from '../../src/lands/canopy/sound.js'
import def from '../../src/lands/canopy/index.js'
import { drifters } from '../../src/lands/canopy/behind/drifters.js'
import { open } from '../helpers/land.mjs'

// What makes the rooms of the Canopy lived in: everything one can touch answers, one wind blows through all of it,
// and nothing that was put there stands in the way. Columns and rows of the land; a row is a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const stand = (col, row, more = {}) => {
  const world = open('canopy', { ...at(col, row), ...more })
  world.run('', 40)
  return world
}
const toys = (land) => land.things.filter((it) => it.art && it.word)

test('Whatever looks as if it would answer has a voice, and can be asked again', () => {
  const { land, w, run } = stand(121, 36)
  const all = toys(land)
  assert.ok(all.length > 45, all.length + ' toys')
  for (const it of all) {
    const heard = []
    const { noise, call } = w
    w.noise = (name) => heard.push(name)
    w.call = (name) => heard.push(name)
    assert.ok(typeof it.word === 'string' && it.word, it.id + ' has a word on its button')
    it.kind.use(it, w, w.hero)
    // Some sound one after the other, and not at the moment they are touched.
    if (!heard.length) {
      it.at -= it.lasts / 2
      it.lives?.(it, w, 1 / 120)
    }
    Object.assign(w, { noise, call })
    assert.ok(heard.length, it.id + ' makes a sound')
  }
  run('', 600)
  for (const it of all) assert.ok(w.time - it.at >= it.lasts * it.busy, it.id + ' can be asked again')
})

test('Every room has something of its own to touch', () => {
  const { land } = stand(121, 36)
  const [left, top] = def.at
  const rooms = new Set(
    toys(land).map((it) => Math.floor((it.x - left) / 640) + ',' + Math.floor((it.y - top - 1) / 320)),
  )
  for (const { at: place } of def.rooms) {
    // The Chair Below stays quiet, and in the Inside Stair one climbs.
    if (['0,2', '1,2'].includes(place + '')) continue
    assert.ok(rooms.has(place + ''), 'a toy in ' + place)
  }
})

test('She tries on a hat, and does not take it', () => {
  const { run, w, h, thing } = stand(96, 30)
  const hats = ['hat-1', 'hat-2', 'hat-3'].map(thing)
  run('use', 1)
  const hat = hats.find((one) => one.times)
  assert.ok(Math.abs(hat.x - h.x) < 14)
  run('', 300)
  assert.equal(hat.shaken, true)
  assert.equal(w.carried, null)
})

test('One wind goes through ribbons, wheels and leaves, and none of them moves in the lee', () => {
  assert.equal(def.sound.wind, 0)
  const { land, run } = stand(121, 36)
  run('', 400)
  const flies = land.things.filter((it) => 'turn' in it && 'air' in it && it.up)
  assert.ok(flies.length >= 10, flies.length + ' things that show the wind')
  const street = flies.filter(
    (it) => Math.abs(it.x - at(121, 0).x) < 320 && it.y < at(0, 37).y && it.y > at(0, 30).y,
  )
  assert.ok(
    street.some((it) => it.air < -0.3),
    'the wind of the Street goes west',
  )
  // On the top of Old Hollow it blows the other way.
  const high = stand(47, 5)
  high.run('', 400)
  const top = high.land.things.find((it) => 'turn' in it && Math.abs(it.x - at(47, 0).x) < 20)
  assert.ok(top.air > 0.4, 'over the crowns it goes east: ' + top.air)
})

test('A soft leaf takes her, goes down with her, lets her go and comes up again', () => {
  const { run, h, thing } = stand(62, 36)
  const leaf = thing('leaf-1')
  Object.assign(h, { x: leaf.x, y: leaf.homeY - 60, vx: 0, vy: 0, ground: null })
  assert.ok(
    run('', 120, () => h.ground === leaf),
    'it catches her',
  )
  assert.ok(
    run('', 150, () => leaf.y > leaf.homeY + 20 && h.ground === leaf),
    'it sinks with her on it',
  )
  assert.ok(
    run('', 200, () => h.ground !== leaf && h.y > leaf.homeY + 60),
    'and then she falls on',
  )
  run('', 700)
  assert.ok(Math.abs(leaf.y - leaf.homeY) < 2, 'it is where it was')
  assert.equal(leaf.state, 'waits')
})

test('The houses in the sky slow down and put a light on for whoever sits still', () => {
  const { land, w } = stand(121, 36)
  const it = { ...drifters({ many: 5, x: 0, y: 0 }), land }
  it.act.start(it, w)
  w.quiet = 0
  for (let n = 0; n < 120; n++) it.act.step(it, w, 1 / 120)
  const fast = it.gone
  w.quiet = 2
  for (let n = 0; n < 600; n++) it.act.step(it, w, 1 / 120)
  assert.equal(it.awake, 1)
  const before = it.gone
  for (let n = 0; n < 120; n++) it.act.step(it, w, 1 / 120)
  assert.ok(it.gone - before < fast * 0.6, 'they wait for her')
  // Where nothing may move they are lit at once.
  w.quiet = 0
  it.act.hold(it, w)
  assert.equal(it.awake, 0)
})

test('What lies on the Hill goes up and down with it and is gone when it has flown', () => {
  const { land, w, run, thing } = stand(68, 11)
  const ball = thing('croquet')
  run('', 10)
  const hill = land.things.find((it) => it.id === 'canopy/hill')
  assert.ok(Math.abs(ball.y - hill.kind.floor(hill, ball.x, w)) <= 2)
  land.kept.bird = 'away'
  run('', 10)
  assert.equal(ball.kind.prompt(ball, w), null)
})

test('Nothing that was only put there bars a way', () => {
  const { land, w } = stand(121, 36)
  for (const it of land.things) {
    if (!it.art || !it.word || !it.kind.box) continue
    assert.equal(it.kind.box(it, w), null, it.id + ' is in the way')
  }
})

test('Only the finches bring the harp back while she glides', () => {
  const { land, w } = stand(47, 5)
  w.hero.gliding = true
  for (const birds of [0, 1, 4, 8]) {
    land.state.flyingFinches = birds
    assert.deepEqual(music(w, land).mix, { lead: 1, second: birds / 8, floor: 0, beat: 0, run: 0 })
  }
})
