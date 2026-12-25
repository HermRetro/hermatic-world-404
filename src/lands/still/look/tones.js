// The inks of whatever people have made here: wood, brass, linen, and the light on their edges.
export const ink = '#2a2440'
export const night = '#2f1f36'
export const dark = '#5a3142'
export const wood = '#8f4d49'
export const face = '#c57351'
export const light = '#ffcc87'
export const rim = '#fff3bb'
export const brass = '#a8664f'
export const gold = '#d99a5f'
export const linen = '#f1e6c8'
export const worn = '#d5c3a4'
export const grey = '#a8937f'
export const stone = '#7e6258'

export const R = Math.round
/** How much of the time from one moment to another has gone, 0 to 1. */
export const part = (t, from, to) => Math.max(0, Math.min(1, (t - from) / (to - from)))

/** A box with an outline, its light side on the left and a light edge on top. */
export function block({ d }, x, y, w, h, tone = wood, side = face, top = light) {
  d(ink, x - 1, y - 1, w + 2, h + 2)
  d(tone, x, y, w, h)
  d(side, x, y, 2, h)
  d(top, x, y, w, 1)
}
