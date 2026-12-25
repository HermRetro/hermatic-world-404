import { above } from '../../frontier/audio/players.js'
import { answer, hz, pitch } from '../../frontier/audio/score.js'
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
function greet(now, first, n, eighth) {
  const { place, mood, under, dark, old } = now
  const { mix } = mood
  if (dark > 0.55 || old || mood.speaker > 0.5) return []
  const root = first.roots[0]
  const steps = Object.values(first.notes).slice(0, 4)
  const notes = []
  if (!n && mix.floor > audible)
    for (const [i, key] of [root - 12, root, root + 7, above(root, 14)].entries())
      notes.push({
        hz: hz(key),
        wave: i ? 'triangle' : 'sine',
        cutoff: 900,
        gain: mix.floor * [0.068, 0.037, 0.029, 0.017][i],
        attack: 0.5 + i * 0.25,
        duration: 5.5,
        pan: [0, -0.4, 0.4, 0.1][i],
      })
  const step = steps[(n - 2) / 3]
  if (step === undefined || mix.lead <= audible) return notes
  notes.push(...sung({ ...place.lead, attack: 0.02, length: 6 }, step, eighth, 0.06 * mix.lead, under))
  return [
    ...notes,
    {
      hz: hz(pitch(step + 5)),
      gain: 0.013 * mix.lead,
      attack: 0.01,
      duration: 2.4,
      delay: 0.09,
      pan: 0.4,
    },
  ]
}

