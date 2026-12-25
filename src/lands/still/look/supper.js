import { once } from '../../kit/behind/marks.js'
import { broken } from '../tower/times.js'
import { onStairs } from './pictures.js'
import {
  block,
  brass,
  dark,
  face,
  gold,
  ink,
  light,
  linen,
  part,
  R,
  rim,
  stone,
  wood,
  worn,
} from './tones.js'
import { cornice, lamp } from './storey.js'
import { curtain, pane, rail, wind } from './window.js'

// The dining room. Everybody has got up from the table, and nothing has come to the floor yet: a napkin is still on
// its way, the plates have only just left the dresser, and the rug goes down the hole after the mountain.
const floor = 144
const window = { x: 160, y: 32, w: 48, h: 64 }
const dresser = { x: 240, w: 44, h: 58 }

const still = once(384, 160, (b) => {
  const { d } = b
  pane(b, window.x, window.y, window.w, window.h, { wall: '#5a3142', bars: 1 })
  rail(b, window.x - 16, window.y - 7, window.w + 32)
  // The dresser: two doors below, three shelves above, and hooks for the cups.
  const [x, y] = [dresser.x, floor - dresser.h]
  block(b, x, y, dresser.w, dresser.h - 2, wood, face, gold)
  d(ink, x + 3, y + 4, dresser.w - 6, 30)
  d(dark, x + 4, y + 5, dresser.w - 8, 28)
  for (const v of [14, 24, 33]) {
    d(ink, x + 3, y + v, dresser.w - 6, 2)
    d(face, x + 3, y + v, dresser.w - 6, 1)
  }
  block(b, x - 3, y + 35, dresser.w + 6, 3, face, light, light)
  for (const u of [3, 23]) {
    d(ink, x + u, y + 41, 18, 13)
    d('#a05a4d', x + u + 1, y + 42, 16, 11)
    d(light, x + (u < 9 ? 18 : 25), y + 47, 2, 2)
  }
  for (const u of [1, dresser.w - 5]) d(ink, x + u, floor - 2, 4, 2)
  onStairs(b, 248, 50, 9)
  onStairs(b, 308, 98, 8)
  onStairs(b, 312, 48, 10)
})

const plate = ({ d }, x, y, tone = linen) => {
  d(ink, x - 5, y - 9, 10, 9)
  d(tone, x - 4, y - 9, 8, 8)
  d(rim, x - 4, y - 9, 8, 1)
  d(worn, x - 2, y - 6, 4, 3)
}

// Where the plates stand, and when those that fall leave their shelf.
const plates = [
  [8, 14, 7.4],
  [20, 14, 0],
  [33, 14, 8],
  [11, 24, 0],
  [23, 24, 7.7],
  [35, 24, 0],
  [8, 33, 8.4],
  [30, 33, 0],
]
const drop = 0.75

function crockery({ d }, x, y, t) {
  const top = floor - dresser.h
  for (const [n, [u, v, falls]] of plates.entries()) {
    const jump = part(t, broken.supperRoof, broken.supperRoof + 0.5)
    const up = R(12 * jump * (1 - jump) * (1 + (n % 3) * 0.3))
    if (!falls || t < falls) {
      plate({ d }, x + dresser.x + u, y + top + v - up)
      continue
    }
    const far = floor - top - v
    const gone = Math.min(1, (t - falls) / drop)
    const [px, py] = [x + dresser.x + u - R(20 * gone), y + top + v + R(far * gone * gone)]
    if (gone < 1) {
      // On its edge, then flat, then on its edge again.
      const thin = 2 + R(6 * Math.abs(Math.cos(gone * 7)))
      d(ink, px - 5, py - thin - 1, 10, thin + 2)
      d(linen, px - 4, py - thin, 8, thin)
      d(rim, px - 4, py - thin, 8, 1)
      continue
    }
    for (const [a, wide] of [
      [-9, 4],
      [-3, 3],
      [2, 5],
      [9, 2],
    ]) {
      const slid = R(a * part(t, falls + drop, falls + drop + 0.4))
      d(ink, px + slid - 1, y + floor - 4, wide + 2, 4)
      d(linen, px + slid, y + floor - 3, wide, 2)
    }
  }
  // Three cups on hooks, which swing whenever the house does.
  const swing = Math.sin(t * 9) * Math.max(0, 1 - Math.abs(t - broken.supperRoof - 0.8))
  for (const u of [12, 22, 32]) {
    d(ink, x + dresser.x + u + R(swing), y + floor - 24, 6, 5)
    d(gold, x + dresser.x + u + 1 + R(swing), y + floor - 24, 4, 4)
  }
}

