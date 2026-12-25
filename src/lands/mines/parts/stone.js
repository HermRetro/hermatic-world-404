import { emit } from '../../../lighting/lights.js'
import { ink } from '../../../art/brush.js'
import { chain, iron } from '../../kit/parts/rides/art.js'
import { surfaceFrom } from '../../kit/parts/rides/path.js'
import { stone as drawing, tones, twinned } from '../look/stones.js'
import { afterglow, listening } from './passing.js'

// The stones as they stand there. They answer a ring of their own voice with light: it runs from the foot to
// the tip in a third of a second, and then sinks. That they are struck and answer with sound belongs to the
// puzzles, which may take `kind` and add to it.
const [sweep, sinks] = [0.35, 4]

// The lit stone up to a height, for the light rises from the foot.
function rising(ctx, image, x, y, w, h, share) {
  const tall = Math.round((h + 4) * share)
  if (tall < 1) return
  ctx.save()
  ctx.beginPath()
  ctx.rect(x - w, y - tall, 2 * w, tall)
  ctx.clip()
  image(ctx, x, y)
  ctx.restore()
}

const lightOf = (it, w) => {
  const past = w.time - it.reached
  if (past < sweep) return past / sweep
  return afterglow(it, w, sinks)
}

export const kind = {
  ...listening,
  layer: -2,
  start(it, w) {
    listening.start(it)
    it.roof = it.slung ? (surfaceFrom(w, it.x, it.y - it.h - 8, 400, -1) ?? it.y - it.h - 60) : null
  },
  light: (it, w) => ({ x: it.x, y: it.y - it.h / 2, radius: it.radius * (0.7 + 0.3 * lightOf(it, w)) }),
  paint: (it, b, w) => it.wet || kind.show(it, b, w),
  // Under water it is drawn after the water, or one would not find it.
  over: (it, b, w) => it.wet && kind.show(it, b, w),
  show(it, b, w) {
    const { dull, lit } = drawing(it.voice, it.size)
    if (it.slung) sling(it, b)
    dull(b.ctx, it.x, it.y)
    const share = lightOf(it, w)
    rising(b.ctx, lit, it.x, it.y, it.w, it.h, share)
    const sung = w.on(null, 'mines/heart') ? 0.25 : 0
    emit(b.ctx, it.x, it.y - it.h / 2, it.radius, tones[it.voice].glow, 0.55 + sung + 0.6 * share)
  },
}

// It hangs in a cradle of iron, on two chains.
function sling({ x, y, w, h, roof }, b) {
  for (const side of [-1, 1]) {
    chain(b, x + side * (w / 2 + 3), roof - 3, y + 2)
    b.d(ink, x + side * (w / 2 + 3) - 4, roof - 4, 9, 6)
    b.d(iron.dark, x + side * (w / 2 + 3) - 3, roof - 3, 7, 4)
  }
  b.d(ink, x - w / 2 - 6, y - 1, w + 13, 7)
  b.d(iron.dark, x - w / 2 - 5, y, w + 11, 5)
  b.d(iron.face, x - w / 2 - 5, y, w + 11, 3)
  b.d(iron.light, x - w / 2 - 5, y, w + 11, 1)
  b.d(iron.deep, x - w / 2 - 5, y - h * 0.4, w + 11, 2)
}

/**
 * `voice` low, middle or high; `size` 0 great, 1 middle, 2 small. `slung`: it hangs from the roof on chains.
 * `wet`: it stands under water.
 * @param {{ voice: string, size?: number, slung?: boolean, wet?: boolean, radius?: number, [more: string]: any }} options
 */
export const stone = ({ voice, size = 0, ...more }) => {
  const { w, h } = drawing(voice, size)
  return { kind, voice, size, w, h, radius: [84, 62, 36][size], ...more }
}

const split = {
  layer: -2,
  start(it, w) {
    it.lit = [-99, -99]
    it.roof = it.slung ? (surfaceFrom(w, it.x, it.y - it.h - 8, 400, -1) ?? it.y - 90) : null
  },
  hear(it, w, { voice }) {
    const n = it.voices.indexOf(voice)
    if (n >= 0) it.lit[n] = w.time
  },
  light: (it) => ({ x: it.x, y: it.y - 16, radius: 40 }),
  paint: (it, b, w) => it.wet || split.show(it, b, w),
  over: (it, b, w) => it.wet && split.show(it, b, w),
  show(it, b, w) {
    const both = it.when && w.meets(it)
    if (it.slung) sling(it, b)
    for (const [n, one] of twinned(it.voices).halves.entries()) {
      const on = both || w.time - it.lit[n] < 0.3
      ;(on ? one.lit : one.dull)(b.ctx, it.x, it.y)
      emit(b.ctx, it.x + (n ? 9 : -9), it.y - 16, 40, tones[one.voice].glow, on ? 0.9 : 0.4)
    }
  },
}

/**
 * The stone with two halves. Each lights for 0.3 s when its voice arrives, both for good once `when` is on.
 * @param {{ voices: string[], when?: string, slung?: boolean, wet?: boolean, [more: string]: any }} options
 */
export const twin = ({ voices, when, ...more }) => ({
  kind: split,
  voices,
  when,
  w: 32,
  h: 32,
  ...more,
})
