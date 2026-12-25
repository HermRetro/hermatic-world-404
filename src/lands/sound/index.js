import { clamp } from '@hermretro/hermatic-engine/core/math'
import { speed } from '@hermretro/hermatic-engine/physics/collision'
import { colOf, rowOf } from '../kit/tiles.js'
import { airAround } from './air.js'
import { acts, contact } from './contact.js'
import { feet } from './feet.js'
import { sustain } from './held.js'
import { arrive, roomAround } from './hearing.js'
import { audible, output } from './output.js'
import { calm, moods } from './mood.js'
import { placeOf } from './places.js'
import { band } from './score.js'
import { played, recorded } from './played.js'
import { behind, voiceOf, voices } from './voices.js'

// The sound of everything outside the old trails: what the lands call out, the
// music of the place she is in, and the small noises that were there all along
// and are only heard once she sits down and lets the headphones slip.
const volume = 0.52
const mix = { music: 0.76, effects: 0.8, ambience: 0.62 }
// So many sounds may begin in one frame, the loudest first.
const atOnce = 5
// Four beats of nothing, for whoever recorded it.
const hush = 2.93

// Gestures the old trails have no sound of their own for.
const gestures = new Set(
  'lift drop throw light gear found secret square mend read leaf talk plug unplug play record rewind'.split(
    ' ',
  ),
)

const near = (from, to, dt, rate) => from + clamp(to - from, -dt * rate, dt * rate)
const ease = (u) => u * u * (3 - 2 * u)

// What is in the air may be another thing on the other side of a room.
const airOf = (air, w, land) => (typeof air === 'function' ? air(w, land) : air)

/**
 * The ears of the lands. `sound` is the soundscape of the page, which keeps the clock and plays the music.
 * @param {{ sound: any, context?: AudioContext }} page
 */
