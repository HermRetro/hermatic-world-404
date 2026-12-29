import { rolling } from '../../kit/behind/marks.js'
import { tones } from '../../kit/paint/oldpage.js'

// What one saw from here on a clear afternoon, when the coach still came: hills with somebody's picnic on
// every one of them, the road with its poles, and in the east the wheel of the fair. There is only one of each.
const R = Math.round
const S = Math.sin
const [left, top] = [-12240, -316]
const [ink, dark, pale, light] = tones
const period = 2048
const wave = (list, salt) => rolling(period, list, salt)
const back = wave(
  [
    [9, 5],
    [23, 3],
  ],
  1,
)
const near = wave(
  [
    [7, 6],
    [17, 3],
  ],
  5,
)
// Where the wheel of the fair turns, in pixels of the farthest layer.
const fair = 620
const mod = (a, n) => ((a % n) + n) % n

/** The wheel, the tents and their flags. */
function theFair({ d }, x, y, t) {
  const [mx, my, r] = [x, y - 17, 14]
  d(dark, mx, my, 1, 20)
  for (const side of [-1, 1]) for (let v = 0; v < 19; v++) d(dark, mx + side * R(v * 0.35), my + v)
  for (let n = 0; n < 40; n++) {
    const a = (n / 40) * 2 * Math.PI
    d(dark, mx + r * Math.cos(a), my + r * S(a))
  }
  for (let n = 0; n < 8; n++) {
    const a = (n / 8) * 2 * Math.PI + t * 0.12
    d(ink, mx + r * Math.cos(a) - 1, my + r * S(a), 3, 2)
  }
  for (const [u, wide] of [
    [-34, 9],
    [24, 11],
    [42, 7],
  ]) {
    for (let v = 0; v <= wide; v++) d(v % 3 ? light : dark, x + u - v, y - 8 - wide + v, 2 * v + 1)
    d(dark, x + u - wide, y - 8, 2 * wide + 1, 9)
    d(light, x + u - 2, y - 6, 4, 7)
    d(ink, x + u, y - 12 - wide, 1, 4)
    d(ink, x + u + 1, y - 12 - wide + (mod(R(t * 2) + u, 2) ? 0 : 1), 3, 1)
  }
}

/** Two or three people on a cloth, very content, with a basket. */
function picnic({ d }, x, y, n) {
  d(light, x - 7, y - 1, 14, 2)
  d(ink, x - 7, y + 1, 14)
  for (let i = 0; i < 2 + (n % 2); i++) {
    const u = x - 5 + i * 5
    d(ink, u, y - 5, 2, 4)
    d(ink, u - (i % 2), y - 7, 3, 2)
  }
  d(ink, x + 8, y - 3, 4, 4)
  // One of them has brought an umbrella against the sun.
  if (n % 3) return
  d(ink, x - 9, y - 12, 1, 12)
  d(dark, x - 14, y - 12, 11, 2)
  d(dark, x - 12, y - 14, 7, 2)
}

/** Behind the open squares in the window of her handheld. */
export function former(b, { x, y, w, h, land, world, t }) {
  const { d } = b
  const along = x + w / 2 - left - (land.shifted ?? 0)
  const still = world.reduced ? 0 : t
  // The horizon stays about where her eyes are, however high she has climbed.
  const eyes = y + h / 2
  const horizon = eyes + (top + 24 * 16 - eyes) * 0.25
  const shift = (rate) => along * rate - w / 2 - x
  const far = shift(0.12)
  for (let u = x; u < x + w; u++) {
    const v = R(horizon - 6 + back(u + far) * 0.8)
    d(pale, u, v, 1, y + h - v)
    if (mod(R(u + far), 2)) d(pale, u, v - 1)
  }
  const wheel = R(fair - far)
  if (wheel > x - 70 && wheel < x + w + 70) theFair(b, wheel, R(horizon - 4), still)

  const mid = shift(0.34)
  for (let u = x; u < x + w; u++) {
    const v = R(horizon + 12 + near(u + mid))
    d(dark, u, v, 1, y + h - v)
    if (mod(R(u + mid), 3) === 0) d(dark, u, v - 1)
    // Mown in stripes.
    if (mod(R(u + mid), 6) < 3) d(pale, u, v + 3, 1, 2)
  }
  for (let n = Math.floor((x + mid) / 74); n * 74 < x + mid + w + 20; n++) {
    const u = n * 74 + 30 + mod(n * 31, 26)
    picnic(b, R(u - mid), R(horizon + 11 + near(u)), mod(n, 7))
  }

  // The poles along the road, with nothing written on them.
  const wire = shift(0.62)
  for (let n = Math.floor((x + wire) / 118) - 1; n * 118 < x + wire + w + 118; n++) {
    const u = R(n * 118 - wire)
    d(ink, u, horizon - 16, 2, 70)
    d(ink, u - 4, horizon - 14, 10, 1)
    for (let i = 0; i < 118; i += 2) d(ink, u + i, horizon - 13 + R(S((i / 118) * Math.PI) * 5))
  }

  // Here the coach ticket can go straight across the fold. By the
  // office it blows under the old sign and through the wall of today.
  if (world.found.has('odd:samehill')) return
  const col = along / 16
  const fold = col > 91 && col < 110
  if (!fold && (col < 6 || col > 24)) return
  const origin = left + (land.shifted ?? 0)
  const u = world.reduced ? 0.5 : mod(t / 6, 1)
  const to = R(origin + (fold ? 108 : 21) * 16 - 224 * u)
  const low = top + (fold ? 28 : 33) * 16
  const lift = R(13 + 9 * S(11 * u) ** 2 + 6 * S(32 * u))
  const v = low - lift
  if (to < x - 8 || to > x + w + 8) return
  for (let i = 0; i < 9; i++) {
    const a = v + R((i - 4) * 0.55 * S(29 * u))
    d(ink, to + i, a, 1, 6)
    if (i > 0 && i < 8 && i !== 6) d(light, to + i, a + 1, 1, 4)
    if (i >= 2 && i < 5) d(dark, to + i, a + 2)
  }
  d(light, to + 11, v + 2, 4)
  d(light, to + 17, v + 4, 2)
}
