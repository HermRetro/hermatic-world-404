import { act } from '../../stance.js'
import { ring } from '../../kit/parts/finds/rings.js'
import { size } from '../../kit/tiles.js'
import { dry, wet } from './line.js'
import { isWet, onSide } from './sides.js'

// Small things that answer when they are touched, and nothing hangs on any of them. Most are two things in one
// place: a lamp in the library is an anemone in the sea, an armchair a clam. Each side has its own drawing and
// its own answer; which of them is there depends on where the line stands.
//
// A drawing is `{ w, h, word, lasts, voice, touch(it, w, h), paint(b, x, y, s) }`. In `s` stand `u`, how far the
// answer is, 0 to 1, or null when nothing happens, `t`, the time of the picture, `on` for things that are
// switched, `look`, the side she is on, and `it` and `w`.
const R = Math.round
const sideOf = (it, w) => (isWet(w, it.x, it.y - 4) ? wet : dry)
const toyOf = (it, w) => (sideOf(it, w) === wet ? it.sea : it.shore)

/** Where it stands on one side: the ground may lie lower there, or higher. */
function footOn(it, w, side) {
  if (it.free) return it.homeY
  const ground = (y) => w.plane.filled(R(it.homeX), R(y), R(y) + 1, false, side)
  for (let v = 0; v < 6 * size; v++) {
    if (!ground(it.homeY - 6)) {
      if (ground(it.homeY + v)) return it.homeY + v
    } else if (!ground(it.homeY - 6 - v)) return it.homeY - 5 - v
  }
  return it.homeY
}

const kind = {
  layer: 0,
  start(it, w) {
    it.since = -99
    it.on = it.lit !== false
    it.turns = 0
    it.foot = { [dry]: footOn(it, w, dry), [wet]: footOn(it, w, wet) }
    it.y = it.foot[sideOf(it, w)]
  },
  step(it, w, dt) {
    if (it.place) [it.x, it.y] = it.place(w, it)
    else it.y = it.foot[sideOf(it, w)]
    const toy = toyOf(it, w)
    it.h = toy?.h ?? 16
    toy?.step?.(it, w, dt)
  },
  // Whatever can be carried, talked to or solved is always meant first.
  first: () => -12,
  prompt: (it, w) => toyOf(it, w)?.word?.(it) ?? null,
  use(it, w, h) {
    const toy = toyOf(it, w)
    it.since = w.time
    it.turns++
    it.on = !it.on
    if (toy.voice) w.noise(toy.voice, it.x, it.y - toy.h / 2, toy.sounds)
    ring(w, it.land, it.x, it.y - toy.h / 2, { to: 12 + toy.w / 2, lasts: 0.6 })
    toy.touch?.(it, w, h)
    if (it.turns % 3 === 1) act(h, 'tilt')
    return 'operate'
  },
  landed(it, w) {
    const toy = toyOf(it, w)
    if (toy?.seat && w.time - it.since > 1) {
      it.since = w.time
      w.noise(toy.voice, it.x, it.y - 10, toy.sounds)
    }
  },
  box(it, w) {
    const toy = toyOf(it, w)
    if (!toy?.seat) return null
    const [half, top] = toy.seat
    return {
      left: it.x - half,
      right: it.x + half,
      top: it.y - top,
      bottom: it.y - top + 4,
      ledge: true,
    }
  },
  light(it, w) {
    const shine = it.on && toyOf(it, w)?.shine
    return shine ? { x: it.x, y: it.y - shine.up, radius: shine.radius } : null
  },
  paint(it, b, w, t) {
    for (const [side, toy] of [
      [dry, it.shore],
      [wet, it.sea],
    ]) {
      if (!toy) continue
      const age = w.time - it.since
      const u = age < toy.lasts ? (w.reduced ? 0.5 : age / toy.lasts) : null
      const y = it.place ? it.y : it.foot[side]
      const wide = toy.w / 2 + 12
      onSide(b, it, side, [it.x - wide, it.x + wide], () =>
        toy.paint(b, R(it.x), R(y), {
          u,
          t: w.reduced ? 0 : t,
          on: it.on,
          look: Math.sign(w.hero.x - it.x) || 1,
          turns: it.turns,
          it,
          w,
        }),
      )
    }
  },
}

/** `pair(shore, sea, options)`: one of them may be null. `place(w, it)` holds it on something that moves. */
export const pair = (shore, sea = null, more = {}) => ({
  kind,
  shore,
  sea,
  w: (shore ?? sea).w,
  h: (shore ?? sea).h,
  reach: 8,
  ...more,
})
