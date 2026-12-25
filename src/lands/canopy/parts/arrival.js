import { done } from '../../kit/parts/finds/done.js'

// A place a bough throws her to. Once she has come down here somebody leaves a light on for good.
const kind = {
  layer: -1,
  step(it, w) {
    if (w.kept(it) || !w.hero?.ground || !w.touching(it, w.hero, 0)) return
    if (it.by) {
      it.bough ??= it.land.things.find((one) => one.name === it.by)
      if (w.time - it.bough.threw > 4) return
    }
    done(w, it, { y: it.y - 26 })
  },
  paint: (it, b, w, t) => it.art?.(b, Math.round(it.x), Math.round(it.y), !!w.kept(it), t),
}

/**
 * `sets` a signal for good once she stands here. With `by`, the name of a bough, only if that one threw her.
 * `art(b, x, y, done, t)` draws what else shows it.
 *
 * @param {{ id: string, sets: string, by?: string, wide?: number, dx?: number, art?: Function }} options
 */
export const arrival = ({ wide = 4, ...more }) => ({ kind, w: wide * 16, h: 24, ...more })
