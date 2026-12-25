import { mood, since, beat } from './being.js'
import { animal } from './manners.js'
import { groundAt } from '../../steer.js'
import { emit } from '../../../../lighting/lights.js'
import { ink, plum, violet, cream } from '../../../../art/brush.js'

// Beetles that carry the page away, a pixel at a time, and put it together again
// somewhere else.
const grain = 3
const tones = {
  P: '#ffcc87',
  R: '#bf7161',
  T: '#4a9392',
  M: '#99e3ca',
  C: '#fff3bb',
  V: '#7d6a94',
  K: ink,
}
const heart = ['.RR.RR.', 'RPRRRRR', 'RRRRRRR', '.RRRRR.', '..RRR..', '...R...']

const kind = animal('beetles', {
  holds: () => true,
  layer: 1,
  start(it, w) {
    survey(it, w)
    // From the bottom up, so that every pixel has something to stand on.
    it.cells = []
    for (let v = it.picture.length - 1; v >= 0; v--)
      for (let u = 0; u < it.picture[v].length; u++)
        if (it.picture[v][u] !== '.') it.cells.push({ u, v, tone: tones[it.picture[v][u]] })
    it.done = w.kept(it) ? it.cells.length : 0
    if (it.done && it.sets) w.set(it.land, it.sets, true)
    // Where each one is on its round: out with a pixel, back without.
    it.at = Float32Array.from({ length: it.count }, (_, n) => -n * 13)
    it.stop = Infinity
    mood(it, 'work')
  },
  step(it, w, dt) {
    if (beat(it, w, 8)) it.stop = blocked(it, w)
    if (it.fear > 0.4) return void mood(it, 'freeze')
    if (it.mood === 'freeze') {
      if (since(it) < (it.lamps ? 3 : 1.4) || it.fear > 0) return
      mood(it, 'work')
    }
    if (it.done === it.cells.length) return
    const long = it.path.length * 2 - 2
    const pace = it.speed * dt
    for (let n = 0; n < it.count; n++) {
      const from = it.at[n]
      const next = from + pace
      // Nobody climbs over what lies in the road, or over the one in front.
      const out = from < long
      const place = out ? from : 2 * long - from
      if (out && place < it.stop && place + pace >= it.stop - 5) continue
      if (!out && place > it.stop && place - pace <= it.stop + 5) continue
      const ahead = it.at[(n + it.count - 1) % it.count]
      if (n && ahead - from < 9 && ahead > from) continue
      it.at[n] = next
      if (from < long && next >= long) lay(it, w)
      if (next >= 2 * long) it.at[n] = 0
    }
  },
  // Frightened, they put out their lamps and hold their breath.
  light(it) {
    if (!it.lamps || it.mood === 'freeze') return null
    const lights = []
    for (let n = 0; n < it.count; n++) {
      if (it.at[n] < 0) continue
      const { x, y } = place(it, it.at[n])
      lights.push({ x, y: y - 6, radius: 26 })
    }
    return lights
  },
  paint(it, b, w, t) {
    burrow(it, b)
    const end = it.path.at(-1)
    const wide = it.picture[0].length
    const left = Math.round(end.x + it.way * 10 - (it.way < 0 ? wide * grain : 0))
    const top = Math.round(end.y) - it.picture.length * grain
    // Marks scratched into the ground say how large it is going to be.
    b.d(cream, left - 2, end.y - 1, 1, 2)
    b.d(cream, left + wide * grain + 1, end.y - 1, 1, 2)
    for (let n = 0; n < it.done; n++) {
      const { u, v } = it.cells[n]
      b.d(
        ink,
        left + u * grain - 1,
        top + v * grain - 1,
        grain + 2,
        grain + (v < it.picture.length - 1 ? 2 : 1),
      )
    }
    for (let n = 0; n < it.done; n++) {
      const { u, v, tone } = it.cells[n]
      b.d(tone, left + u * grain, top + v * grain, grain, grain)
    }
    const long = it.path.length * 2 - 2
    const ready = it.done === it.cells.length
    for (let n = 0; n < it.count; n++) {
      const s = it.at[n]
      if (s < 0 && !ready) continue
      const out = s < long
      const { x, y } = place(it, s)
      const dir = (out ? 1 : -1) * it.way
      const walks = it.mood === 'work' && !ready && !w.reduced
      one(b, Math.round(x), Math.round(y), dir, walks ? Math.floor(t * 9 + n) % 2 : 0)
      if (it.lamps) {
        const lit = it.mood !== 'freeze'
        b.d(ink, Math.round(x) - dir * 3 - 1, Math.round(y) - 6, 3, 3)
        b.d(lit ? '#fff5d9' : violet, Math.round(x) - dir * 3, Math.round(y) - 5, 1, 1)
        if (lit) emit(b.ctx, x, y - 5, 26, '#99e3ca', 0.4)
      }
      if (!out || ready) continue
      const { tone } = it.cells[(it.done + n) % it.cells.length]
      // Frightened, they lie flat, and only what they carry sticks out.
      const v = it.mood === 'freeze' ? 5 : 8
      b.d(ink, x - 2, y - v, 5, 5)
      b.d(tone, x - 1, y - v + 1, 3, 3)
    }
  },
})

