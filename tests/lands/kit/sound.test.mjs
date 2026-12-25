import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { newGame, step } from '../../../src/game/index.js'
import { soundtrack } from '../../../src/frontier/audio.js'
import { airs } from '../../../src/lands/sound/airs.js'
import { arrive, roomAround } from '../../../src/lands/sound/hearing.js'
import { phrases, placeOf, places } from '../../../src/lands/sound/places.js'
import { played } from '../../../src/lands/sound/played.js'
import { band } from '../../../src/lands/sound/score.js'
import { behind, voiceNamed, voiceOf, voices } from '../../../src/lands/sound/voices.js'
import { tunes } from '../../../src/lands/kit/tunes.js'
import { open } from '../../helpers/land.mjs'
import bench from '../benches/sound.js'

const eighth = 30 / 82
const lands =
  'burrows waterworks undercroft mines clockwork canopy marsh harbour edge sleeper overflow unfinished samehill still underside deadair thumbnail seam blank'.split(
    ' ',
  )
const plain = (tone) => tone.wave !== 'noise' && (tone.to === undefined || tone.to === tone.hz)
const keyOf = ({ hz }) => 69 + 12 * Math.log2(hz / 440)
const inKey = (tone) => {
  const key = keyOf(tone)
  const near = Math.round(key)
  return Math.abs(key - near) < 0.1 && [2, 4, 6, 7, 9, 11, 1].includes(((near % 12) + 12) % 12)
}

// A game whose sound goes to a list instead of a loudspeaker.
function listening(t, { x = 16520, y = 6660, def = bench, ...more } = {}) {
  const messages = []
  globalThis.__hermaticAudio = (json) => messages.push(JSON.parse(json))
  t.after(() => delete globalThis.__hermaticAudio)
  const place = open(def, { x, y, ...more })
  const sound = soundtrack()
  sound.resume()
  const notes = (bus) => messages.filter((one) => one.bus === bus)
  const mix = () => messages.findLast((one) => one.type === 'mix')
  function live(keys, ticks) {
    for (let i = 0; i < ticks; i++) {
      const before = place.events.length
      place.run(keys)
      sound.update(place.g, step, place.events[before])
    }
  }
  const once = () => {
    messages.length = 0
    sound.update(place.g, step)
  }
  return { ...place, sound, messages, notes, mix, live, once }
}

const defs = Object.fromEntries([...lands, 'between'].map((id) => [id, { id }]))
const stage = (id, more) => ({
  place: placeOf(defs[id]),
  dark: 0,
  ride: false,
  moving: 0.6,
  night: 0,
  under: 0,
  lit: 0,
  old: false,
  greeting: false,
  ...more,
})
function perform(id, more, ticks = 384) {
  const play = band()
  return Array.from({ length: ticks }, (_, n) => play(n, stage(id, more), eighth))
}