export function landSound({ sound, context }) {
  const out = output(sound, context)
  const score = band()
  const mood = moods()
  const held = sustain(out)
  let seed = 4041
  const r = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const airs = airAround(out, r)
  const heard = new Map()
  const greeted = new WeakMap()
  let time = 0
  let land = null
  let room = { size: 0, sky: 1, tail: 0 }
  let untilRoom = 0
  let sky = 1
  let left = 1
  let slipped = false
  let opening = 0
  let moving = 0
  // The last tune that was heard, and until when a played silence lasts.
  let tune = { name: '', x: 0, at: -9 }
  let hushed = 0
  // Whoever nods to the music in this world goes by its bar.
  let world = null
  const stage = {
    score(tick, now, eighth) {
      const notes = score(tick, now, eighth)
      const { at, long } = score.bar(eighth)
      Object.assign(world, { bar: at, barLong: long })
      return notes
    },
    place: null,
    dark: 0,
    ride: false,
    moving: 0,
    night: 0,
    under: 0,
    old: false,
    greeting: false,
    mood: calm(null),
  }

  let load
  let umbrella = false
  let walk = feet(own)

  function own(name, loud, more = undefined) {
    const options = { r, ...more }
    const act = more?.act ?? name
    const tones = acts.has(act) ? contact(act, options) : voiceOf(name, options)
    out.play(tones, { gain: loud, tail: room.tail })
  }

  function hands(w, h, event, noises) {
    const open = w.gear?.tools?.umbrella?.open === 1
    if (open !== umbrella) own(open ? 'umbrella' : 'fold-up', 0.65)
    umbrella = open
    if (event && (gestures.has(event) || (land && Object.hasOwn(voices, event)))) {
      const it = event === 'lift' ? w.carried : load
      gesture(h, event, noises, it)
    }
    load = w.carried
  }

  // The same sound again and again wears off, until it has been quiet for a while.
  function tired(name, x, loud, note) {
    const key = name + ':' + note + '@' + Math.round(x / 96)
    const last = heard.get(key)
    if (last && time - last.at < 0.07) return 0
    const times = last && time - last.at < 2 ? Math.min(last.times + 1, 6) : 0
    heard.set(key, { at: time, times })
    if (heard.size > 80) for (const [old, { at }] of heard) if (time - at > 3) heard.delete(old)
    return loud * 0.86 ** times
  }

  // An echo is the same tune from somewhere else a little later.
  function echoed(name, x) {
    const again = name === tune.name && time - tune.at < 5 && Math.abs(x - tune.x) > 40
    if (!again) tune = { name, x, at: time }
    return again
  }

  function give(noise, place, small) {
    const { sound: name, x = 0, step = 0, note = step, size = 1, last = false } = noise
    if (name === 'silence') {
      hushed = time + hush
      return
    }
    const far = name.startsWith('behind:')
    let { cutoff } = place
    let gain =
      tired(name, x, place.gain, note) * (noise.soft || noise.quiet ? 0.5 : 1) * (noise.speed ?? 1)
    if (time < hushed) gain *= 0.04
    if (!audible(gain)) return
    let tones = played(name, noise.notes)
    if (tones && echoed(name, x)) {
      gain *= 0.6
      cutoff = Math.min(cutoff * 0.5, 1200)
    } else if (!tones) {
      const pitch = (noise.pitch ?? 1) * (last ? 1.3 : 1) * size ** -0.6
      const duration = noise.duration ?? noise.seconds
      tones =
        noise.material && acts.has(name)
          ? contact(name, { r, material: noise.material, weight: noise.weight })
          : voiceOf(far ? name.slice(7) : name, { r, note, pitch, duration })
      if (small) tones = recorded(tones)
      if (far || noise.depth > 0.4) tones = behind(tones)
    }
    out.play(
      tones,
      { gain, pan: place.pan, cutoff, tail: room.tail + (far ? 0.15 : 0) },
      far ? 'ambience' : 'effects',
    )
  }

  /** Everything the world called out since the last frame, the loudest first and none of it twice. */
  function listen(w, h, event) {
    const nearby = []
    for (const noise of w.noises) {
      if (noise.hidden && w.quiet < 0.5) continue
      const far = noise.sound.startsWith('behind:')
      const place = arrive(w, h, far ? { range: 1100, depth: 0.7, ...noise } : noise)
      if (place && audible(place.gain)) nearby.push({ noise, place })
    }
    w.noises.length = 0
    nearby.sort((a, b) => b.place.gain - a.place.gain)
    for (const { noise, place } of nearby.slice(0, atOnce))
      give(noise, place, event === 'play' && noise.x === h.x)
    return nearby.map(({ noise }) => noise)
  }

  // What she does has already been heard if the thing itself made a sound.
  function gesture(h, event, noises, it) {
    const close = ({ x = h.x, y = h.y }) => Math.hypot(x - h.x, y - h.y) < 90
    const answered = noises.some(
      (one) => one.sound === event || (/^(operate|play)$/.test(event) && close(one)),
    )
    const material = it?.steps ?? it?.kind?.steps ?? (it?.what === 'stone' ? 'stone' : 'wood')
    if (!answered) own(event, 0.9, { weight: it?.weight, material })
  }

  function headphones(w, dt) {
    // Her fingers catch the cup first. The music falls away just before
    // the room opens out. Putting it back takes longer than standing up.
    opening = near(opening, w.quiet, dt, opening < w.quiet ? 1.25 : 1.5)
    levels(w, room.size)
    if (w.quiet > 0.06 === slipped) return
    slipped = !slipped
    own(slipped ? 'headphones' : 'pads', 0.76)
  }

  // How much of the music is left while she sits. A place may say that some or all of it stays.
  const through = (stays = 0) => 1 - 0.985 * ease(Math.min(1, opening * 1.16)) * (1 - stays)

  const levels = (w, size) =>
    out.levels({
      effects: volume * mix.effects,
      ambience: volume * mix.ambience * (time < hushed ? 0 : 0.36 + 1.45 * ease(opening)),
      open: ease(opening),
      size,
    })

  function look(w, h, dt) {
    untilRoom -= dt
    if (untilRoom > 0) return
    untilRoom = 0.2
    room = roomAround(w, h)
  }

  return {
    /** One frame with her in a land. `weather` is what the sky does over it. */
    update(g, dt, event, weather) {
      const w = g.wild
      const h = g.hero
      const here = w.lands.get(g.land)
      const place = here ? placeOf(here.def) : (stage.place ?? placeOf({ id: 'between' }))
      time += dt
      out.step?.(dt)
      if (g.land !== land) {
        // The first look at a land that no save remembers.
        if (land === null) sky = 1
        land = g.land
        const known = greeted.get(w) ?? new Set()
        greeted.set(w, known)
        const rooms = [...w.seen].filter((key) => key.startsWith(land + ':')).length
        stage.greeting = rooms < 2 && !known.has(land)
        known.add(land)
        untilRoom = 0
      }
      look(w, h, dt)
      sky = near(sky, room.sky, dt, 0.8)

      world = w
      const inside = roomOf(here, h)
      const pace = h.swimming ? Math.hypot(h.vx, h.vy) : Math.abs(h.hold ? h.vy : h.vx)
      const pushed = h.ride ? 1 : Math.min(1, pace / speed)
      moving += (pushed - moving) * (1 - Math.exp(-dt * (pushed > moving ? 5 : 2)))
      Object.assign(stage, {
        place,
        moving,
        dark: w.dark,
        ride: !!h.ride,
        night: weather.darkness,
        under: h.swimming ? 1 : 0.3 * (1 - sky),
        old: !!h.old,
        mood: mood(dt, place, w, here, inside),
      })

      // Felt stops even her own feet. Keep the clock going and discard what she misses.
      const deaf = here?.def.hears?.deaf?.(h.x, h.y - 8, w, here) || here?.def.sound?.silent?.(w, here)
      const wind = weather.wind * (place.wind ?? 1) * sky * stage.mood.wind
      const music = airs(dt, {
        air: deaf ? 'hush' : airOf(inside?.air ?? place.air, w, here),
        night: weather.darkness,
        rain: weather.rain * sky,
        gust: Math.abs(wind),
        quiet: w.quiet,
        tail: room.tail,
      })
      const silent = time < hushed
      const wanted = silent ? 0 : music * (w.rewinding ? 0.15 : 1) * (w.paper ? 0.6 : 1)
      left = near(left, wanted, dt, silent || w.rewinding ? 6 : 0.9)
      if (deaf) left = 0
      else headphones(w, dt)
      sound.update(dt, {
        x: h.x,
        y: h.y,
        land: stage,
        intensity: moving,
        night: weather.darkness,
        wind: clamp(wind * 0.6, -1, 1),
        rain: weather.rain,
        water: h.swimming ? 0.35 : (place.water ?? 0),
        interior: 1 - sky,
        volume,
        music: mix.music * left * through(stage.mood.stays),
        ambience: deaf ? 0 : 0.53,
        effects: deaf ? 0 : mix.effects,
      })
      if (deaf) {
        held(w, h, 0)
        out.stop()
        w.noises.length = 0
        walk(w, h, place.steps, { ...weather, sky }, dt, true)
        slipped = w.quiet > 0.06
        opening = w.quiet
        load = w.carried
        umbrella = w.gear?.tools?.umbrella?.open === 1
        return
      }
      held(w, h, silent ? 0.04 : 1)
      const noises = listen(w, h, event)
      hands(w, h, event, noises)
      walk(w, h, place.steps, { ...weather, sky }, dt, marked(noises, h))
    },
    // In houses and on the voyage there is no plane to look into.
    travel(h, surface, dt, reset) {
      if (reset) walk = feet(own)
      out.levels({ effects: volume * mix.effects, ambience: volume * mix.ambience, open: 0, size: 0 })
      walk(null, h, surface, null, dt)
    },
    /** One frame on an old trail, where only what was added to it is heard from here. */
    beside(g, dt, event, surface, reset) {
      const w = g.wild
      time += dt
      out.step?.(dt)
      land = null
      look(w, g.hero, dt)
      sky = near(sky, room.sky, dt, 0.8)
      headphones(w, dt)
      held(w, g.hero)
      const noises = listen(w, g.hero, event)
      hands(w, g.hero, event, noises)
      if (reset) walk = feet(own)
      walk(w, g.hero, surface, null, dt, marked(noises, g.hero))
      return through() * (time < hushed ? 0 : 1)
    },
    /** How closed in it sounds: in the caves of the old trails, or just after she came out of a land. */
    shelter: () => 1 - sky,
    stop() {
      out.stop()
      walk = feet(own)
      load = null
      umbrella = false
      opening = 0
      slipped = false
      moving = 0
      untilRoom = 0
    },
  }
}

const marked = (noises, h) =>
  noises.some((one) => one.material && acts.has(one.sound) && Math.hypot(one.x - h.x, one.y - h.y) < 24)

function roomOf(land, h) {
  if (!land?.sheet) return null
  const { owner, cols, rows } = land.sheet
  const col = colOf(h.x) - land.col0
  const row = rowOf(h.y - 8) - land.row0
  if (col < 0 || col >= cols || row < 0 || row >= rows) return null
  return land.def.rooms[owner[row * cols + col]]
}
