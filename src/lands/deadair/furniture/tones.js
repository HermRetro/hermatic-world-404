import { ink } from '../../../art/brush.js'
import { decor } from '../../kit/paint/decor.js'

// What the calm rooms are made of: brass and dark wood, iron from the mast, and the green of a dial.
export const wood = ['#41283f', '#694459', '#9f514b', '#c57351', '#ffcc87']
export const iron = ['#242644', '#3a3656', '#605878', '#a9a2c0', '#d9d3e6']
export const dial = ['#1d3b48', '#2f7f97', '#5fb3a5', '#99e3ca']
export const cloth = ['#3b2350', '#63548a', '#a285be']
export const paper = ['#d9b98c', '#fff3bb', '#fff8e0']
export { ink }

export const R = Math.round

/** A piece of furniture: `piece(w, h, paint, more)` gives what is set down with `at`. */
export function piece(w, h, paint, more = {}) {
  const kind = decor({ w, h, paint, ...more })
  return (options = {}) => ({ kind, w, h, ...options })
}

/**
 * A box with a dark outline, lit from above: `tones` from its shade to its rim.
 * @param {string[]} tones
 */
export function box(d, x, y, w, h, tones) {
  const [low, face, light, rim] = tones
  d(ink, x, y, w, h)
  d(face, x + 1, y + 1, w - 2, h - 2)
  d(low, x + 1, y + h - 3, w - 2, 2)
  d(light, x + 1, y + 1, 1, h - 2)
  d(rim, x + 1, y + 1, w - 2, 1)
}
