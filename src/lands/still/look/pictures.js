import { between } from '../tower/times.js'
import { cols, rows } from '../tower/way.js'
import { dark, face, gold, ink, light, R, rim } from './tones.js'

// Somebody has painted the tower again and again, every time a little later. The small ones hang along the stairs from
// the lowest storey up: whoever runs past them sees it put itself together.
const [sky, haze, ground, body, shade, lit] = [
  '#96747a',
  '#dbb588',
  '#6d5c70',
  '#5e5470',
  '#47405a',
  '#fff3bb',
]

/** The whole land at a time, `w` by `h` pixels large. Before the beginning its windows are lit. */
export function tower({ d }, x, y, w, h, t) {
  const [across, down] = [w / 112, h / 62]
  const put = (col, row, wide, high, tone = body) => {
    const [u, v] = [R((col - 6) * across), R((row - 6) * down)]
    const [a, c] = [Math.max(0, u), Math.max(0, v)]
    const wider = Math.min(w, u + Math.max(1, R(wide * across))) - a
    const higher = Math.min(h, v + Math.max(1, R(high * down))) - c
    if (wider > 0 && higher > 0) d(tone, x + a, y + c, wider, higher)
  }
  d(sky, x, y, w, h)
  d(haze, x, y + R(h * 0.5), w, h - R(h * 0.5))
  d(ground, x, y + h - Math.max(2, R(h * 0.07)), w, Math.max(2, R(h * 0.07)))
  put(26, 46, 24, 20, shade)
  if (t < 10.5) put(26, 36, 24, 10)
  else
    for (let n = 0; n < 5; n++) {
      const u = Math.min(1, (t - 10.5) / (12 + 2 * n))
      put(50 + (6 + 8 * n) * (1 - (1 - u) ** 3), 40 + 26 * u * u, 4, 2)
    }
  put(26, t < 11 ? 26 : 26 + 10 * Math.min(1, (t - 11) / 5), 24, 9)
  const [c, r] = [between(cols, t), between(rows, t)]
  put(c, r, 24, 12, shade)
  put(c + 4, r + 4, 6, 4, lit)
  if (t < 0) for (const u of [30, 40]) for (const v of [29, 53]) put(u, v, 4, 3, lit)
}

/** The same in a frame, `x`, `y` being its middle. */
export function framed(b, x, y, w, h, t) {
  const [left, top] = [x - (w >> 1), y - (h >> 1)]
  b.d(ink, left - 3, top - 3, w + 6, h + 6)
  b.d(gold, left - 2, top - 2, w + 4, h + 4)
  b.d(dark, left - 1, top - 1, w + 2, h + 2)
  b.d(light, left - 2, top - 2, w + 4, 1)
  tower(b, left, top, w, h, t)
  b.d(ink, x - 1, top - 6, 2, 3)
  b.d(face, x - 1, top - 6, 1, 1)
}

const last = 11
/** One of the row along the stairs, 0 being the lowest. */
export const onStairs = (b, x, y, n) => framed(b, x, y, 24, 16, 40 - (n * 44) / last)

/** The six at their table, large, as it was meant to be. The sixth chair fills up once it is back in its place. */
export function company({ d, disk }, x, y, full) {
  const [w, h] = [76, 34]
  d(ink, x - 41, y - 20, w + 6, h + 6)
  d(gold, x - 40, y - 19, w + 4, h + 4)
  d(light, x - 40, y - 19, w + 4, 1)
  d(dark, x - 38, y - 17, w, h)
  d('#7a3d4c', x - 38, y - 17, w, 15)
  d('#8f4d49', x - 38, y - 3, w, 1)
  for (let n = 0; n < 6; n++) {
    const u = x - 34 + n * 12
    d(ink, u, y - 8, 8, 18)
    d(face, u + 1, y - 7, 6, 16)
    d(light, u + 1, y - 7, 6, 1)
    // The painter had not begun with the people, but for one.
    if (n !== 2 || !full) continue
    disk(ink, u + 4, y - 7, 4)
    d('#ffda9e', u + 2, y - 7, 5, 4)
    d(ink, u + 2, y - 3, 5, 6)
    d(rim, u - 1, y - 8, 2, 4)
    d(rim, u + 7, y - 8, 2, 4)
  }
  d(ink, x - 37, y + 2, w - 2, 6)
  d('#f1e6c8', x - 36, y + 3, w - 4, 3)
  d('#a8937f', x - 36, y + 6, w - 4, 5)
  for (let n = 0; n < 6; n++) d(rim, x - 32 + n * 12, y + 2, 4, 1)
  for (const u of [-14, 16]) d(rim, x + u, y - 3, 1, 5)
}