test('Every name that is called out anywhere has a voice', () => {
  const root = new URL('../../../src/lands/', import.meta.url)
  const names = new Set()
  for (const file of readdirSync(root, { recursive: true })) {
    if (!String(file).endsWith('.js') || String(file).startsWith('sound')) continue
    const text = readFileSync(new URL(String(file), root), 'utf8')
    for (const [, first] of text.matchAll(/\bw(?:orld)?\.(?:noise|call)\(([^,]*),/g))
      for (const [, name] of first.matchAll(/'([^':]+)'/g)) names.add(name)
  }
  assert.ok(names.size > 25)
  assert.deepEqual(
    [...names].filter((name) => !voiceNamed(name)),
    [],
  )
})

test('Words both sides agreed on have their own voice and other words find the nearest one', () => {
  const agreed =
    'thud crack splash bell knock whistle creak roar rustle pop operate lift drop throw light camp gear found secret square mend read leaf talk ride locked plug unplug play record rewind'
  for (const name of agreed.split(' ')) assert.equal(voiceNamed(name), name)
  assert.equal(voiceNamed('croak'), 'frog')
  assert.equal(voiceNamed('iron-gate'), 'gate')
  assert.equal(voiceNamed('birdCall'), 'bird')
  assert.equal(voiceNamed('constructor'), null)
})

test('A name nobody knows gets two soft notes of its own, in key and always the same', () => {
  const one = voiceOf('zorble')
  assert.deepEqual(one, voiceOf('zorble'))
  assert.notDeepEqual(one, voiceOf('quimby'))
  assert.ok(one.length === 2 && one.every((tone) => inKey(tone) && tone.gain <= 0.06))
})

test('Every tone of every voice can be played and stays modest', () => {
  for (const name of Object.keys(voices))
    for (const options of [{}, { note: 7, pitch: 1.6 }, { note: -4, pitch: 0.6, duration: 2 }])
      for (const r of [() => 0, () => 0.999])
        for (const tones of [voiceOf(name, { r, ...options }), behind(voiceOf(name, { r, ...options }))])
          for (const { hz, to, duration, gain, delay = 0, attack = 0.004 } of tones) {
            const fine = [hz, to].every((one) => one > 9 && one < 16000)
            assert.ok(fine, name + ' at ' + hz + ' to ' + to)
            assert.ok(duration >= 0.01 && duration <= 8 && attack > 0 && delay >= 0 && delay < 6, name)
            assert.ok(gain > 0 && gain < 0.4, name + ' as loud as ' + gain)
          }
  assert.equal(voiceOf('silence').length, 0)
})

test('Bells, crystals, frogs and loose squares sing the step of the scale they are given', () => {
  for (const name of ['bell', 'chime', 'crystal', 'right', 'pluck', 'hum', 'organ']) {
    const [low, high] = [0, 5].map((note) => voiceOf(name, { note })[0].hz)
    assert.ok(Math.abs(high / low - 2) < 0.001, name)
  }
})

test('Nineteen lands, every one with music, air and ground of its own', () => {
  assert.deepEqual(
    lands.filter((id) => !places[id]),
    [],
  )
  const first = new Set()
  for (const id of lands) {
    const place = placeOf({ id })
    assert.ok(airs[place.air], id)
    for (const stuff of [1, 2, 3, 4, 5, 6, 'boards'])
      assert.ok(Object.hasOwn(voices, 'step ' + place.steps[stuff]), id + ' ' + stuff)
    // They share the song: every land plays phrases of the old trails.
    assert.ok(place.tune.filter((one) => phrases[one]).length)
    first.add(JSON.stringify(perform(id, {}, 32)))
  }
  assert.equal(first.size, lands.length)
  assert.equal(placeOf({ id: 'x', sound: { like: 'mines', air: 'den' } }).air, 'den')
})

test('The air of a place only names sounds that exist', () => {
  for (const [id, { small = [] }] of Object.entries(airs))
    for (const [name] of small) assert.ok(voiceNamed(name.replace('behind:', '')), id + ' ' + name)
})

test('All lands stay in key and on the beat. Only the seam has a voice a step too low', () => {
  for (const id of [...lands, 'between']) {
    const all = perform(id, { ride: true }).concat(perform(id), perform(id, { greeting: true }))
    const off = all.flat().filter((tone) => plain(tone) && !inKey(tone))
    if (id === 'seam') assert.ok(off.length && off.every(({ hz }) => inKey({ hz: hz * 2 ** (2 / 12) })))
    else assert.equal(off.length, 0, id)
    assert.ok(
      all.flat().every(({ delay = 0 }) => delay < eighth / 2),
      id,
    )
    assert.ok(
      all.every((notes) => notes.length <= 16),
      id,
    )
  }
})

test('Each glitched land breaks the song in its own way', () => {
  // The steps of the lead by eighth, from the bar where the music begins.
  const lead = (id, more) =>
    perform(id, { moving: 0, ...more }, 72)
      .slice(8)
      .map((notes) => notes.filter((one) => plain(one) && one.pan === 0.16).length)
  assert.equal(perform('deadair', { greeting: true }).flat().length, 0)
  assert.ok(perform('unfinished', { moving: 0 }).flat().filter(plain).length)
  assert.equal(lead('unfinished').filter(Boolean).length, 0)
  assert.ok(lead('unfinished', { moving: 1 }).some(Boolean))
  // The hill begins again before its last note, and the same two bars return.
  const hill = lead('samehill')
  assert.deepEqual(hill.slice(0, 16), hill.slice(16, 32))
  assert.ok(!hill.slice(12, 16).some(Boolean))
  // The tower stands still with her, but for one note a bar that hangs there.
  assert.ok(perform('still', { moving: 0 }, 80).slice(8).flat().length <= 9)
  assert.ok(perform('still', { moving: 1 }, 80).flat().length > 12)
  // Half the notes are gone from the last land.
  const { tune } = places.blank
  const whole = tune.flatMap((one) => (one === null ? [] : Object.keys(phrases[one].notes))).length
  const left = perform('blank', {}, 8 + tune.length * 16).flat().length
  assert.ok(left > 2 && left < whole * 0.7, left + ' of ' + whole)
})

test('Darkness thins the music and a ride builds it up', () => {
  const count = (more) => perform('mines', more).flat().length
  assert.ok(count({ dark: 1 }) < count({ dark: 0.6 }))
  assert.ok(count({ dark: 0.6 }) < count({}) * 0.6)
  assert.ok(count({ ride: true, moving: 1 }) > count({ moving: 1 }))
})

test('A tune comes out of a small speaker at its own pace', () => {
  for (const [name, { notes }] of Object.entries(tunes)) {
    const tones = played('tune:' + name)
    assert.equal(tones.length, Object.keys(notes).length)
    assert.ok(tones.every((tone) => tone.wave === 'square' && inKey(tone) && tone.cutoff < 4000))
    for (const [i, at] of Object.keys(notes).entries())
      assert.ok(Math.abs(tones[i].delay - at * eighth) < 1e-9)
  }
  assert.equal(played('tune:tide', 2).length, 2)
  assert.equal(played('thud'), null)
})

test('Sounds come from where they are, and rock makes them dull', () => {
  const { w, h, run } = open(bench, { x: 16520, y: 6660 })
  run('', 30)
  const at = (x, more) => arrive(w, h, { x, y: h.y - 10, range: 900, ...more })
  assert.ok(at(h.x - 200).pan < 0 && at(h.x + 100).pan > 0)
  assert.ok(at(h.x - 60).gain > at(h.x - 300).gain)
  assert.equal(at(h.x - 2000), null)
  const open_ = at(h.x - 250)
  const rock = arrive(w, h, { x: h.x + 200, y: h.y - 150, range: 900 })
  assert.ok(rock.gain < open_.gain * 0.6 && rock.cutoff < open_.cutoff * 0.3)
  run('down', 240)
  assert.ok(arrive(w, h, { x: h.x + 200, y: h.y - 150, range: 900 }).cutoff > rock.cutoff * 2)
})

test('A large cave rings longer than a low passage', () => {
  const { w, h, run } = open(bench, { x: 16400, y: 6660 })
  run('', 30)
  const cave = roomAround(w, h)
  h.x = 16800
  const passage = roomAround(w, h)
  assert.ok(cave.tail > passage.tail && cave.size > passage.size)
})

test('Sitting still takes the headphones off: music fades, hidden sounds come up with a ring', (t) => {
  const { w, live, mix, notes, messages, thing } = listening(t)
  live('', 600)
  const loud = mix().music
  assert.ok(loud > 0.3)
  assert.equal(w.rings.length, 0)
  live('down', 480)
  assert.ok(mix().music < loud * 0.05)
  assert.ok(w.rings.some((one) => one.name === 'knock' && one.x === thing('b').x))
  messages.length = 0
  live('down', 480)
  assert.ok(notes('effects').length)
  live('', 480)
  assert.ok(mix().music > loud * 0.9)
})

test('Few sounds begin at once and the same one wears off', (t) => {
  const { w, h, live, once, notes } = listening(t)
  live('', 60)
  for (let i = 0; i < 24; i++) w.noise('tick', h.x + i * 12, h.y)
  once()
  assert.equal(w.noises.length, 0)
  assert.ok(notes('effects').filter((one) => one.wave === 'noise').length <= 6)
  const levels = []
  for (let i = 0; i < 5; i++) {
    live('', 30)
    w.noise('drum', h.x + 20, h.y)
    once()
    levels.push(Math.max(...notes('effects').map((one) => one.gain)))
  }
  assert.ok(levels.at(-1) < levels[0] * 0.7)
})

test('An echo answers softer and duller, and a played silence silences', (t) => {
  const { w, h, live, once, notes, mix } = listening(t, { x: 16400 })
  live('', 60)
  const hear = (name, x) => {
    w.noise(name, x, h.y)
    once()
    return notes('effects').find((one) => one.wave === 'square')
  }
  const call = hear('tune:tide', h.x + 60)
  live('', 120)
  const answer = hear('tune:tide', h.x - 60)
  assert.equal(answer.hz, call.hz)
  assert.ok(answer.gain < call.gain * 0.75 && answer.cutoff < call.cutoff)
  hear('silence', h.x)
  live('', 60)
  assert.ok(mix().music < 0.02)
  live('', 720)
  assert.ok(mix().music > 0.3)
})

test('Nothing is made up for later while the sound is off', (t) => {
  const { w, h, g, sound, messages } = listening(t)
  sound.stop()
  messages.length = 0
  w.noise('thud', h.x, h.y)
  sound.update(g, step)
  assert.equal(messages.length, 0)
  sound.resume()
  sound.update(g, step)
  // Only the air of the place begins again.
  assert.ok(messages.every((one) => one.bus !== 'effects' || one.wave === 'noise'))
})

test('The old trails and the lands hand the music over on one clock', (t) => {
  const { g, sound, messages, notes, live, mix } = listening(t)
  live('', 600)
  const clock = Math.max(...notes('music').map((one) => one.scoreAt))
  messages.length = 0
  const trail = newGame()
  trail.started = true
  trail.wild = g.wild
  for (let i = 0; i < 480; i++) sound.update(trail, step)
  assert.ok(!messages.some((one) => one.type === 'stop'))
  assert.ok(Math.min(...notes('music').map((one) => one.scoreAt)) >= clock)
  assert.ok(Math.abs(mix().music - 0.52 * 0.76) < 0.001)
  messages.length = 0
  live('', 600)
  assert.ok(notes('music').length && !messages.some((one) => one.type === 'stop'))
})
