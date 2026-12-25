import { ink, rose, peach } from '../../../../art/brush.js'
import { usual, windAt } from './winds.js'

// Clothes on a line: they lift a moment before a gust can be felt.
const R = Math.round
const S = Math.sin

const cloths = [
  { wide: 15, tall: 17, tones: ['#fff3bb', '#e0b58a', '#a9706a'], kind: 'shirt' },
  { wide: 21, tall: 21, tones: ['#a9d3d8', '#5b8ba5', '#3a5478'], kind: 'sheet' },
  { wide: 7, tall: 14, tones: ['#e58a6a', '#a45658', '#6d3945'], kind: 'sock' },
  { wide: 7, tall: 12, tones: ['#ffcc87', '#c57351', '#6d3945'], kind: 'sock' },
  { wide: 14, tall: 19, tones: ['#8fbf9a', '#4d8a80', '#2f4f63'], kind: 'trousers' },
]

const laundry = {
  layer: -2,
  start(it) {
    it.lift = 0
  },
  step(it, w, dt) {
    const pull = windAt(w, it.x, it.y - it.up + 12) / usual
    const goal = Math.max(-1.5, Math.min(1.5, pull))
    it.lift += (goal - it.lift) * Math.min(1, dt * 4)
  },
  paint(it, b, w) {
    const l = R(it.x - it.w / 2)
    const r = R(it.x + it.w / 2)
    const y = R(it.y) - it.up
    for (const x of [l, r]) {
      const foot = footOf(it, w, x)
      b.d(ink, x - 3, y - 6, 6, foot - y + 7)
      b.d('#694459', x - 2, y - 5, 4, foot - y + 5)
      b.d(rose, x - 2, y - 5, 1, foot - y + 5)
      b.d(peach, x - 3, y - 6, 6, 1)
      b.d(ink, x - 6, y - 3, 12, 3)
      b.d('#9f514b', x - 5, y - 3, 10, 2)
    }
    const sag = (x) => 5 * 4 * ((x - l) / (r - l)) * (1 - (x - l) / (r - l))
    for (let x = l; x <= r; x += 4) b.d('#d48a59', x, y + sag(x), 4, 1)
    let x = l + 9
    for (let n = 0; x + cloths[(n + it.first) % cloths.length].wide < r - 5; n++) {
      const cloth = cloths[(n + it.first) % cloths.length]
      garment(b, x, y + R(sag(x + cloth.wide / 2)), cloth, it, w, n)
      x += cloth.wide + 6
    }
  },
}

function footOf(it, w, x) {
  it.feet ??= new Map()
  if (!it.feet.has(x)) {
    let y = R(it.y) - 24
    while (y < it.y + 40 && !w.plane.filled(x, y, y + 1) && !w.plane.boards(x, y)) y++
    it.feet.set(x, y)
  }
  return it.feet.get(x)
}

// Cloth hangs in rows, and every row is blown a little further than the one above.
function garment(b, x, y, { wide, tall, tones, kind }, it, w, n) {
  const t = w.reduced ? 0 : w.time
  const flutter = Math.min(1, Math.abs(it.lift))
  const drop = 1 - 0.42 * flutter
  let last = -1
  for (let i = 0; i < tall; i++) {
    const u = i / tall
    const row = R(i * drop)
    if (row === last) continue
    last = row
    const wave = S(t * (3 + 5 * flutter) - i * 0.5 + n) * (0.4 + 1.5 * flutter) * u
    const px = R(x + it.lift * tall * 0.62 * u * u ** 0.4 + wave)
    const [from, to, gap] = cut(kind, wide, u)
    const tone = tones[i === 0 ? 0 : wave > 0.5 ? 0 : wave < -0.6 || u > 0.86 ? 2 : 1]
    b.d(ink, px + from - 1, y + row, to - from + 2, 2)
    b.d(tone, px + from, y + row, to - from, 1)
    b.d(tones[0], px + from, y + row, 2, 1)
    if (gap) b.d(ink, px + (wide >> 1) - 1, y + row, 2, 1)
  }
  for (const u of kind === 'sock' ? [3] : [1, wide - 3]) {
    b.d(ink, x + u - 1, y - 2, 3, 4)
    b.d(peach, x + u, y - 2, 1, 3)
  }
}

function cut(kind, wide, u) {
  if (kind === 'shirt') return u < 0.4 ? [0, wide] : [3, wide - 3]
  if (kind === 'trousers') return [1, wide - 1, u > 0.35]
  if (kind === 'sock') return u > 0.65 ? [0, wide] : [0, wide - 3]
  return [0, wide]
}

/**
 * A line of washing between two posts, `w` wide and `up` px high. It lifts with any `gust` it
 * stands in, a moment before the gust can be felt. `first` chooses which piece hangs first.
 * @param {any} [options]
 */
export const washing = ({ w = 112, up = 58, first = 0, ...more } = {}) => ({
  kind: laundry,
  w,
  h: up,
  up,
  first,
  ...more,
})
