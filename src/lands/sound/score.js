import { hz, pitch } from '../../frontier/audio/score.js'
import { speck } from '../kit/paint/raster.js'
import { calm } from './mood.js'
import { counted } from './phrases.js'
import { phraseOf } from './places.js'
import { drums, floor, speaker, sung } from './players.js'

// One eighth note of the music of a land at a time. The clock is that of the
// old trails, so nobody loses the beat on the way from one to the other.
const nothing = { notes: {}, roots: [50, 47] }
// The second voice never answers later than this.
const memory = 24
const audible = 0.02
const most = 16

// A ninth over F sharp would leave the key, so it stays on the octave there.
const above = (root, step) => root + (root % 12 === 6 && step === 14 ? 12 : step)

// How much of a note is there: some places leave notes out, and `whole` brings them back.
function present({ gaps }, count, whole) {
  if (!gaps) return 1
  const { keep, drop, thin } = gaps
  const there = keep
    ? count % keep === 0
    : drop
      ? count % drop !== drop - 1
      : speck(count, 0, 41) >= thin
  return there ? 1 : whole
}

// The first time she sees a land, its song opens slowly before it begins.
const opening = 16
function greet(place, first, n, eighth, under) {
  const root = first.roots[0]
  const steps = Object.values(first.notes).slice(0, 4)
  const notes = []
  if (!n)
    for (const [i, key] of [root - 12, root, root + 7, root + 14].entries())
      notes.push({
        hz: hz(key),
        wave: i ? 'triangle' : 'sine',
        cutoff: 900,
        gain: [0.09, 0.035, 0.03, 0.022][i],
        attack: 0.5 + i * 0.25,
        duration: 7.6,
        pan: [0, -0.4, 0.4, 0.1][i],
      })
  const step = steps[(n - 2) / 3]
  if (step === undefined) return notes
  notes.push(...sung({ ...place.lead, attack: 0.02, length: 6 }, step, eighth, 0.06, under))
  return [
    ...notes,
    { hz: hz(pitch(step + 10)), gain: 0.013, attack: 0.01, duration: 2.4, delay: 0.09, pan: 0.4 },
  ]
}

const louder = (notes, by, pan) => notes.map((one) => ({ pan, ...one, gain: one.gain * by }))
// Whoever plays the bass can play the tune as well, two octaves down, and the other way round.
const deep = { wave: 'triangle', cutoff: 620, attack: 0.012, length: 2.6, shift: -10 }
const raised = (notes, lead) =>
  notes.map((one) => ({
    ...one,
    hz: one.hz * 4,
    wave: lead.wave,
    cutoff: lead.cutoff,
    gain: one.gain * 0.5,
  }))

// The walls the music comes through: duller, softer, and once more from the far side.
function through(notes, { dull, loud, echo }, eighth) {
  if (dull > 0.99 && loud > 0.99 && echo < 0.01) return notes
  const near = notes.map((one) => ({
    ...one,
    gain: one.gain * loud,
    cutoff: Math.max(160, Math.min(one.cutoff ?? 9000, 9000) * dull),
  }))
  if (echo < 0.05) return near
  const back = near
    .filter((one) => one.wave !== 'noise' && one.hz > 200)
    .map((one) => ({
      ...one,
      delay: (one.delay ?? 0) + 1.5 * eighth,
      gain: one.gain * echo,
      cutoff: one.cutoff * 0.6,
      pan: -(one.pan ?? 0),
    }))
  return [...near, ...back]
}

/**
 * Plays whatever place it is told about, one eighth after another.
 *
 * `now` is what surrounds her: `{ place, dark, ride, moving, night, under, old, greeting, mood }`,
 * all levels from 0 to 1. `greeting` asks for the opening of a land she has never seen, `mood` is
 * what the land does to its music, see mood.js.
 */
