import { places } from '../../src/interiors/places.js'
import assert from 'node:assert/strict'
import test from 'node:test'
import { regions, poolX } from '../../src/trails/atlas.js'
import { advance, newGame, step } from '../../src/game/index.js'
import { setTime } from '../../src/nature/simulation.js'
import { lands } from '../../src/stream/rules.js'
import { soundtrack } from '../../src/frontier/audio.js'
import { routes, byId, puzzleStops } from '../../src/frontier/routes.js'
import { onFoot, board, move } from '../../src/frontier/travel.js'

function native(t) {
  const messages = []
  globalThis.__hermaticAudio = (json) => messages.push(JSON.parse(json))
  t.after(() => delete globalThis.__hermaticAudio)
  const sound = soundtrack()
  const notes = (bus) => messages.filter((m) => m.bus === bus)
  return { sound, messages, notes }
}

test('Only a gesture starts audio and pause stays silent until another gesture', (t) => {
  const { sound, messages, notes } = native(t)
  const g = newGame()
  sound.update(g, 0, 'coin')
  sound.stop()
  assert.deepEqual(messages, [])
  sound.resume()
  sound.update(g, 0)
  assert.equal(messages[0].type, 'mix')
  assert.deepEqual(
    ['music', 'effects', 'ambience'].map((bus) => messages[0][bus]),
    [0.76, 0.8, 0.53],
  )
  assert.ok(notes('music').length)
  assert.deepEqual(notes('effects'), [])
  sound.stop()
  sound.update(g, 1, 'win')
  sound.stop()
  assert.equal(messages.at(-1).type, 'stop')
  assert.equal(messages.filter((m) => m.type === 'stop').length, 1)
  sound.resume()
  sound.update(g, 0, 'coin')
  assert.ok(notes('effects').length)
  assert.equal(notes('music').at(-1).scoreAt, 0)
})

test('Web audio is allocated lazily and a blocked device leaves the game playable', (t) => {
  let attempts = 0
  globalThis.AudioContext = class {
    constructor() {
      attempts++
      throw new Error('Audio unavailable')
    }
  }
  t.after(() => delete globalThis.AudioContext)
  const sound = soundtrack()
  const g = newGame()
  sound.update(g, step)
  assert.equal(attempts, 0)
  sound.resume()
  sound.update(g, step, 'gather')
  sound.stop()
  assert.equal(attempts, 1)
})

test('Pool water pans across the path and the cabin muffles the same rainstorm', (t) => {
  const { sound, messages } = native(t)
  const g = newGame()
  setTime(g.world, { hour: 12, weather: 'storm' })
  sound.resume()
  g.hero.x = poolX - 95
  sound.update(g, 0)
  g.hero.x = poolX + 95
  sound.update(g, 0)
  g.room = { place: places.find((p) => p.id === 'cabin'), outside: -100 }
  sound.update(g, 0, 'cabin')
  const [west, east, inside] = messages.filter((m) => m.type === 'mix')
  assert.ok(west.beds[2].pan > 0 && east.beds[2].pan < 0)
  assert.equal(inside.beds[2].gain, 0)
  assert.ok(inside.beds[1].gain > 0 && inside.beds[1].gain < west.beds[1].gain)
})

test('Rain over the coast gives way to snow in Frostveil and shelter underground', (t) => {
  const { sound, messages } = native(t)
  const g = newGame()
  sound.resume()
  function rain(id) {
    const zone = byId.get(id)
    g.away = { zone, hero: onFoot(zone, 100), ride: null }
    sound.update(g, 0)
    return messages.findLast((m) => m.type === 'mix').beds[1].gain
  }
  assert.ok(rain('coast') > 0)
  for (const id of ['frost', 'root', 'drowned']) assert.equal(rain(id), 0)
})

test('Each mainland and voyage region has its own opening and night adds an echo', (t) => {
  const { sound, messages, notes } = native(t)
  const g = newGame()
  function opening() {
    messages.length = 0
    sound.resume()
    sound.update(g, 0)
    sound.stop()
    const tones = notes('music')
    assert.ok(tones.length)
    return tones
  }
  const day = opening()
  const openings = new Set()
  for (const [i] of regions.entries()) {
    g.region = i
    openings.add(JSON.stringify(opening()))
  }
  for (const zone of routes) {
    g.away = { zone, hero: onFoot(zone, 100), ride: null }
    openings.add(JSON.stringify(opening()))
  }
  assert.equal(openings.size, regions.length + routes.length)
  g.away = null
  g.region = g.hero.ground.region
  setTime(g.world, { hour: 23 })
  const night = opening()
  assert.ok(night.length > day.length && night.some((n) => n.delay > 0))
})

