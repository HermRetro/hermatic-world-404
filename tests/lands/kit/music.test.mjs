import assert from 'node:assert/strict'
import test from 'node:test'
import { step } from '../../../src/game/index.js'
import { soundtrack } from '../../../src/frontier/audio.js'
import { hz, pitch, score, themes } from '../../../src/frontier/audio/score.js'
import { tunes } from '../../../src/lands/kit/tunes.js'
import { airs } from '../../../src/lands/sound/airs.js'
import { calm, moods } from '../../../src/lands/sound/mood.js'
import { changed, phrases } from '../../../src/lands/sound/phrases.js'
import { phraseOf, placeOf, places } from '../../../src/lands/sound/places.js'
import { band } from '../../../src/lands/sound/score.js'
import { voices } from '../../../src/lands/sound/voices.js'
import { open } from '../../helpers/land.mjs'
import bench from '../benches/sound.js'

const eighth = 30 / 82
const lands =
  'burrows waterworks undercroft mines clockwork canopy marsh harbour edge sleeper overflow unfinished samehill still underside deadair thumbnail seam blank'.split(
    ' ',
  )
const defs = Object.fromEntries([...lands, 'between'].map((id) => [id, { id }]))
const everything = { lead: 1, second: 1, floor: 1, beat: 1, run: 1 }
const stage = (id, { mood, ...more } = {}) => ({
  place: placeOf(defs[id]),
  dark: 0,
  ride: false,
  moving: 0.6,
  night: 0,
  under: 0,
  old: false,
  greeting: false,
  mood: { ...calm(placeOf(defs[id])), ...mood },
  ...more,
})
// What a place plays on each eighth of the clock, from the bar where its music begins.
function perform(id, more, ticks = 384) {
  const play = band()
  return Array.from({ length: ticks + 8 }, (_, n) => play(n, stage(id, more), eighth)).slice(8)
}
const pitched = (tone) => tone.wave !== 'noise' && (tone.to === undefined || tone.to === tone.hz)
const keyOf = ({ hz }) => 69 + 12 * Math.log2(hz / 440)
const inKey = (tone) => {
  const key = keyOf(tone)
  const near = Math.round(key)
  return Math.abs(key - near) < 0.1 && [2, 4, 6, 7, 9, 11, 1].includes(((near % 12) + 12) % 12)
}
// The lead sits a little to the right, and nothing else sits exactly there.
const lead = (all) => all.map((notes) => notes.filter((one) => one.pan === 0.16))
const begun = (all) => lead(all).flatMap((notes, n) => (notes.length ? [n] : []))

test('Nineteen lands, every one with music, air and ground of its own', () => {
  const first = new Set()
  for (const id of lands) {
    const place = placeOf({ id })
    assert.ok(places[id] && airs[place.air], id)
    for (const stuff of [1, 2, 3, 4, 5, 6, 'boards'])
      assert.ok(Object.hasOwn(voices, 'step ' + place.steps[stuff]), id + ' ' + stuff)
    // They share the song. The overflow has only slowed it down, and in the still nothing goes on.
    if (id !== 'overflow' && id !== 'still')
      assert.ok(
        place.tune.some((one) => typeof one === 'number'),
        id,
      )
    first.add(JSON.stringify(perform(id, { mood: { mix: everything } }, 32)))
  }
  assert.equal(first.size, lands.length)
  assert.equal(placeOf({ id: 'x', sound: { like: 'mines', air: 'den' } }).air, 'den')
})

test('All lands stay in key and leave no more notes than the player takes, whatever is asked of them', () => {
  for (const id of [...lands, 'between'])
    for (const more of [
      {},
      { ride: true, moving: 1, mood: { mix: everything, whole: 1, swap: 0.5, echo: 0.35 } },
      { greeting: true },
      { dark: 0.9, old: true },
      { mood: { rate: 1.25, shift: 2 } },
      { mood: { rate: 0.5 } },
    ]) {
      const all = perform(id, more)
      const off = all.flat().filter((tone) => pitched(tone) && !inKey(tone))
      assert.equal(off.length, 0, id + JSON.stringify(off[0]))
      assert.ok(
        all.every((notes) => notes.length <= 16),
        id,
      )
      for (const { hz = 440, gain, duration, attack, delay = 0 } of all.flat()) {
        assert.ok(
          hz > 20 && hz < 9000 && duration > 0.02 && duration <= 8 && attack < duration,
          id + JSON.stringify([hz, duration, attack]),
        )
        assert.ok(gain > 0 && gain < 0.15 && delay >= 0 && delay < 2, id)
      }
    }
})

