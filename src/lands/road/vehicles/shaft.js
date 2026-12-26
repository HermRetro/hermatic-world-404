import { ride } from '../../kit/parts/rides/ride.js'
import * as art from '../../kit/parts/rides/art.js'
import { footAt } from '../../kit/parts/rides/path.js'
import { earth, backing } from '../../kit/paint/matter.js'
import { ink, peach } from '../../../art/brush.js'
import { prompts } from '../../words.js'

// What the ways between two old mouths have in common: the rock they are cut through, the bell at each end
// and the frame that carries a wheel over the steps.
const R = Math.round
const { iron, wood } = art

const rock = (rim, near, deep, tones) => ({
  materials: {
    1: earth({
      floor: [rim, near, deep, '#1d2140'],
      roof: [near, deep, '#1a1d3a'],
      side: [near, deep, '#191d39'],
    }),
  },
  back: backing({ tones, reach: 24 }),
})

/** What a way is dug through, in the colours of the cave it leads to. */
export const soils = {
  red: rock('#a45658', '#5c3249', '#33233f', ['#17152f', '#20193a', '#2c1f41', '#3a2645']),
  teal: rock('#4f9aa0', '#285069', '#1d3050', ['#121a35', '#152340', '#19304d', '#1f3e5a']),
  violet: rock('#8b72c0', '#4a3a72', '#2b2650', ['#15163a', '#1c1b45', '#262052', '#312863']),
}

/** The upper end of a shaft. */
export const top = (it) => it.ends[0].y
export const foot = (it) => it.ends[1].y
export const depth = (it) => (it.y - top(it)) / (foot(it) - top(it))

/** Where the counterweight hangs: down in the rock while she is up, and never above the road. */
export const twinY = (it) => foot(it) - 6 - depth(it) * (foot(it) - top(it) - 84)

/**
 * A ride down an old flight of steps. Everything of `ride` goes, and more of the same for all: Down at the
 * upper mouth, Climb at the lower one, a bell that calls it, and no swaying when motion is reduced. `soil` is
 * what it is dug through, `landing(b, end, it, w, t)` draws what stands at the halfway beside the bell,
 * which hangs on the side `hook` of it, 1 or -1.
 * @param {any} own
 */
export const lift = ({ soil, step, bore, post, landing, paint, near, ...more }) =>
  ride({
    w: 32,
    h: 44,
    // Anywhere under the wheel.
    reach: 22,
    word: (_, which) => (which ? prompts.climb : prompts.down),
    call: prompts.ring,
    atop: true,
    pull: 0.1,
    bore: { w: 44, h: 50, open: true, look: soils[soil], ...bore },
    step(it, w, dt) {
      it.even = w.reduced
      step?.(it, w, dt)
    },
    post(b, end, it, w, t) {
      if (end.which < 2) caller(b, end, w, end.which ? -1 : 1)
      post?.(b, end, it, w, t)
    },
    ledge(b, end, it, w, t) {
      caller(b, end, w, it.hook ?? 1, 23)
      landing?.(b, end, it, w, t)
    },
    // On foot she passes in front of the whole vehicle. Only a passenger
    // stands behind its rim, between boarding and stepping back out.
    paint(it, b, w, t) {
      paint(it, b, w, t)
      if (it.trip?.phase !== 'go') near?.(it, b, w, t)
    },
    near: near && ((it, b, w, t) => it.trip?.phase === 'go' && near(it, b, w, t)),
    ...more,
  })

/** A bell on a short iron arm. It swings for a moment after she has rung for the ride. */
function caller(b, { x, y, rung = -9 }, w, side, off = 28) {
  const u = x + side * off
  const foot = footAt(w, u, y, 24) ?? y
  const since = w.time - rung
  const swing = w.reduced || since > 2 ? 0 : Math.sin(since * 13) * 3 * (1 - since / 2)
  b.d(ink, u - 1, foot - 33, 4, 35)
  b.d(iron.dark, u, foot - 32, 2, 33)
  b.d(iron.light, u, foot - 32, 1, 20)
  b.d(ink, side > 0 ? u - 8 : u, foot - 34, 11, 3)
  b.d(iron.face, side > 0 ? u - 7 : u + 1, foot - 33, 9, 1)
  art.bell(b, u - side * 6 + (side < 0 ? 1 : 0), foot - 24, swing, 6)
}

/** A frame over the steps with its feet on both sides of them, for whatever a wheel hangs from. */
export function gantry(b, w, { x, y }, high, half = 25, tones = wood) {
  for (const side of [-1, 1]) {
    const u = x + side * half
    const foot = footAt(w, u, y, 24) ?? y
    art.beam(b, u, y - high + 2, foot + 4, 5, tones)
    b.line(ink, u - side * 2, y - high + 14, u - side * 11, y - high + 4, 3)
    b.line(tones.face, u - side * 2, y - high + 14, u - side * 11, y - high + 5)
  }
  b.d(ink, x - half - 5, y - high - 2, 2 * half + 10, 7)
  b.d(tones.dark, x - half - 4, y - high - 1, 2 * half + 8, 5)
  b.d(tones.face, x - half - 4, y - high - 1, 2 * half + 8, 3)
  b.d(tones === wood ? peach : tones.light, x - half - 4, y - high - 1, 2 * half + 8, 1)
}

/** A window somebody has left a light in, `wide` by `tall`, its sill at `y`. */
export function pane(b, x, y, wide, tall) {
  x -= R(wide / 2)
  b.d(ink, x - 3, y - tall - 3, wide + 6, tall + 7)
  b.d(wood.dark, x - 2, y - tall - 2, wide + 4, tall + 4)
  b.d(wood.face, x - 2, y - tall - 2, wide + 4, 1)
  b.d('#a85c50', x, y - tall, wide, tall)
  b.d('#ed965b', x + 1, y - tall + 1, wide - 2, tall - 2)
  b.d(ink, x - 4, y + 1, wide + 8, 4)
  b.d(peach, x - 3, y + 1, wide + 6, 1)
  b.d(wood.face, x - 3, y + 2, wide + 6, 2)
}