test('Footfalls follow the active hero, stop on a ride and give way to the travelling rhythm', (t) => {
  const { sound, notes, messages } = native(t)
  const g = newGame()
  // Her own steps are heard right in the middle, and what runs on ahead of her is not.
  const steps = () =>
    notes('effects').filter((n) => !n.delay && !n.pan && n.wave !== 'noise' && n.to < n.hz)
  sound.resume()
  sound.update(g, 0)
  for (let i = 0; i < 45; i++) {
    advance(g, { right: true })
    sound.update(g, step)
  }
  assert.equal(steps().length, 2)
  const zone = byId.get('rail')
  g.away = { zone, hero: onFoot(zone, 100), ride: null }
  messages.length = 0
  sound.update(g, 0)
  g.hero.x += 100
  sound.update(g, step)
  assert.deepEqual(notes('effects'), [])
  g.away.hero.x += 50
  sound.update(g, step)
  assert.equal(steps().length, 1)
  board(g.away, 394)
  messages.length = 0
  for (let i = 0; i < 120; i++) {
    move(g.away, { right: true }, i)
    sound.update(g, step)
  }
  assert.ok(notes('music').some((n) => n.wave === 'noise'))
  assert.deepEqual(notes('effects'), [])
})

test('The first picture waits for a gesture and makes its sound only once', (t) => {
  const { sound, notes, messages } = native(t)
  sound.making()
  assert.deepEqual(messages, [])
  sound.resume()
  sound.making()
  const first = notes('effects')
  assert.ok(first.length && first.at(-1).delay > 1)
  sound.making()
  assert.deepEqual(notes('effects'), first)
  sound.stop()
})

test('One musical answer to a discovery, a repair or a return', (t) => {
  const { sound, notes, messages } = native(t)
  const g = newGame()
  sound.resume()
  const pieces = new Set()
  for (const event of ['camp', 'found', 'secret', 'square', 'mend', 'rewind']) {
    messages.length = 0
    sound.update(g, step, event)
    const played = notes('effects')
    assert.ok(played.length >= 2 && played.every((one) => one.gain < 0.09 && one.delay < 2))
    pieces.add(JSON.stringify(played))
  }
  assert.equal(pieces.size, 6)
  sound.stop()
})

test('Voyage interactions play once, Pip answers the signal and bigger bells sound lower', (t) => {
  const { sound, messages, notes } = native(t)
  const g = newGame()
  const zone = byId.get('drowned')
  g.away = { zone, hero: onFoot(zone, 100), ride: null }
  sound.resume()
  function play(event) {
    messages.length = 0
    sound.update(g, step, event)
    const tones = notes('effects')
    assert.ok(tones.length, event)
    sound.update(g, step)
    assert.equal(notes('effects').length, tones.length)
    return tones
  }
  for (const event of ['join', 'gather', 'ride', 'leave']) play(event)
  const signal = play('repair')
  assert.equal(signal[0].duration, signal[1].duration)
  assert.ok(signal[2].duration > signal[1].duration)
  const [medium, small, large] = puzzleStops.map((x) => {
    g.away.hero = onFoot(zone, x)
    const chime = play('chime')
    assert.ok(chime.every((one) => one.hz <= 640 || one.duration <= 0.18))
    return chime[0].hz
  })
  assert.ok(large < medium && medium < small)
})

test('The last stage lifts quiet sounds without overshooting or changing the next sample', async () => {
  const { limit } = await import('../../src/frontier/audio/mix.js')
  assert.equal(limit(0), 0)
  assert.ok(Math.abs(limit(0.04) - 0.2) < 1e-6)
  for (let i = 1; i <= 2000; i++) {
    const level = limit(i / 1000)
    assert.ok(level >= limit((i - 1) / 1000) && level <= 0.781)
    assert.equal(limit(-i / 1000), -level)
  }
  assert.ok(Math.abs(limit(0.04) - 0.2) < 1e-6)
})

test('The climb cue takes the place of the first grip, even before the lands arrive', (t) => {
  const { sound, notes, messages } = native(t)
  sound.resume()
  for (const ready of [false, true]) {
    const g = newGame()
    if (ready) lands().wake(g)
    sound.update(g, 0)
    messages.length = 0
    sound.update(g, step, 'climb')
    const first = notes('effects').length
    assert.ok(first > 0)
    messages.length = 0
    Object.assign(g.hero, { ground: null, climbing: { y: 0 } })
    sound.update(g, step, 'climb')
    assert.equal(notes('effects').length, first)
    messages.length = 0
    sound.update(g, step)
    assert.deepEqual(notes('effects'), [])
  }
})
