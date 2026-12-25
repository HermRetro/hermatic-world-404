import { at } from '../../kit/place.js'
import { toast } from '../parts/bread.js'
import { root } from '../parts/root.js'

// The small roots. What is put in at one mouth comes out at the other; the squares are those of the first.

const right = { face: 'front', out: 1 }
const left = { face: 'front', out: -1 }
const down = { face: 'roof' }

export const roots = [
  // Mole End: from the shelf into the great root and out of it again over the fire.
  at(124, 9, root({ id: 'toast-root', to: [[0, -2.8, 1], [5, -1.94], [17, -0.9], [18, -0.85, 1], [18, 1]], ends: [right, down], gets: toast, inner: (x) => x > -1260 && x < -1030 })), // prettier-ignore
  // Rabbit Row: two mouths side by side. One leads down to the street, the other through the wall to the daylight.
  at(72, 9, root({ id: 'short-root', to: [[0, 1.9, 1], [-27, 1.9, 1], [-27, 5]], ends: [left, left] })), // prettier-ignore
  at(77, 9, root({ id: 'pale-root', to: [[0, -2.05, 1], [-41, -2.05, 2], [-41, 5]], ends: [left, right] })), // prettier-ignore
  // From the Seed Store into the nook of the hall, and from there all along its roof to the Rafters.
  at(37, 29, root({ id: 'boot-root', to: [[0, 6, 2], [3, 6]], ends: [left, { face: 'side', out: 1 }] })), // prettier-ignore
  at(44, 32, root({ id: 'roof-root', to: [[0, -10.1, 1], [70.5, -10.1, 2], [70.5, -16, 1], [68, -16]], ends: [down, { face: 'side', out: -1 }] })), // prettier-ignore
  // Out of the dark, to where a light is welcome.
  at(133, 55, root({ id: 'cellar-root', to: [[0, 2.5, 1], [-20, 2.5, 1], [-20, 0]], ends: [right, left] })), // prettier-ignore
  // Once round the whole shaft, and out over the bucket.
  at(121, 71, root({ id: 'slow-root', to: [[0, 3, 1], [30, 3, 2], [30, -8.5, 2], [13, -8.5, 2], [13, -6, 1], [4, -6, 1], [4, -3]], ends: [right, down], takes: 6 })), // prettier-ignore
]
