import { postman } from '../../kit/parts/folk/postman.js'
import { tones } from '../../kit/paint/oldpage.js'

// People of the old page who sit somewhere together. They are drawn in its four tones, from the front.

const [dark, dim, pale, light] = tones
const R = Math.round
const S = Math.sin

/**
 * One of them, sitting at `x`, `y`, the middle of the seat.
 *
 * - `n` which one it is: hair, hat and coat follow from it
 * - `small` a child, `up` how far they have risen, `gaze` -1 to 1, `glass` lifted from 0 to 1
 */
export function sitter(
  { d, disk },
  x,
  y,
  { n, small = false, up = 0, gaze = 0, glass = null, blink = false },
) {
  const tall = (small ? 19 : 25) + (n % 3) + up
  const wide = small ? 5 : 7
  const top = y - tall
  const coat = n % 2 ? dim : pale
  d(dark, x - wide - 1, top + 11, 2 * wide + 3, tall - 11)
  d(coat, x - wide, top + 12, 2 * wide + 1, tall - 12)
  d(coat === dim ? pale : light, x - 1, top + 12, 2, tall - 13)
  const head = small ? 5 : 6
  disk(dark, x, top + 6, head)
  disk(light, x, top + 6, head - 1)
  hair({ d, disk }, x, top + 6, head, n)
  for (const u of [-2, 2]) d(dark, x + u + R(gaze * 2) - (u > 0 ? 1 : 0), top + 6, 1, blink ? 1 : 2)
  if (glass === null) return
  const v = top + 16 - R(18 * glass)
  d(dark, x + wide - 1, v + 3, 4, top + 19 - v)
  d(coat, x + wide, v + 4, 2, top + 17 - v)
  d(dark, x + wide - 2, v - 4, 6, 8)
  d(light, x + wide - 1, v - 3, 4, 5)
}

function hair({ d, disk }, x, y, r, n) {
  const kind = n % 6
  if (kind === 0) {
    d(dark, x - r - 2, y - r + 1, 2 * r + 5, 2)
    d(dark, x - r + 1, y - r - 5, 2 * r - 1, 6)
    d(dim, x - r + 2, y - r - 4, 2 * r - 3, 4)
  } else if (kind === 1) {
    disk(dark, x, y - r - 1, 3)
    disk(dim, x, y - r - 1, 2)
    d(dim, x - r + 1, y - r, 2 * r - 1, 3)
  } else if (kind === 2) {
    d(dark, x - r, y - r - 1, 2 * r + 1, 4)
    d(dim, x - r + 1, y - r, 2 * r - 1, 3)
    d(dim, x - r, y - 2, 2, 6)
    d(dim, x + r - 1, y - 2, 2, 6)
  } else if (kind === 3) {
    for (let u = -r; u < r; u += 3) d(dark, x + u, y - r - 2, 2, 4)
  } else if (kind === 4) {
    d(dark, x - 2, y - r - 1, 5, 2)
    d(dark, x - 3, y + 2, 7, 1)
    d(dim, x - 2, y + 3, 5, 2)
  } else {
    d(dark, x - r, y - r - 1, 2 * r + 1, 3)
    d(dim, x - r + 1, y - r - 2, 2 * r - 1, 3)
    d(dark, x + r - 3, y - r - 3, 6, 2)
  }
}

const blinking = (w, t, n) => !w.reduced && (t + n * 1.31) % 4.7 > 4.55
/** Where somebody looks who talks now to one neighbour, now to the other. */
const chatting = (w, t, n) => (w.reduced ? (n % 3) - 1 : R(1.3 * S(t * 0.35 + n * 2.3)))

const seated = {
  layer: 1,
  paint(it, b, w, t) {
    if (!w.meets(it)) return
    for (const [n, [u, small]] of it.seats.entries())
      sitter(b, R(it.x + u), R(it.y) - it.up, {
        n: n + it.from,
        small: !!small,
        gaze: chatting(w, t, n + it.from),
        blink: blinking(w, t, n),
      })
    it.over?.(b, R(it.x), R(it.y), w, t)
  },
}
/** Some who sit: `seats` are `[x, small]` from the middle, `up` over the ground, `over` what stands before them. */
export const company = ({ seats, up = 9, from = 0, over, ...more }) => ({
  kind: seated,
  era: 'then',
  seats,
  up,
  from,
  over,
  w: 40,
  h: 40,
  ...more,
})

// ---- the long table at supper

const lifts = 5
const table = {
  layer: -1,
  start: (it) => (it.toasted = -99),
  paint(it, b, w, t) {
    if (!w.meets(it)) return
    const age = w.time - it.toasted
    const cheers = age < lifts
    const glass = cheers ? (w.reduced ? 1 : Math.max(0, Math.min(1, age * 2, (lifts - age) * 2))) : null
    const invited = w.on(null, 'sent:pim')
    const board = R(it.y) - 32
    for (let n = 0; n < 12; n++) {
      const x = R(it.x - 77 + n * 14)
      if (n === it.place) {
        if (invited) postman.show(b.ctx, x, board + 20, { act: cheers ? 'ask' : 'idle', n: 0, gaze: 0, seat: 11 }, -1) // prettier-ignore
        continue
      }
      sitter(b, x, board + 6, {
        n,
        up: cheers ? 5 : 0,
        gaze: cheers ? Math.sign(w.hero.x - x) : chatting(w, t, n),
        glass,
        blink: blinking(w, t, n),
      })
    }
    supper(b, R(it.x), board, invited && cheers ? 13 : 12, it.place, invited)
  },
}

// What they eat: plates before everybody, a tureen, loaves. On the plate of whoever is missing lies a paper hat.
function supper({ d, disk }, x, y, plates, place, invited) {
  for (let n = 0; n < plates; n++) {
    const u = x - 77 + n * 14
    d(dark, u - 5, y - 2, 10, 2)
    d(light, u - 4, y - 2, 8, 1)
    if (n === place && !invited) paperHat({ d }, u, y - 2, [dark, light, pale])
  }
  disk(dark, x - 7, y - 6, 8, 5)
  disk(pale, x - 7, y - 6, 7, 4)
  d(light, x - 12, y - 8, 9)
  d(dark, x - 9, y - 13, 4, 3)
  d(dark, x + 40, y - 7, 15, 6)
  d(dim, x + 41, y - 6, 13, 4)
  d(light, x + 42, y - 6, 10)
}

/** A hat folded from a menu, with its lower edge at `y`. */
export function paperHat({ d }, x, y, [edge, face, fold]) {
  for (let v = 0; v < 8; v++) {
    d(edge, x - v - 2, y - 9 + v, 2 * v + 4)
    if (v) d(face, x - v, y - 9 + v, 2 * v)
  }
  d(edge, x - 10, y - 3, 20, 4)
  d(face, x - 9, y - 3, 18, 2)
  d(fold, x - 1, y - 8, 1, 6)
  for (const u of [-6, 2]) d(fold, x + u, y - 2, 4)
}

/** Eleven at the table and one place that is kept. `toasted` is when they last lifted their glasses. */
export const supperParty = (options) => ({
  kind: table,
  era: 'then',
  w: 180,
  h: 60,
  place: 8,
  ...options,
})
