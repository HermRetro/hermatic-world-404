import { emit } from '../../../lighting/lights.js'
import { size } from '../../kit/tiles.js'
import { toward } from '../../kit/parts/machinery.js'
import { prompts } from '../../words.js'
import { xOf, yOf } from '../look/where.js'

// Furniture of a town where every drawer has something in it. A drawing hangs over a piece of `furniture/`, in the
// pixels of that piece, and moves for a moment when E is pressed. Nothing depends on it, so it stands back behind
// whatever else is near, and in the air E stays her screen.
const R = Math.round

const kind = {
  passing: true,
  first: () => -20,
  start(it) {
    it.k = it.want = it.n = it.since = 0
    it.next = []
  },
  prompt: (it, w) => (w.hero.ground && !it.want ? prompts[it.word] : null),
  use(it, w) {
    it.want = 1
    it.n++
    it.since = w.time
    // `sounds` is a list of [voice, seconds after, options].
    it.next = it.sounds.map(([name, late = 0, more = {}]) => [name, w.time + late, more])
    speak(it, w)
    return 'operate'
  },
  step(it, w, dt) {
    if (!it.want && !it.k) return
    speak(it, w)
    if (w.time - it.since > it.lasts) it.want = 0
    it.k = toward(it.k, it.want, dt * it.brisk)
  },
  paint(it, b, w) {
    if (!it.k) return
    const { ctx } = b
    ctx.save()
    ctx.translate(it.left, it.top)
    const age = w.reduced ? it.lasts * 0.5 : w.time - it.since
    it.shows(b, { k: w.reduced ? 1 : it.k, n: it.n, age, w: it.wide, h: it.high, glow: glow(ctx) })
    ctx.restore()
  },
}

const glow = (ctx) => (x, y, radius, color, strength) => emit(ctx, x, y, radius, color, strength)

function speak(it, w) {
  while (it.next.length && it.next[0][1] <= w.time) {
    const [name, , more] = it.next.shift()
    w.noise(name, it.x, it.y - it.h / 2, { volume: 0.7, ...more })
  }
}

/**
 * `from`, `to`, `floor` and `h` are those of the piece it belongs to. `[u, v, w, h]` is the place on it that
 * answers. `shows(b, { k, n, age, w, h, glow })` draws: `k` goes to 1 and back, `n` counts how often it was asked.
 *
 * @param {number} from
 * @param {number} to
 * @param {number} floor
 * @param {number} high
 * @param {number[]} spot
 * @param {Record<string, any>} options
 * @param {(b: any, s: any) => void} shows
 */
export function fuss(from, to, floor, high, [u, v, w, h], options, shows) {
  const { dy = 0, out = 0, ...more } = options
  const left = R(xOf(from)) - out
  const top = R(yOf(floor)) - high + dy
  return {
    kind,
    x: left + u + w / 2,
    y: top + v + h,
    w,
    h,
    left,
    top,
    wide: (to - from + 1) * size + 2 * out,
    high,
    shows,
    word: 'touch',
    sounds: [],
    lasts: 1.6,
    brisk: 5,
    layer: -1,
    free: true,
    era: 'now',
    ...more,
  }
}