test('Three lands go in three, two trip over their own bars, and the harbour never arrives', () => {
  const lengths = (id, more) => {
    const starts = perform(id, more, 700).flatMap((notes, n) =>
      notes.some((one) => one.hz < 80) ? [n] : [],
    )
    return new Set(starts.slice(1, 9).map((n, i) => n - starts[i]))
  }
  for (const id of ['canopy', 'underside', 'undercroft']) assert.equal(placeOf(defs[id]).bar, 6, id)
  const same = { mood: { rate: 1 / 0.94 } }
  assert.deepEqual([...lengths('undercroft', same)].sort(), [4, 6])
  // On the old page the house stands upright and so does its waltz.
  assert.deepEqual([...lengths('undercroft', { ...same, old: true })], [6])
  const clock = (whole) => lengths('undercroft', { mood: { ...same.mood, whole } })
  assert.deepEqual([...clock(0.49)].sort(), [4, 6])
  assert.deepEqual([...clock(0.5)], [6])
  const melody = begun(perform('harbour', {}, 400))
  const long = placeOf(defs.harbour).tune.length * 16 - 8
  assert.ok(melody.filter((n) => n < 60).every((n) => melody.includes(n + long)))
})

test('Notes that are not there come back when a land asks for the whole tune', () => {
  const count = (id, whole) => begun(perform(id, { mood: { whole } }, 256)).length
  for (const [id, least, most] of [
    ['thumbnail', 0.2, 0.3],
    ['unfinished', 0.7, 0.8],
    ['blank', 0.2, 0.6],
  ]) {
    const part = count(id, 0) / count(id, 1)
    assert.ok(part >= least && part <= most, id + ' ' + part)
  }
  const soft = lead(perform('thumbnail', { mood: { whole: 0.5 } }, 64)).flat()
  assert.ok(new Set(soft.map((one) => one.gain.toFixed(4))).size > 1)
})

test('Turned over, the tune sits low and the bass tinkles high', () => {
  const mean = (notes) => notes.reduce((sum, one) => sum + keyOf(one), 0) / notes.length
  const upright = perform('underside', { moving: 0 })
  const turned = perform('underside', { moving: 0, mood: { swap: 1 } }).flat()
  const melody = lead(upright)
    .map(([first]) => first)
    .filter(Boolean)
  const tune = turned.filter((one) => one.pan === 0)
  const bass = turned.filter((one) => one.pan === -0.1)
  assert.ok(!turned.some((one) => one.pan === 0.16))
  const octaves = 2 + places.underside.lead.shift / 5
  assert.ok(octaves >= 1)
  assert.deepEqual(
    tune.map((one) => Math.round(keyOf(one))),
    melody.map((one) => Math.round(keyOf(one)) - 12 * octaves),
  )
  assert.ok(mean(bass) > mean(tune) + 11)
})

test('High notes fall away before the next beat, even in a hall or on a ride', () => {
  for (const id of ['underside', 'canopy', 'edge', 'overflow', 'thumbnail']) {
    for (const more of [
      {},
      { greeting: true, night: 1, home: 24 },
      { ride: true, mood: { echo: 0.35, whole: 1 } },
      { mood: { swap: 1, echo: 0.35 } },
    ]) {
      for (const one of perform(id, more).flat())
        if (pitched(one) && one.hz > 700)
          assert.ok(one.duration <= 0.5 && one.gain < 0.025, id + JSON.stringify(one))
    }
  }
})

