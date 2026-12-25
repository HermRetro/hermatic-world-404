import { emit } from '../../../lighting/lights.js'
import { surfaceFrom } from '../../kit/parts/rides/path.js'
import { done } from '../../kit/parts/finds/done.js'
import { tones, twinned } from '../look/stones.js'
import { sling } from './stone.js'
import { isBell } from './voices.js'

// The stone with two halves. Each lights when its voice arrives. If the other one follows quickly enough both
// stay lit for good. How close it was can be seen afterwards on the line between them: it shines, and the
// closer the two were the higher.
const [nearly, most, remembers] = [1, 0.6, 3]
const R = Math.round

const solved = (it, w) => (it.sets ? w.on(it.land, it.sets) : w.kept(it))

function arrive(it, w, n) {
  it.lit[n] = w.time
  const apart = w.time - it.lit[1 - n]
  if (solved(it, w)) return
  if (apart <= it.within + it.eased) return void done(w, it)
  if (apart > nearly) return
  it.close = 1 - apart / nearly
  it.closeAt = w.time
  it.eased = Math.min(Math.max(0, most - it.within), it.eased + it.widens)
  w.noise('doubt', it.x, it.y - 16, { volume: 0.6 })
}

const kind = {
  layer: -2,
  start(it, w) {
    it.lit = [-99, -99]
    it.shook = it.closeAt = -99
    it.close = it.eased = 0
    it.roof = it.slung ? (surfaceFrom(w, it.x, it.y - it.h - 8, 400, -1) ?? it.y - 90) : null
  },
  hear(it, w, call) {
    // All voices at once: it cannot tell one from the other and only shivers.
    if (isBell(call)) return void (it.shook = w.time)
    const n = it.voices.indexOf(call.voice)
    if (n >= 0) arrive(it, w, n)
  },
  light: (it, w) => ({ x: it.x, y: it.y - 16, radius: solved(it, w) ? 70 : 40 }),
  paint: (it, b, w) => it.wet || kind.show(it, b, w),
  over: (it, b, w) => it.wet && kind.show(it, b, w),
  show(it, b, w) {
    const both = solved(it, w)
    if (it.slung) sling(it, b)
    const past = w.time - it.shook
    const shiver = !w.reduced && past < 0.6 ? R(Math.sin(past * 40)) : 0
    for (const [n, one] of twinned(it.voices).halves.entries()) {
      const since = w.time - it.lit[n]
      const on = both || since < it.within + it.eased
      const x = it.x + shiver * (n ? 1 : -1)
      ;(on ? one.lit : one.dull)(b.ctx, x, it.y)
      const rest = Math.max(0.4, 0.9 - since * 0.4)
      emit(b.ctx, it.x + (n ? 9 : -9), it.y - 16, both ? 56 : 40, tones[one.voice].glow, on ? 0.9 : rest)
    }
    seam(it, b, w, both)
  },
}

// The line where the two halves meet.
function seam(it, b, w, both) {
  const past = w.time - it.closeAt
  const share = both ? 1 : past < remembers ? it.close : 0
  const tall = R(28 * share)
  if (!tall) return
  const pale = !both && past > remembers - 1
  b.d(pale ? '#a9a2c0' : '#fff3bb', it.x - 1, it.y - tall - 1, 2, tall)
  if (!pale) b.d('#ffffff', it.x - 1, it.y - tall - 1, 2, 2)
}

/**
 * The stone with two halves, one for each of `voices`.
 * - `sets` the signal that is on for good once both voices came in time
 * - `within` seconds between the two, 0.3; each near miss adds `widens` until it is 0.6, as long as she plays
 * - `slung` it hangs from the roof on chains, `wet` it is under water
 * @param {{ voices: string[], sets?: string, within?: number, widens?: number, slung?: boolean, wet?: boolean, [more: string]: any }} options
 */
export const twin = ({ voices, within = 0.3, widens = 0.1, ...more }) => ({
  kind,
  voices,
  within,
  widens,
  w: 32,
  h: 32,
  ...more,
})
