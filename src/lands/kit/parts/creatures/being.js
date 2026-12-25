import { speck } from '../../paint/raster.js'
import { drop } from './mouths.js'
import { upended } from '../loads/side.js'

// What all animals share: a clock of their own, ears, a little fear and the sense
// of how near she is and how she moves. Each animal only says what it does with it.
//
// Every one of them takes these options besides its own:
//   when    it is only there while this signal holds
//   dye     other colours, by the letters its drawings are written in
//   range   how far it strays from home, in pixels
//   tune    the name of the one tune it answers; without it, any tune will do
//   turned  it lives on the ceiling: it falls upwards and is drawn standing on its head. A kind that
//           draws that itself says `turns: true`
/** What frightens everybody. */
export const startling = new Set(['thud', 'crack', 'roar', 'pop'])

const seedOf = (text) => {
  let n = 7
  for (const char of text) n = (n * 31 + char.charCodeAt(0)) % 2147483647
  return n
}

// How long they look at something that was finished.
const regarding = 1.2
const standing = (it, w) => {
  const x = Math.round(it.x)
  const y = Math.round(it.y)
  return !!it.under || w.plane.filled(x, y, y + 2) || w.plane.boards(x, y)
}

/** An animal's kind. `start`, `step`, `hear` and `paint` are its own; the rest is taken care of. */
export function being(name, hooks) {
  const { start, step, hear, ...rest } = hooks
  const kind = { name, returns: true, layer: 1 }
  for (const [hook, does] of Object.entries(rest))
    kind[hook] =
      typeof does === 'function' && hook !== 'seat'
        ? (it, ...more) => (it.away ? null : does(it, ...more))
        : does
  if (!rest.turns)
    for (const hook of ['paint', 'over', 'near']) {
      const draw = kind[hook]
      if (!draw) continue
      kind[hook] = (it, b, w, t) =>
        it.turned ? upended(it, b, () => draw(it, b, w, t)) : draw(it, b, w, t)
    }
  kind.start = (it, w) => {
    it.seed = seedOf(it.id)
    it.clock = 0
    it.moodAt = 0
    it.dir = it.face ?? (it.seed % 2 ? 1 : -1)
    it.fear = it.regards = 0
    it.vx = it.vy = 0
    it.under = null
    it.upwards ??= !!it.turned
    it.turned = it.upwards
    if (it.turned && it.hang) it.y = it.homeY + it.h
    // Whatever it had in its mouth stays where it was. Nothing is held by a game that was just loaded.
    drop(w, it)
    it.has = null
    it.away = !w.meets(it)
    start?.(it, w)
  }
  kind.step = (it, w, dt) => {
    it.away = !w.meets(it)
    if (it.away) return void drop(w, it)
    it.clock += dt
    const h = w.hero
    it.gap = Math.hypot(h.x - it.x, h.y - 16 - (it.y - it.h / 2))
    it.fear = Math.max(0, it.fear - dt * 0.6)
    if (it.gap < (it.shy ?? 70) && hasty(h) && !w.reeling) it.fear = Math.min(1, it.fear + dt * 6)
    if (w.time < it.regards && !it.fear) return
    step(it, w, dt)
  }
  // Something was finished near it, see `done`. Whatever has its feet on the ground stops and looks.
  kind.regard = (it, w, x) => {
    if (it.away || it.fear || !standing(it, w)) return
    it.regards = w.time + regarding
    if (Math.abs(x - it.x) > 4) it.dir = Math.sign(x - it.x)
  }
  const { paint } = kind
  if (paint)
    kind.paint = (it, b, w, t) => {
      // Its head goes up, and with it everything else, for as long as a hop lasts.
      const up = !w.reduced && it.regards - w.time > regarding - 0.2
      if (!up) return paint(it, b, w, t)
      b.ctx.save()
      b.ctx.translate(0, -2)
      paint(it, b, w, t)
      b.ctx.restore()
    }
  kind.hear = (it, w, call) => {
    if (it.away) return
    if (startling.has(call.name)) it.fear = 1
    hear?.(it, w, call)
  }
  return kind
}

/** Whether she is running, jumping or falling rather than sneaking about. */
export const hasty = (h) => Math.abs(h.vx) > 110 || (!h.ground && !h.hold && Math.abs(h.vy) > 90)

/** Changes what an animal is busy with and starts counting from there. */
export function mood(it, name) {
  if (it.mood === name) return
  it.mood = name
  it.moodAt = it.clock
}

/** How long it has been in its present mood, in seconds. */
export const since = (it) => it.clock - it.moodAt

/** The next piece of chance of an animal, 0 to 1 and the same every time it is played. */
export function luck(it) {
  it.seed = (it.seed * 16807) % 2147483647
  return it.seed / 2147483647
}

/** True a few times a second, never for all animals at once. For anything that looks around. */
export const beat = (it, w, every = 12) => (w.ticks + (it.homeX | 0)) % every === 0

/** Whether a sound is the tune this animal likes. */
export const pleases = (it, name) => name.startsWith('tune:') && (!it.tune || name === 'tune:' + it.tune)

/** The nearest thing awake within `reach` that passes the test. */
export function nearest(it, w, reach, test) {
  let best = null
  for (const other of w.awake) {
    if (other === it || other.gone || other.away) continue
    const gap = Math.hypot(other.x - it.x, other.y - it.y)
    if (gap >= reach || !test(other)) continue
    best = other
    reach = gap
  }
  return best
}

/** The nearest animal of a certain name. */
export const kin = (it, w, name, reach) => nearest(it, w, reach, (other) => other.kind.name === name)

/** Whether the eyes are shut for a moment. */
export const blinks = (it, t, every = 3.4) => {
  const u = t + (it.homeX % 97) * 0.13
  return (
    u % every < 0.13 ||
    (speck(Math.floor(u / every), it.homeX | 0) < 0.3 && u % every < 0.4 && u % every > 0.27)
  )
}

/** One pixel of breath, up and down. */
export const breath = (it, w, t, pace = 1.7) =>
  w.reduced ? 0 : Math.sin(t * pace + it.homeX) > 0.35 ? 1 : 0