test('A slower piece keeps its bars and falls in with the beat again afterwards', () => {
  const play = band()
  const at = (n, rate) =>
    play(n, stage('samehill', { mood: { rate: rate / 0.86, mix: everything } }), eighth)
  const clock = []
  for (let n = 0; n < 400; n++)
    for (const one of at(n, n > 100 && n < 250 ? 0.5 : 1))
      if (one.pan === 0.16) clock.push({ n, at: n + (one.delay ?? 0) / eighth })
  const gaps = (from, to) => {
    const part = clock.filter(({ n }) => n >= from && n < to).map((one) => one.at)
    return part.slice(1).map((one, i) => one - part[i])
  }
  assert.ok(gaps(20, 100).every((gap) => Number.isInteger(gap)))
  const ratio =
    Math.min(...gaps(120, 250).filter((gap) => gap > 0.1)) / Math.min(...gaps(20, 100).filter(Boolean))
  assert.ok(Math.abs(ratio - 2) < 0.01, 'half as fast, not ' + ratio)
  assert.ok(clock.filter(({ n }) => n > 270).every((one) => Number.isInteger(one.at)))
})

test('A tune by its name, a change of notes and another order wait for the next bar', () => {
  const play = band()
  const steps = []
  const other = [{ notes: { 0: 7 }, roots: [50, 50] }]
  for (let n = 0; n < 60; n++) {
    const tune = n > 21 ? other : null
    const now = stage('burrows', { mood: { tune, rate: 1 / 0.92, mix: everything } })
    for (const one of play(n, now, eighth)) if (one.pan === 0.16) steps.push([n, Math.round(keyOf(one))])
  }
  assert.ok(steps.some(([n]) => n > 8 && n <= 23))
  const after = steps.filter(([n]) => n >= 24)
  assert.equal(after[0][0], 24)
  assert.deepEqual(new Set(after.map(([n]) => (n - 24) % 16)), new Set([0]))
  const mood = moods()
  const land = { def: { music: { tune: 'evergreen' } } }
  const one = mood(0.1, placeOf(defs.blank), null, land, null).tune
  assert.equal(one, mood(0.1, placeOf(defs.blank), null, land, null).tune)
  assert.equal(one[0].notes[1], tunes.evergreen.notes[1])
})

test('A land may change one note of its eight bars', () => {
  const steps = (mood) => begun(perform('samehill', { mood: { rate: 1 / 0.86, ...mood } }, 64))
  const plain = steps({})
  const other = steps({ tune: [changed(phrases[0], { 5: null, 6: 4 }), 1, 2, 3] })
  assert.deepEqual(
    plain.filter((n) => !other.includes(n)),
    [5],
  )
  assert.deepEqual(
    other.filter((n) => !plain.includes(n)),
    [6],
  )
})

test('Levels glide within a second, a room overrules its land, and only the asked voices change', () => {
  const mood = moods()
  const at = placeOf(defs.seam)
  let wet = 0
  const land = { def: { music: () => ({ mix: { lead: 1 - wet, second: wet }, room: 'hall' }) } }
  mood(0, at, null, land, null)
  wet = 1
  const seen = Array.from({ length: 90 }, () => mood(1 / 60, at, null, land, null).mix.second)
  assert.ok(seen.slice(1).every((one, i) => Math.abs(one - seen[i]) < 0.02))
  assert.ok(seen[30] > 0.4 && seen[30] < 0.6 && seen[70] === 1)
  const inside = { music: { mix: 0, room: 'speaker' } }
  for (let i = 0; i < 90; i++) mood(1 / 60, at, null, land, inside)
  const last = mood(1 / 60, at, null, land, inside)
  assert.deepEqual(last.mix, { lead: 0, second: 0, floor: 0, beat: 0, run: 0 })
  assert.equal(last.speaker, 1)
  assert.equal(perform('seam', { mood: last }).flat().length, 0)
})

test('Four programmes play one tune, one instrument each, and none of them alone gives it away', () => {
  const only = (part) =>
    perform(
      'deadair',
      { mood: { mix: { lead: 0, second: 0, floor: 0, beat: 0, run: 0, [part]: 1 } } },
      64,
    )
  const waves = (part) =>
    [
      ...new Set(
        only(part)
          .flat()
          .map((one) => one.wave),
      ),
    ].join()
  assert.equal(perform('deadair', { greeting: true }).flat().length, 0)
  assert.deepEqual(['lead', 'second', 'floor', 'beat'].map(waves), [
    'square',
    'triangle',
    'sawtooth',
    'noise',
  ])
  const when = (part) => only(part).flatMap((notes, n) => (notes.length ? [n] : []))
  assert.deepEqual(when('lead'), when('second'))
})

