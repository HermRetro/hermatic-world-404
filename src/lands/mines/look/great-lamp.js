import { ink } from '../../../art/brush.js'
import { brass, iron } from '../../kit/parts/rides/art.js'

// The great lamps of the first shift, and the one that only looks like them.
export const [wide, tall] = [12, 22]

const glasses = {
  lit: ['#c8763f', '#ffb45e', '#ffe2a0', '#fff3bb'],
  flare: ['#ffcc87', '#ffe2a0', '#ffffff', '#ffffff'],
  dark: ['#17132a', '#241c38', '#2f2648', '#3a3056'],
}

/** A lamp by its middle and the top of its ring. */
export function lamp({ d }, x, y, how = 'lit') {
  const glass = glasses[how]
  // The ring it hangs by
  d(ink, x - 3, y, 7, 5)
  d(iron.light, x - 2, y + 1, 5, 1)
  d(iron.face, x - 2, y + 2, 1, 2)
  d(iron.face, x + 2, y + 2, 1, 2)
  d('#0a0e20', x - 1, y + 2, 3, 2)
  // The cap
  d(ink, x - 5, y + 4, 11, 5)
  d(brass.face, x - 3, y + 5, 7, 1)
  d(brass.light, x - 3, y + 5, 3, 1)
  d(brass.dark, x - 4, y + 6, 9, 2)
  d(brass.face, x - 4, y + 6, 6, 1)
  // Glass behind two bars
  d(ink, x - 5, y + 8, 11, 11)
  d(glass[0], x - 4, y + 9, 9, 9)
  d(glass[1], x - 3, y + 9, 7, 9)
  d(glass[2], x - 1, y + 11, 3, 6)
  d(glass[3], x, y + 13, 1, 3)
  for (const u of [-3, 3]) d(brass.dark, x + u, y + 8, 1, 10)
  // The foot
  d(ink, x - 6, y + 18, 13, 4)
  d(brass.dark, x - 5, y + 19, 11, 2)
  d(brass.face, x - 5, y + 19, 8, 1)
  d(brass.light, x - 5, y + 19, 3, 1)
}

/** What it is when it holds its breath: a beetle on its hind end, with its shell shut over the light. */
export function beetle(b, x, y) {
  const { d } = b
  lamp(b, x, y, 'dark')
  // Shell, with a seam down the middle and a rest of brass
  d('#5c344a', x - 4, y + 9, 9, 8)
  d('#8a4650', x - 4, y + 9, 3, 6)
  d(ink, x, y + 9, 1, 9)
  // Two eyes, shut tight
  for (const u of [-3, 2]) d('#ffcc87', x + u, y + 16, 2, 1)
  legs(b, x, y, 0)
}

/** Six of them, folded, or hanging down. */
export function legs({ d }, x, y, out) {
  for (const side of [-1, 1])
    for (let n = 0; n < 3; n++) {
      const u = x + side * (6 + (out ? 1 : 0))
      d(ink, u - (side < 0 ? 1 : 0), y + 9 + n * 3, 2, 1)
      d(ink, u + side, y + 10 + n * 3, 1, 1 + out)
    }
}

/** One moth, by its middle: folded, half open, open. */
export function moth({ d }, x, y, open) {
  const [body, wing, edge] = ['#5a4a5c', '#d6c6d2', '#a98f9e']
  if (!open) {
    d(edge, x - 2, y, 5, 2)
    d(wing, x - 1, y - 1, 3, 2)
    d(body, x, y - 2, 1, 4)
    return
  }
  const up = open > 1 ? 2 : 0
  d(wing, x - 3, y - up, 3, 2)
  d(wing, x + 1, y - up, 3, 2)
  d(edge, x - 2, y + 1 - up / 2, 2, 1)
  d(edge, x + 1, y + 1 - up / 2, 2, 1)
  d(body, x, y - 1, 1, 4)
}
