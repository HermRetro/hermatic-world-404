import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../../art/brush.js'
import { roomy, shape } from './poses.js'

// The frames of everybody together: as many people as there are looks may be about.
const frames = new Map()
const limit = 320
let looks = 0
const foot = 6
// What an own drawing knows how to do. Everything else is done by everybody in the same way.
const usual = new Set(['idle', 'ask', 'walk', 'work'])

/**
 * Makes a look out of a drawing. Every frame is drawn once and then only copied.
 *
 * @param {{ size?: [number, number], steps?: number, pace?: number, tall?: number,
 *   draw?(b: any, p: any): void, parts?: any, live?: (b: any, p: any, t: number, w: any) => void,
 *   lamp?: { x: number, y: number, radius: number, color?: string, power?: number, hot?: boolean } | null,
 *   [more: string]: any }} look
 *   `steps` frames of work at `pace` a second. `draw` gets `{ act, n, gaze, turn, seen, mouth, blink, step }`
 *   and stands on 0, 0: `turn` is a head looking back, `seen` eyes that have left the work. `live` draws what
 *   drifts, `tall` is where a voice comes from. `parts` are the same body in pieces, see `poses.js`: from them
 *   come sitting, lying and every kind of work, and the whole figure when there is no `draw`.
 */
export function folk({ size = [72, 64], steps = 8, pace = 6, tall = 36, draw, parts, ...look }) {
  const mine = ++looks + '/'
  const own = (p) => draw && (!parts || (usual.has(p.act) && !p.job && !p.seat && !p.holds))
  function frame(p, dir) {
    const key =
      mine +
      p.act +
      (p.job ?? '') +
      (p.n ?? 0) +
      (p.gaze ?? 0) +
      (p.turn ? 't' : p.seen ? 's' : '') +
      (p.mouth ?? 0) +
      (p.blink ? 'b' : '') +
      (p.step ?? '') +
      (p.seat === undefined ? '' : 'h' + p.seat) +
      (p.holds ?? '') +
      (p.up ?? '') +
      (p.wears ?? '') +
      (p.home === false ? 'o' : '') +
      dir
    let image = frames.get(key)
    if (!image) {
      const [w, h] = own(p) ? size : roomy
      image = canvas(w, h)
      const ctx = image.getContext('2d')
      ctx.translate(dir < 0 ? w - (w >> 1) : w >> 1, h - foot)
      if (dir < 0) ctx.scale(-1, 1)
      if (own(p)) draw(brush(ctx, 77), p)
      else shape(brush(ctx, 77), p, parts)
      if (frames.size >= limit) frames.delete(frames.keys().next().value)
      frames.set(key, image)
    }
    return image
  }
  return {
    ...look,
    steps,
    pace,
    tall,
    parts,
    /** Draws one frame standing at `x`, `y`. */
    show(ctx, x, y, p, dir) {
      const image = frame(p, dir)
      ctx.drawImage(image, Math.round(x) - (image.width >> 1), Math.round(y) - image.height + foot)
    },
  }
}
