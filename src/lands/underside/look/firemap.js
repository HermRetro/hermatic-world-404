import { emit } from '../../../lighting/lights.js'
import { seen } from '../../kit/paint/flood.js'
import { fires } from '../../fires.js'

// The sky under this land is a map. Every fire she has lit or rested at, anywhere, is a warm star in it: one pixel
// for one square of the world, and turned over as in water, so what is high there is low here.
const R = Math.round
const S = Math.sin
const [cream, gold, ember, dull] = ['#fff3bb', '#ffcc87', '#ed965b', '#a4483f']
/** The one nobody lit burns from the first minute. */
export const nobodys = 'fire:underside-3'

/** From the left and the upper edge of the map, in squares. */
export const onMap = ({ x, y }) => [25 + (x + 12240) / 16, (3772 - y) / 16]
export const places = fires.map((one) => ({ ...one, map: onMap(one) }))
export const burns = (w, name) => name === nobodys || w.found.has(name)

// Where the map lies in the layer of the stars: from the isle one sees the fire of the isle.
const corner = [-200, 1092]

/** A star that flickers instead of twinkling; `flare` 0 to 1 makes it swell. */
export function star(b, x, y, t, flare = 0) {
  const beat = 0.5 + 0.5 * S(t * 4.1 + x) * S(t * 2.3 + y)
  const arm = 1 + R(2 * flare)
  b.d(ember, x - arm, y, 2 * arm + 1, 1)
  b.d(ember, x, y - arm - (beat > 0.7 ? 1 : 0), 1, 2 * arm + 1)
  b.d(gold, x - 1, y, 3, 1)
  b.d(cream, x, y, 1, 1)
  if (flare > 0.3) b.d(gold, x - 1, y - 1, 3, 3)
}

/** One she has not found: only its embers, and hollow, so that nobody needs the colour. */
export function cold(b, x, y) {
  b.d(dull, x - 1, y - 1, 3, 1)
  b.d(dull, x - 1, y + 1, 3, 1)
  b.d(dull, x - 1, y)
  b.d(dull, x + 1, y)
}

const restsAt = (w, { x, y }) => !!w.rest && w.rest.x === x && w.rest.y === y && w.hero.sit > 0

/** Drawn over the layer of the stars; `alone` leaves only the one nobody lit. */
export function fireStars(b, s, alone = false) {
  const { w, t } = s
  for (const one of places) {
    if (alone ? one.name !== nobodys : !burns(w, one.name)) continue
    const [x, y] = [R(corner[0] + one.map[0]), R(corner[1] + one.map[1])]
    if (x < s.left - 6 || x > s.right + 6 || y < s.top - 6 || y > s.bottom + 6) continue
    // The one she sits at goes up and down with its flames.
    const flare = restsAt(w, one) ? 0.6 + (w.reduced ? 0 : 0.4 * S(w.time * 2.4)) : 0
    star(b, x, y, t, flare)
    s.shine(x, y, 8 + 10 * flare, 0xffb07a, 0.5 + 0.4 * flare)
  }
}

/** The whole map across the picture, `part` 0 to 1 of the way out of the dark. */
export function chart(b, part, t) {
  const view = seen(b)
  const { ctx } = b
  const [wide, high] = [view.right - view.left, view.bottom - view.top]
  const scale = Math.min((wide - 36) / 1800, (high - 120) / 410)
  const [left, top] = [view.left + (wide - 1800 * scale) / 2, view.top + high * 0.42 - 205 * scale]
  ctx.save()
  ctx.globalAlpha = 0.72 * part
  b.d('#0c132d', view.left, view.top, wide, high)
  ctx.globalAlpha = part
  return {
    /** @param {number[]} place */
    at: ([x, y]) => [R(left + x * scale), R(top + y * scale)],
    t,
    end: () => ctx.restore(),
    glow: (x, y, power) => emit(ctx, x, y, 12, 0xffb07a, power * part),
  }
}