/** Red, with a border. When the floor breaks it hangs into the hole by one end, and then it is gone as well. */
function rug({ d }, x, y, t) {
  const slides = part(t, broken.supper, broken.supper + 0.9)
  if (slides >= 1) return
  if (!slides) {
    d(ink, x + 138, y + floor - 2, 88, 3)
    d('#a45658', x + 140, y + floor - 2, 84, 1)
    for (let u = 146; u < 220; u += 12) d(light, x + u, y + floor - 2, 5, 1)
    for (const u of [137, 224]) for (let n = 0; n < 3; n++) d(worn, x + u, y + floor - 2 + n, 3, 1)
    return
  }
  const long = R(70 * (1 - slides * slides * 0.4))
  const fallen = R(150 * slides * slides)
  for (let v = 0; v < long; v++) {
    const u = R(4 * Math.sin(v * 0.12 + t * 3))
    d(ink, x + 144 + u, y + floor + fallen + v, 11, 1)
    d(v % 12 < 5 ? light : '#a45658', x + 145 + u, y + floor + fallen + v, 9, 1)
  }
}

/** Blown off the table by the first knock, and in no hurry. */
function napkin({ d }, x, y, t) {
  const u = part(t, 0.3, 6.4)
  const [px, py] = [
    x + 134 + R(9 * Math.sin(u * 11) + 16 * u),
    y +
      floor -
      22 -
      R(26 * Math.sin(Math.min(1, u * 2.2) * Math.PI) * (u < 0.45 ? 1 : 0)) +
      R(21 * u * u),
  ]
  const lean = R(3 * Math.cos(u * 11))
  d(ink, px - 6, py - 2 - lean, 7, 4)
  d(ink, px, py - 2 + lean, 7, 4)
  d(rim, px - 5, py - 1 - lean, 6, 2)
  d(linen, px, py - 1 + lean, 6, 2)
}

/** The owner. Every knock has moved him a little, and by now he hangs from one corner. */
function owner(b, x, y, t) {
  const { d } = b
  const tilt =
    (t > broken.supperRoof ? 1 : 0) + (t > broken.supper ? 1 : 0) + (t > broken.stumpRoof ? 2 : 0)
  const [left, top] = [x + 40, y + 28]
  const [w, h] = [28, 36]
  d(ink, left + 13, top - 8, 2, 6)
  for (let u = -3; u < w + 3; u++) {
    const v = R((u / w) * tilt * 3) + tilt
    const edge = u < 0 || u >= w
    d(ink, left + u, top + v - 4, 1, h + 8)
    d(gold, left + u, top + v - 3, 1, h + 6)
    d(light, left + u, top + v - 3, 1, 1)
    if (edge) continue
    d('#4b2a3d', left + u, top + v, 1, h)
    // Whiskers, a collar and a watch chain.
    const c = Math.abs(u - 14)
    if (c < 6) d('#d9a07c', left + u, top + v + 8, 1, 10)
    if (c < 7) d(u % 2 ? rim : worn, left + u, top + v + 15, 1, 6 - R(c * 0.4))
    if (c < 6) d(ink, left + u, top + v + 6 - (c < 5 ? 2 : 0), 1, 4)
    if (c < 11) d('#2f1f36', left + u, top + v + 22 + R(c * c * 0.03), 1, 14 - R(c * c * 0.03))
    if (c < 7 && u > 13) d(gold, left + u, top + v + 29, 1, 1)
    if (c === 3) d(ink, left + u, top + v + 11, 1, 2)
  }
}

/** The dining room: what is in it, its cornice, and two lamps that never went out. */
export function table(it, b, w) {
  const [x, y] = [R(it.x) - it.w / 2, R(it.y) - it.h]
  const { t } = it.land.kept
  b.ctx.drawImage(still(), x, y)
  const blown = w.reduced ? 0 : wind(t, broken.supperRoof, 20)
  curtain(b, x + window.x - 13, y + window.y - 4, 70, 1, blown, t)
  curtain(b, x + window.x + window.w + 13, y + window.y - 4, 70, -1, blown * 0.6, t + 1)
  owner(b, x, y, t)
  crockery(b, x, y, t)
  rug(b, x, y, t)
  napkin(b, x, y, t)
  cornice(b, x, y, it.w)
  lamp(b, x + 5 * 16 + 8, y + 16, 34, t)
  lamp(b, x + 9 * 16 - 4, y + 16, 22, t)
  // The sill of the western door, a stone longer than it needs to be.
  b.d(ink, x - 8, y + it.h - 16, 9, 7)
  b.d('#b8926f', x - 7, y + it.h - 15, 8, 5)
  b.d('#ffe3a3', x - 7, y + it.h - 16, 8, 1)
  b.d(stone, x - 4, y + it.h - 9, 4, 4)
  b.d(brass, x + 2, y + it.h - 17, 28, 1)
}