export function band() {
  let place = null
  let last = -1
  // How far into the music she is, in its own eighths, which may be longer or shorter than the clock's.
  let at = 0
  let rate = 1
  let shift = 0
  let greeted = false
  let opened = 0
  // Which phrase, how far into it, and what the tune was in the last few eighths.
  let tune = [null]
  let before = [0]
  let turn = 0
  let within = 0
  let trail = []
  let roots = nothing.roots
  // How far through its bar the music was when it was last asked.
  let phase = 0

  const bar = () => place.bar ?? 8
  const current = () => phraseOf(place, tune[turn]) ?? nothing

  function long({ old, mood }) {
    const whole = current().long ?? 2 * bar()
    const missing =
      (old || mood.whole > 0.5 ? 0 : (place.limp ?? 0)) +
      (turn === tune.length - 1 ? (place.cut ?? 0) : 0)
    return whole - missing
  }

  function set(next) {
    tune = next
    before = counted(tune.map((one) => phraseOf(place, one)))
    turn = within = 0
  }

  // What was asked for in between is taken over where a bar begins.
  function begin(mood) {
    rate = (place.rate ?? 1) * mood.rate
    shift = mood.shift
    const wanted = mood.tune ?? place.tune
    if (wanted !== tune) set(wanted)
  }

  function layers(now, eighth) {
    const { dark, moving, night, under, ride, mood } = now
    const { mix, swap } = mood
    const lone = dark > 0.55
    const bare = dark > 0.8
    const loud = 0.06 * (1 - 0.25 * night) * (1 - 0.2 * dark)
    const beat = within % bar()
    const { notes: steps, roots: own = roots } = current()
    // A rest keeps the ground of what came before it.
    if (tune[turn] !== null) roots = own
    const root = roots[Math.floor(within / bar())] ?? roots[0]
    const notes = []

    const degree = steps[within]
    const count = before[turn] + Object.keys(steps).filter((one) => +one < within).length
    const there = degree === undefined ? 0 : present(place, count, mood.whole)
    trail.push(degree)
    if (trail.length > memory + 1) trail.shift()

    // In the dark only what falls on a beat is left, in the deep dark only the start of a bar.
    const kept = bare ? !beat : !lone || !(beat % 2)
    const lead = loud * mix.lead * there
    if (degree !== undefined && kept && lead > loud * audible) {
      // On the old page the song comes out of the console in her hands.
      const voice = now.old || mood.speaker > 0.5 ? { ...place.lead, ...speaker } : place.lead
      const melody = sung(voice, degree + shift, eighth, lead, under)
      if (swap < 0.98) notes.push(...louder(melody, 1 - swap, 0.16))
      if (swap > 0.02) notes.push(...louder(sung(deep, degree + shift, eighth, lead * 1.5), swap, 0))
      // Riding, everybody joins in.
      if (ride) notes.push({ ...melody[0], hz: melody[0].hz * 2, gain: lead * 0.35, pan: 0.4 })
    }

    if (mix.floor > audible && !(lone && within)) {
      const low = floor(place.floor, beat, root, eighth, mix.floor * (bare ? 0.7 : 1))
      if (swap < 0.98) notes.push(...louder(low, 1 - swap, 0))
      if (swap > 0.02) notes.push(...louder(raised(low, place.lead), swap, -0.1))
    }

    const { second } = place
    if (second && !lone && mix.second > audible) {
      const answer = trail[trail.length - 1 - second.late]
      if (answer !== undefined && !(second.every && (within - second.late) % second.every))
        notes.push(
          ...louder(sung(second, answer + shift, eighth, loud * second.soft, under), mix.second, -0.34),
        )
    }

    if (!lone) notes.push(...drums(place.beat ?? [], within, moving, mix.beat))
    const { run = [] } = place
    if (run.length && moving > 0.25 && !lone && mix.run > audible && (ride || within % 2))
      notes.push({
        hz: hz(above(root, run[(ride ? within : (within - 1) / 2) % run.length])),
        wave: 'triangle',
        cutoff: 1200,
        duration: 1.4 * eighth,
        gain: 0.034 * moving * mix.run,
        attack: 0.008,
        pan: beat < 4 ? -0.32 : 0.32,
      })
    return through(notes, mood, eighth)
  }

  // One eighth of its own, however long that is.
  function next(now, eighth) {
    if (within >= long(now)) {
      within = 0
      turn = (turn + 1) % tune.length
    }
    if (within % bar() === 0) begin(now.mood)
    // What has nothing to say has nothing to greet her with.
    if (now.greeting && !greeted && !place.plain && !(within % bar())) {
      greeted = true
      opened = opening
    }
    const notes = opened
      ? greet(place, phraseOf(place, place.tune[0]), opening - opened, eighth, now.under)
      : layers(now, eighth)
    if (opened) opened--
    else within++
    return notes
  }

  function score(tick, around, eighth) {
    const now = { ...around, mood: around.mood ?? calm(around.place) }
    if (now.place !== place) {
      place = now.place
      // What still rings may ring out until the next bar begins.
      at = (tick % 8) - 8
      last = tick
      rate = 1
      greeted = false
      opened = 0
      trail = []
      roots = nothing.roots
      set(now.mood.tune ?? place.tune)
    }
    // Eighths that nobody was there for are gone.
    at += Math.max(0, Math.min(8, tick - last - 1)) * rate
    last = tick
    const end = at + rate
    const pace = rate
    // Before the tune begins its bars are counted all the same.
    phase = ((at < 0 || opened ? at + 8 * bar() : within) % bar()) / bar()
    const notes = []
    for (let n = Math.ceil(at - 1e-6); n < end - 1e-6; n++) {
      if (n < 0) continue
      const delay = ((n - at) / pace) * eighth
      for (const one of next(now, eighth / pace))
        notes.push(delay > 1e-6 ? { ...one, delay: (one.delay ?? 0) + delay } : one)
    }
    // At the pace of the old trails it falls in with their beat again.
    at = rate === 1 ? Math.round(end) : end
    return notes.slice(0, most)
  }
  /** How far through its bar the music is, 0 to 1, and how many seconds a bar takes. */
  score.bar = (eighth) => ({ at: phase, long: (bar() * eighth) / rate })
  return score
}
