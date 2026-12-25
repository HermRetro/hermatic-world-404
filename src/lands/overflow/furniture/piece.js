import { decor } from '../../kit/paint/decor.js'

// The colours everything that was brought here has in common. Whatever is not lit by a fire has gone pale.
export const ink = '#0e1530'
export const cream = '#fff3d6'
export const peach = '#ffcc87'
export const wood = { dark: '#5d3f52', face: '#8a5c5f', light: '#b48f86' }
export const cloth = { dark: '#6d3f5a', face: '#9f5b66', light: '#d08f86' }
export const iron = { dark: '#3a3656', face: '#605878', light: '#a9a2c0' }
export const brass = { dark: '#8a5a45', face: '#d49a5f', light: '#ffcc87' }

/**
 * One piece of furniture, `w` by `h` pixels, painted from its upper left corner. Nobody can use it.
 * @param {number} w
 * @param {number} h
 * @param {(b: any, w: number, h: number) => void} paint
 * @param {{ light?: any, live?: any, layer?: number, [more: string]: any }} [options]
 */
export const piece = (w, h, paint, { light, live, layer, ...more } = {}) => ({
  kind: decor({ w, h, paint, light, live, layer }),
  w,
  h,
  ...more,
})

/** A box with a dark edge and a lit upper rim. */
export function slab(b, x, y, w, h, { face, light, dark }) {
  b.d(ink, x, y, w, h)
  b.d(face, x + 1, y + 1, w - 2, h - 2)
  b.d(light, x + 1, y + 1, w - 2, 1)
  if (h > 5) b.d(dark, x + 1, y + h - 2, w - 2, 1)
}