test('Every phrase of a waltz fits into its two bars', () => {
  for (const id of lands) {
    const place = placeOf(defs[id])
    for (const one of place.tune) {
      const phrase = phraseOf(place, one)
      const long = phrase?.long ?? 2 * (place.bar ?? 8)
      if (phrase)
        assert.ok(
          Object.keys(phrase.notes).every((at) => +at >= 0 && +at < long),
          id,
        )
    }
  }
})

test('Darkness thins the music and a ride builds it up', () => {
  const count = (more) => perform('clockwork', more).flat().length
  assert.ok(count({ dark: 1 }) < count({ dark: 0.6 }))
  assert.ok(count({ dark: 0.6 }) < count({}) * 0.6)
  assert.ok(count({ ride: true, moving: 1 }) > count({ moving: 1 }))
})

test('In a real land the music follows her from room to room, and the world knows its bar', (t) => {
  const notes = []
  globalThis.__hermaticAudio = (json) => {
    const one = JSON.parse(json)
    if (one.bus === 'music') notes.push(one)
  }
  t.after(() => delete globalThis.__hermaticAudio)
  let quiet = false
  const def = {
    ...bench,
    sound: { like: 'clockwork' },
    music: (w, land) => ({ mix: quiet ? 0 : 1, rate: land && w.hero ? 1 : 0.5 }),
  }
  const place = open(def, { x: 16520, y: 6660 })
  const sound = soundtrack()
  sound.resume()
  const live = (ticks) => {
    const bars = []
    for (let i = 0; i < ticks; i++) {
      place.run('', 1)
      sound.update(place.g, step)
      bars.push(place.w.bar)
    }
    return bars
  }
  const bars = live(1200)
  assert.ok(notes.length > 20)
  assert.ok(bars.some((one) => one > 0.9) && bars.every((one) => one >= 0 && one < 1))
  quiet = true
  live(240)
  notes.length = 0
  live(600)
  assert.equal(notes.length, 0)
  quiet = false
  live(600)
  assert.ok(notes.length)
})

test('Eight pairs survive among the ordinary lands, with space after the whole song on the road', () => {
  const heard = new Set()
  for (const id of lands.slice(0, 10)) {
    const { tune, bar, cut, mix } = places[id]
    if (bar === 6 || mix?.lead === 0) continue
    for (const n of cut ? tune.slice(0, -1) : tune) if (typeof n === 'number') heard.add(n)
  }
  assert.deepEqual([...heard].sort(), [0, 1, 2, 3, 4, 5, 6, 7])
  const day = { theme: themes['sunset-lake'], intensity: 1, night: 0, interior: 0 }
  for (let at = 0; at < 128; at++) {
    const notes = score(at, day, eighth)
    const step = phrases[Math.floor(at / 16)].notes[at % 16]
    assert.equal(
      notes.find((one) => one.pan === 0.18)?.hz,
      step === undefined ? undefined : hz(pitch(step)),
    )
  }
  assert.equal(score(140, day, eighth).length, 0)
  assert.ok(score(140, { ...day, ride: 'train' }, eighth).length)
  assert.ok(score(160, day, eighth).length)
})

test('The mast carries all sixteen bars in order', () => {
  const first = lead(perform('deadair', { mood: { mix: everything } }, 128))
  const heard = first.map((notes) => notes[0] && Math.round(keyOf(notes[0])))
  const expected = Array.from({ length: 128 }, (_, at) => {
    const step = phrases[Math.floor(at / 16)].notes[at % 16]
    if (step === undefined) return undefined
    return pitch(step)
  })
  assert.deepEqual(heard, expected)
})

