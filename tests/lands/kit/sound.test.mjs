import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { newGame, step } from '../../../src/game/index.js'
import { soundtrack } from '../../../src/frontier/audio.js'
import { airs } from '../../../src/lands/sound/airs.js'
import { arrive, roomAround } from '../../../src/lands/sound/hearing.js'
import { played } from '../../../src/lands/sound/played.js'
import { behind, voiceNamed, voiceOf, voices } from '../../../src/lands/sound/voices.js'
import { tunes } from '../../../src/lands/kit/tunes.js'
import { soundsIn, unheard } from '../../../tools/lands/faults/sounds.mjs'
import { open } from '../../helpers/land.mjs'
import bench from '../benches/sound.js'

const eighth = 30 / 82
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

test('Every name that is called out anywhere has a voice', () => {
  const root = new URL('../../../src/lands/', import.meta.url)
  const names = new Set()
  const missing = []
  for (const name of readdirSync(root, { recursive: true }).map(String)) {
    if (!name.endsWith('.js') || name.startsWith('sound')) continue
    const file = fileURLToPath(new URL(name, root))
    const one = { file, code: readFileSync(file, 'utf8') }
    for (const { name: sound } of soundsIn(one)) names.add(sound)
    for (const { line, text } of unheard(one)) missing.push(name + ':' + line + ' ' + text)
  }
  assert.ok(names.size > 100)
  assert.equal(missing.join('\n'), '')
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

test('What the kit does has a voice of its own and does not borrow that of something else', () => {
  const own =
    'glass-slide stack turn-over thud-above freeze thaw level canopy great-lift great-slide great-home gold-creak gold-drop ice chain needle envelope sip'
  for (const name of own.split(' ')) assert.equal(voiceNamed(name), name)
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

test('The air of a place only names sounds that exist', () => {
  for (const [id, { small = [] }] of Object.entries(airs))
    for (const [name] of small) assert.ok(voiceNamed(name.replace('behind:', '')), id + ' ' + name)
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

test('A land may bring an air of its own, and a room another', (t) => {
  const loft = { breath: [700, 1, 0.03], small: [['thud', 0.5, 1]], music: 0.5 }
  const quiet = { small: [] }
  const lofty = { ...bench, sound: { like: 'mines', air: loft } }
  const bed = (air) => {
    const { live, notes } = listening(t, {
      def: air ? { ...lofty, rooms: [{ ...bench.rooms[0], air }] } : lofty,
    })
    live('', 1200)
    return notes('effects').filter((one) => one.wave === 'noise' && one.duration === 6).length
  }
  assert.ok(bed() > 2)
  assert.equal(bed(quiet), 0)
})

test('The air of a room may ask what the land is like now', (t) => {
  const loft = { small: [['thud', 0.5, 1]] }
  const still = { small: [] }
  const air = (w, land) => (w.on(land, 'gale') ? loft : still)
  const { live, notes, w } = listening(t, { def: { ...bench, rooms: [{ ...bench.rooms[0], air }] } })
  const thuds = () => notes('effects').length
  live('', 600)
  const before = thuds()
  w.set(w.lands.get(bench.id), 'gale', true)
  live('', 600)
  assert.ok(thuds() - before > before + 2)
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

test('What is hidden keeps quiet until she listens, wherever it stands', () => {
  // 29 places in a row, because how long it waits comes from its place.
  for (let dx = 0; dx < 29; dx++) {
    const { w, h, run, thing } = open(bench, { x: 16600, y: 6660 })
    const it = Object.assign(thing('b'), { homeX: 16592 + dx, homeY: 6660 })
    const heard = []
    w.noise = (name) => void heard.push(name)
    it.x = h.x
    run('', 240)
    assert.ok(!heard.includes('knock'), 'silent while she stands, moved by ' + dx)
  }
})

test('Where a place says that its music stays, it does while she sits', (t) => {
  const def = { ...bench, music: () => ({ stays: 1 }) }
  const { w, live, mix } = listening(t, { def })
  live('', 600)
  const loud = mix().music
  live('down', 480)
  assert.equal(w.quiet, 1)
  assert.ok(Math.abs(mix().music - loud) < loud * 0.02, mix().music + ' of ' + loud)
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
  assert.ok(Math.abs(mix().music - 0.76) < 0.001)
  messages.length = 0
  live('', 600)
  assert.ok(notes('music').length && !messages.some((one) => one.type === 'stop'))
})

test('Her headphones work on the road even with nothing calling out', (t) => {
  const { g, w, sound, mix } = listening(t)
  const road = newGame()
  road.started = true
  road.wild = g.wild
  const advance = (quiet, ticks) => {
    w.quiet = quiet
    for (let i = 0; i < ticks; i++) sound.update(road, step)
    return mix().music
  }
  const before = advance(0, 60)
  const middle = advance(1, 36)
  assert.ok(middle < before && middle > before * 0.3)
  assert.ok(advance(1, 120) < before * 0.02)
  assert.ok(advance(0, 120) > before * 0.99)
})

test('Felt stops contact, held sounds and the score without saving up a reply', (t) => {
  let closed = false
  const def = { ...bench, hears: { deaf: () => closed } }
  const { w, h, live, notes, mix, once } = listening(t, { def })
  live('', 60)
  closed = true
  live('', 60)
  assert.equal(mix().music, 0)
  live('right', 36)
  live('down', 240)
  w.noise('knock', h.x, h.y)
  w.hold('organ', { id: 'pipe', pitch: 0, gain: 1 })
  once()
  assert.equal(notes('effects').length, 0)
  assert.equal(w.noises.length, 0)
  live('', 60)
  closed = false
  live('', 240)
  assert.ok(mix().music > 0.2)
  w.noise('knock', h.x, h.y)
  once()
  assert.ok(notes('effects').length)
})

test('Four notes arriving together at one stone keep their four attacks', (t) => {
  const { w, h, live, once, notes } = listening(t)
  live('', 60)
  const tones = [0, 2, 4, 1]
  for (const note of tones) w.noise('glass-note', h.x, h.y, { note })
  once()
  for (const note of tones) {
    const hz = voiceOf('glass-note', { note })[0].hz
    assert.ok(
      notes('effects').some((one) => one.hz === hz),
      String(hz),
    )
  }
})