// Where the one is that has gone `s` pixels of its round, out and back.
const place = (it, s) => {
  const long = it.path.length * 2 - 2
  return spot(it, Math.max(0, s < long ? s : 2 * long - s))
}

function one(b, x, y, dir, foot) {
  b.d(ink, x - 3, y - 4, 7, 4)
  b.d(ink, x - 2, y - 5, 5, 1)
  b.d('#2f6f7d', x - 2, y - 4, 5, 2)
  b.d('#99e3ca', x - (dir > 0 ? 1 : 0), y - 4, 2, 1)
  b.d(ink, x + dir * 4, y - 3, 1, 2)
  b.d('#e17c50', x + dir * 4, y - 4 + foot)
  b.d(ink, x - 3 + foot, y)
  b.d(ink, x + 2 - foot, y)
}

// Where the pixels come from the ground has teeth marks, all of them square.
function burrow({ path }, b) {
  const { x, y } = path[0]
  b.d(ink, x - 9, y - 1, 18, 3)
  b.d('#0b1026', x - 6, y - 1, 12, 5)
  for (const [u, v, tone] of [
    [-9, -4, violet],
    [-9, -1, plum],
    [6, -1, violet],
    [-3, 4, '#0b1026'],
  ])
    b.d(tone, x + u, y + v, 3, 3)
}

function survey(it, w) {
  const [dx] = it.to
  it.way = Math.sign(dx) || 1
  it.path = [{ x: it.homeX, y: it.homeY }]
  for (let u = 2; u <= Math.abs(dx); u += 2) {
    const x = it.homeX + it.way * u
    const y = groundAt(w, x, it.path.at(-1).y, 18)
    // Where the ground ends, their road ends too.
    if (y === null) break
    it.path.push({ x, y })
  }
}

function spot({ path }, s) {
  const n = Math.min(path.length - 1, s / 2)
  const a = path[Math.floor(n)]
  const c = path[Math.min(path.length - 1, Math.floor(n) + 1)]
  const u = n % 1
  return { x: a.x + (c.x - a.x) * u, y: a.y + (c.y - a.y) * u }
}

/** How far along the road something lies on it, or Infinity. */
function blocked(it, w) {
  let first = Infinity
  const check = (x, y, half) => {
    const s = (x - it.homeX) * it.way
    if (s < -half || s > it.path.length * 2 + half) return
    const here = spot(it, Math.max(0, Math.min(it.path.length * 2 - 2, s)))
    if (Math.abs(here.y - y) < 10) first = Math.min(first, Math.max(0, s - half))
  }
  const h = w.hero
  if (h.ground) check(h.x, h.y, 8)
  for (const other of w.awake)
    if (other.what && other !== w.carried && !other.broken) check(other.x, other.y, other.w / 2)
  return first
}

function lay(it, w) {
  if (it.done >= it.cells.length) return
  it.done++
  w.noise('tick', it.path.at(-1).x, it.path.at(-1).y, { note: it.done % 7 })
  if (it.done < it.cells.length) return
  if (it.keep) w.keep(it)
  if (it.sets) w.set(it.land, it.sets, true, it.keep)
  w.call('found', it.path.at(-1).x, it.path.at(-1).y - 10, it, 160)
}

/**
 * Beetles that carry single pixels along the ground to `to: [dx]` and set them up there, row by row, as
 * `picture`: rows of letters (P peach, R rose, T teal, M mint, C cream, V violet), a clue or a sign. Once it is
 * whole, the signal `sets` goes on, for good with `keep` (give it an `id` then). Anything in their road stops
 * them until it is taken away, she included; running feet make them lie flat. With `lamps: true` each has a
 * small lamp on its back, and puts it out for three seconds when it is frightened.
 */
export const beetles = (options = {}) => ({
  kind,
  w: 12,
  h: 6,
  count: 7,
  speed: 21,
  to: [120],
  picture: heart,
  shy: 60,
  ...options,
})
