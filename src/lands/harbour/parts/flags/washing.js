import { ink } from '../../../../art/brush.js'
import { within } from '../../../kit/hours.js'

// At noon every crew hangs out what it has washed: scarves, and socks for the winter, which nobody has ever worn.
const R = Math.round
/** @type {[number, number]} */
const hours = [11.5, 14]
const high = 27
/** @type {[number, string, string, string][]} */
const rags = [
  [10, 'scarf', '#e17c50', '#b5533f'],
  [21, 'sock', '#6fa9bd', '#2f7f97'],
  [28, 'sock', '#6fa9bd', '#2f7f97'],
  [39, 'scarf', '#ead9b4', '#c57351'],
  [50, 'sock', '#63a68e', '#2f6f73'],
]

function rag(b, x, y, what, tone, shade, sway) {
  if (what === 'scarf') {
    for (let v = 0; v < 15; v++) {
      const u = x + R((sway * v) / 15)
      b.d(ink, u - 3, y + v, 7, 1)
      b.d(v % 5 === 3 ? shade : tone, u - 2, y + v, 5, 1)
    }
    b.d(ink, x - 3 + R(sway), y + 15, 7, 1)
  } else {
    b.d(ink, x - 2, y, 5, 9)
    b.d(tone, x - 1, y, 3, 8)
    b.d(ink, x - 1 + R(sway), y + 6, 7, 5)
    b.d(shade, x + R(sway), y + 7, 5, 3)
  }
  b.d('#ffcc87', x, y - 2, 1, 3)
}

const kind = {
  layer: -3,
  step(it, w) {
    if (it.foot !== undefined) return
    const x = R(it.x) + it.side * it.long
    it.foot = R(it.y) - 24
    while (
      !w.plane.filled(x, it.foot, it.foot + 1) &&
      !w.plane.boards(x, it.foot) &&
      it.foot < it.y + 24
    )
      it.foot++
  },
  paint(it, b, w, t) {
    if (it.foot === undefined || !within(w.hour(), hours)) return
    const [x, y] = [R(it.x), R(it.y) - high]
    const { long } = it
    const end = x + it.side * long
    if (it.tied) b.d(ink, end - 1, y - 2, 4, 5)
    else {
      b.d(ink, end - 1, y - 3, 4, it.foot - y + 3)
      b.d('#c57351', end, y - 2, 2, it.foot - y + 2)
    }
    const hang = (u) => y + R(5 * 4 * (u / long) * (1 - u / long))
    for (let u = 0; u <= long; u++) b.d('#d48a59', x + it.side * u, hang(u), 1, 1)
    for (const [n, [u, what, tone, shade]] of rags.entries())
      rag(b, x + it.side * u, hang(u) + 1, what, tone, shade, w.reduced ? 1 : 2 * Math.sin(t * 1.6 + n))
  },
}

/**
 * The washing line of a crew, on the `side` of the mast where its toys are not. It is so `long`, and ends at a pole
 * of its own or is `tied` to what stands there.
 */
export const washing = ({ mast, side, long = 64, tied = false }) => ({
  kind,
  era: 'now',
  id: 'washing-' + mast,
  side,
  long,
  tied,
  w: 140,
  h: 40,
})