const louder = (notes, by, pan) => notes.map((one) => ({ pan, ...one, gain: one.gain * by }))
// Whoever plays the bass can play the tune as well, two octaves down, and the other way round.
const deep = { wave: 'triangle', cutoff: 620, attack: 0.012, length: 2.6, shift: -10 }
// Lift the pluck two octaves, the answering strings only one.
const raised = (notes, lead, beat) =>
  notes.map((one) => ({
    ...one,
    hz: one.hz * (beat ? 2 : 4),
    wave: lead.wave,
    cutoff: lead.cutoff,
    gain: one.gain * 0.65,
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
  // One clear reflection. Doubling every partial can drown out the next attack.
  let back
  for (const one of near)
    if (one.wave !== 'noise' && one.hz > 200 && !one.delay && (!back || one.gain > back.gain)) back = one
  if (back)
    near.push({
      ...back,
      delay: 1.5 * eighth,
      gain: back.gain * echo,
      cutoff: back.cutoff * 0.6,
      pan: -(back.pan ?? 0),
    })
  return near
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
  // The page has 32 voices. Leave eight for gestures and the crossing back to
  // the road. Count scheduled notes from the moment their sources are made.
  let ends = []
  function roomFor(notes, tick, eighth) {
    const now = tick * eighth
    ends = ends.filter((end) => end > now - 0.075)
    const room = Math.min(most, 24 - ends.length)
    if (notes.length > room) {
      // Leave out a soft partial or echo now rather than stop a ringing note.
      notes.sort((a, b) => b.gain - a.gain)
      notes.length = room
    }
    for (const one of notes) ends.push(now + (one.delay ?? 0) + one.duration)
    return notes
  }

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
  let round = 0
  let rest = 0
  let played = 0
  let within = 0
  let trail = []
  let roots = nothing.roots
  // How far through its bar the music was when it was last asked.
  let phase = 0

  const bar = () => place.bar ?? 8
  const line = () => (tune === place.tune && round % 5 === 2 ? (place.reprise ?? tune) : tune)
  const current = () => phraseOf(place, line()[turn]) ?? nothing

  function long({ old, mood }) {
    const whole = current().long ?? 2 * bar()
    const missing =
      (old || mood.whole >= 0.5 ? 0 : (place.limp ?? 0)) +
      (turn === line().length - 1 ? (place.cut ?? 0) : 0)
    return whole - missing
  }

  function set(next) {
    tune = next
    before = counted(tune.map((one) => phraseOf(place, one)))
    turn = within = round = rest = played = 0
    trail = []
  }

  // What was asked for in between is taken over where a bar begins.
  function begin(mood) {
    rate = (place.rate ?? 1) * mood.rate
    shift = mood.shift
    const wanted = mood.tune ?? place.tune
    if (wanted !== tune) set(wanted)
  }

  function layers(now, eighth) {
    const { dark, moving, night, under, ride, mood, rain = 0, home = 0 } = now
    // Keep a written puzzle, a radio programme and both halves of the Seam in step.
    const free = !place.continuous && !mood.tune
    const verse = free && !ride ? round % 5 : 0
    const thin = verse === 1 || verse === 4
    const shade = Math.min(1, under + 0.32 * night + 0.38 * rain)
    const { mix, swap } = mood
    const lone = dark > 0.55
    const bare = dark > 0.8
    const loud = 0.072 * (1 - 0.18 * night) * (1 - 0.29 * dark) * (thin ? 0.88 : 1)
    const beat = within % bar()
    const { notes: steps, roots: own = roots } = current()
    // A rest keeps the ground of what came before it.
    if (line()[turn] !== null) roots = own
    const root = roots[Math.floor(within / bar())] ?? roots[0]
    const notes = []

    const degree = steps[within]
    const count =
      place.gaps && degree !== undefined ? before[turn] + Object.keys(steps).indexOf(String(within)) : 0
    const there = degree === undefined ? 0 : present(place, count, mood.whole)
    trail.push(there > audible ? { degree, there } : undefined)
    if (trail.length > memory + 1) trail.shift()

    // In the dark only what falls on a beat is left, in the deep dark only the start of a bar.
    const kept = bare ? !beat : !lone || !(beat % 2)
    const canAnswer = free && !place.gaps && !lone && !now.old && !swap && place.floor
    const lead = loud * mix.lead * there
    if (degree !== undefined && kept && lead > loud * audible) {
      // On the old page the song comes out of the console in her hands.
      const voice = now.old || mood.speaker > 0.5 ? { ...place.lead, ...speaker } : place.lead
      const melody = sung(voice, degree + shift, eighth, lead, shade, played)
      // A soft answer to the long notes. Leave the rests in a broken tune alone.
      if (canAnswer && !beat && mix.floor > audible && (night > 0.12 || rain > 0.12)) {
        const wet = rain > night
        notes.push({
          hz: hz(pitch(degree + shift + (wet ? -5 : 5))),
          pan: -0.28,
          gain: lead * 0.27 * Math.max(rain, night),
          attack: wet ? 0.014 : 0.21,
          duration: 3.4 * eighth,
          delay: eighth * (wet ? 0.5 : 1),
        })
      }
      if (swap < 0.98) notes.push(...louder(melody, 1 - swap, 0.16))
      if (swap > 0.02) notes.push(...louder(sung(deep, degree + shift, eighth, lead * 1.5), swap, 0))
      // On Same Hill the first hammer falls twice in exactly the same place.
      if (voice.repeat && !turn && !within && !now.old && !lone)
        notes.push({
          ...melody[0],
          delay: Math.min(1.5, eighth * voice.repeat),
          gain: lead * 0.42,
          pan: -0.16,
        })
      // Riding, everybody joins in.
      if (ride && !place.continuous)
        notes.push({ ...melody[0], hz: melody[0].hz * 2, gain: lead * 0.35, pan: 0.4 })
    }

    if (mix.floor > audible && !(lone && within) && !(verse === 4 && beat)) {
      const low = floor(place.floor, beat, root, eighth, mix.floor * (bare ? 0.7 : 1))
      if (swap < 0.98) notes.push(...louder(low, 1 - swap, 0))
      if (swap > 0.02) notes.push(...louder(raised(low, place.lead, beat), swap, -0.1))
    }

    if (canAnswer && !thin && within >= bar() && line()[turn] !== null)
      notes.push(...answer(home, beat, root, eighth, 0.035 * Math.min(mix.lead, mix.floor)))
    const { second } = place
    if (second && !lone && mix.second > audible && verse !== 1) {
      const reply = trail[trail.length - 1 - second.late]
      if (reply !== undefined && !(second.every && (within - second.late) % second.every))
        notes.push(
          ...louder(
            sung(second, reply.degree + shift, eighth, loud * second.soft * reply.there, shade, played),
            mix.second,
            -0.34,
          ),
        )
    }

    if (!lone && !thin) notes.push(...drums(place.beat ?? [], within, moving, mix.beat, mood.tock))
    const { run = [] } = place
    if (
      run.length &&
      verse !== 2 &&
      !thin &&
      moving > 0.25 &&
      !lone &&
      mix.run > audible &&
      (ride || within % 2)
    )
      notes.push({
        hz: hz(above(root, run[(ride ? within : (within - 1) / 2) % run.length])),
        wave: 'triangle',
        cutoff: 1200,
        duration: 1.4 * eighth,
        gain: 0.034 * moving * mix.run,
        attack: 0.008,
        pan: beat < 4 ? -0.32 : 0.32,
      })
    if (!now.old) return through(notes, mood, eighth)
    // A single little cone, no stereo spread, almost no bass.
    return through(
      notes
        .filter((one) => one.wave !== 'noise')
        .map((one) => ({
          ...one,
          pan: 0,
          gain: one.gain * (one.hz < 125 ? 0.23 : 1),
          cutoff: Math.min(1300, one.cutoff ?? 1300),
          duration: Math.min(0.88, one.duration),
          attack: Math.min(0.08, one.attack),
          wave: 'triangle',
        })),
      mood,
      eighth,
    )
  }

  // One eighth of its own, however long that is.
  function next(now, eighth) {
    if (within >= long(now)) {
      within = 0
      turn = (turn + 1) % line().length
      if (!turn) {
        round++
        // A longer breath after the second statement, shorter ones between replies.
        if (!place.continuous && !now.mood.tune && !now.ride) rest = [2, 0, 5, 0, 3][round % 5] * bar()
      }
    }
    if (within % bar() === 0) begin(now.mood)
    if (rest && !now.ride) {
      rest--
      trail = []
      return []
    }
    rest = 0
    played++
    // What has nothing to say has nothing to greet her with.
    if (
      now.greeting &&
      !greeted &&
      !place.plain &&
      !now.mood.tune &&
      !now.old &&
      now.dark < 0.55 &&
      !(within % bar())
    ) {
      greeted = true
      opened = opening
    }
    const notes = opened
      ? through(greet(now, current(), opening - opened, eighth), now.mood, eighth)
      : layers(now, eighth)
    // The upper notes of a greeting, a ride or a night answer are only a glint.
    if (!place.longOctaves && !now.mood.tune)
      for (const note of notes) {
        if (note.hz > 700 && !note.to && note.wave !== 'noise') {
          note.duration = Math.min(note.duration, 0.48)
          note.attack = Math.min(note.attack, 0.08)
          note.gain *= 0.45
        }
      }
    if (opened) opened--
    else within++
    return notes
  }

  function score(tick, around, eighth) {
    const now = { ...around, mood: around.mood ?? calm(around.place) }
    if (tick < last) ends = []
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
    const beat = at < 0 ? at : opened ? opening - opened : rest ? -rest : within
    phase = ((beat + 8 * bar()) % bar()) / bar()
    const notes = []
    for (let n = Math.ceil(at - 1e-6); n < end - 1e-6; n++) {
      if (n < 0) continue
      const delay = ((n - at) / pace) * eighth
      for (const one of next(now, eighth / pace))
        notes.push(delay > 1e-6 ? { ...one, delay: (one.delay ?? 0) + delay } : one)
    }
    // At the pace of the old trails it falls in with their beat again.
    at = rate === 1 ? Math.round(end) : end
    return roomFor(notes, tick, eighth)
  }
  /** How far through its bar the music is, 0 to 1, and how many seconds a bar takes. */
  score.bar = (eighth) => ({ at: phase, long: (bar() * eighth) / rate })
  return score
}