test('Neither a first visit nor a second player fills a missing note', () => {
  const none = { lead: 0, second: 0, floor: 0, beat: 0, run: 0 }
  for (const id of lands)
    assert.equal(perform(id, { greeting: true, mood: { mix: none }, home: 20 }, 40).flat().length, 0, id)
  for (const id of ['thumbnail', 'unfinished']) {
    const notes = perform(id, { greeting: true, mood: { mix: everything } }, 64)
    const starts = new Set(begun(notes))
    assert.ok(starts.size)
    for (const [at, tones] of notes.entries())
      if (tones.some((tone) => tone.pan === -0.34)) assert.ok(starts.has(at), id)
  }
})

test('Players take turns, leave whole bars empty, and a mended world adds an answer', () => {
  const passages = perform('burrows', {}, 360)
  assert.ok(passages.slice(211, 250).flat().length === 0)
  assert.ok(passages.slice(260).flat().length)
  const answers = (home) =>
    perform('burrows', { home }, 100)
      .flat()
      .filter((one) => one.pan === -0.45).length
  assert.equal(answers(0), 0)
  assert.ok(answers(1) > 0 && answers(4) > answers(1) && answers(12) > answers(4))
  const play = (more) => perform('clockwork', more, 40).flat()
  assert.notDeepEqual(play({ rain: 1 }), play({}))
  assert.ok(play({ old: true }).every((one) => one.pan === 0 && (one.hz >= 125 || one.gain < 0.02)))
})

test('A ride in a hall leaves eight voices free, including notes already scheduled', () => {
  for (const id of lands) {
    const play = band()
    const now = stage(id, {
      ride: true,
      moving: 1,
      home: 24,
      night: 0.9,
      rain: 1,
      mood: { mix: everything, whole: 1, echo: 0.35 },
    })
    let ends = []
    for (let tick = 0; tick < 400; tick++) {
      const at = tick * eighth
      ends = ends.filter((end) => end > at - 0.075)
      for (const note of play(tick, now, eighth)) ends.push(at + (note.delay ?? 0) + note.duration)
      assert.ok(ends.length <= 24, id + ' ' + tick)
    }
  }
})

test('A square has a little turn when it first follows, another when it goes home', (t) => {
  const notes = []
  globalThis.__hermaticAudio = (json) => {
    const one = JSON.parse(json)
    if (one.bus === 'effects') notes.push(one)
  }
  t.after(() => delete globalThis.__hermaticAudio)
  const { g, w } = open(bench, { x: 16520, y: 6660, found: ['square:old'] })
  const sound = soundtrack()
  sound.resume()
  const hear = (event = undefined) => {
    notes.length = 0
    sound.update(g, step, event)
    return notes.filter((one) => one.attack === 0.16).map((one) => one.hz)
  }
  w.company.add({ art: 'old', along: true })
  assert.deepEqual(hear(), [])
  const square = { art: 'new', along: true }
  w.company.add(square)
  w.found.add('square:new')
  assert.deepEqual(hear(), [hz(pitch(0)), hz(pitch(3))])
  square.along = false
  hear()
  square.along = true
  assert.deepEqual(hear(), [])
  w.noise('great-home', g.hero.x, g.hero.y)
  hear('square')
  assert.ok(notes.some((one) => one.hz === hz(pitch(0)) && one.delay === 1.21))
  sound.stop()
})

test('Removing the low tock leaves every other clock stroke where it was', () => {
  const full = perform('clockwork', {}, 48).flat()
  const left = perform('clockwork', { mood: { tock: 0 } }, 48).flat()
  assert.ok(left.length < full.length)
  assert.deepEqual(
    left,
    full.filter((note) => note.hz !== 620),
  )
})

test('A room can let the wind die away without cutting the music', () => {
  const hear = moods()
  const place = places.edge
  const lee = { music: { wind: 0 } }
  assert.equal(hear(0, place, null, null, null).wind, 1)
  assert.equal(hear(0.5, place, null, null, lee).wind, 0.5)
  const still = hear(0.5, place, null, null, lee)
  assert.equal(still.wind, 0)
  assert.equal(still.mix.lead, 1)
  assert.equal(hear(1, place, null, null, null).wind, 1)
})
