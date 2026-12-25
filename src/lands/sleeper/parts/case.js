import { cream, ink, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { load } from '../../kit/parts/loads/load.js'

// Five cases of the same make. Four are brown, and what is in them cannot be kept in: `w` is warm and
// steams, `c` is cold and grows frost, `d` is full of holes and swallows the light, `b` holds lamps that
// shine through every seam. The fifth is small, black and white, and belongs to nobody on board.
const [wide, high] = [16, 13]
const kinds = 'wcdbn'

const brown = ({ d }) => {
  d(ink, 5, -3, 6, 4)
  d('#7c4650', 6, -2, 4, 1)
  d(ink, 0, 0, wide, high)
  d('#9f5f3c', 1, 1, wide - 2, high - 2)
  d('#d4925f', 1, 1, wide - 2, 2)
  d('#6d3f38', 1, 7, wide - 2, 1)
  for (const x of [3, 11]) {
    d('#5c344a', x, 1, 2, high - 2)
    d(peach, x, 6, 2, 2)
  }
}
const white = ({ d }) => {
  d(ink, 5, -3, 6, 4)
  d(cream, 6, -2, 4, 1)
  d(ink, 0, 0, wide, high)
  d('#e8e4d8', 1, 1, wide - 2, high - 2)
  d(cream, 1, 1, wide - 2, 2)
  d(ink, 1, 8, wide - 2, 1)
  d(ink, 3, 1, 1, high - 2)
  d(ink, 12, 1, 1, high - 2)
  // On its label somebody has drawn a pair of headphones.
  d(ink, 6, 3, 4, 1)
  d(ink, 5, 4, 1, 3)
  d(ink, 10, 4, 1, 3)
}

const drawn = Object.fromEntries(
  [...kinds, 'q'].map((one) => [
    one,
    still(wide + 8, high + 10, (b) => {
      b.ctx.save()
      b.ctx.translate(4, 10)
      ;(one === 'n' ? white : brown)(b)
      b.ctx.restore()
    }),
  ]),
)

const steam = ({ d, ctx }, x, y, t) => {
  const before = ctx.globalAlpha
  for (let n = 0; n < 5; n++) {
    const u = (t * 0.42 + n * 0.2) % 1
    ctx.globalAlpha = before * (1 - u) * 0.75
    const aside = Math.round(4 * Math.sin(u * 5 + n * 2.1))
    const size = 2 + Math.round(3 * u)
    d(cream, x - 6 + n * 3 + aside, y - high - 3 - Math.round(26 * u), size, size)
  }
  ctx.globalAlpha = before
}

const frost = ({ d }, x, y, t) => {
  for (let n = 0; n < 9; n++) {
    const u = x - 18 + n * 4 + (n % 2)
    const tall = 2 + ((n * 5) % 4)
    d('#a9d3d8', u, y - tall, 1, tall)
    d('#f0f6ee', u - 1, y - tall + 1, 3, 1)
  }
  d('#f0f6ee', x - 7, y - high, 5, 2)
  d('#f0f6ee', x + 3, y - high, 4, 1)
  for (let n = 0; n < 3; n++) {
    const u = (t * 0.2 + n / 3) % 1
    d('#f0f6ee', x - 13 + n * 12 + Math.round(3 * Math.sin(u * 6)), y - 22 + Math.round(20 * u), 2, 2)
  }
}

const holes = ({ disk, ctx }, x, y, t) => {
  const before = ctx.globalAlpha
  for (const [r, alpha] of [
    [46, 0.16],
    [34, 0.22],
    [22, 0.3],
  ]) {
    ctx.globalAlpha = before * alpha
    disk('#0b0a1c', x, y - 8, r + Math.round(1.5 * Math.sin(t * 1.3 + r)), r * 0.8)
  }
  ctx.globalAlpha = before
}

const rays = ({ d, ctx, line }, x, y, t) => {
  const before = ctx.globalAlpha
  for (let n = 0; n < 6; n++) {
    const way = -2.7 + n * 0.45
    ctx.globalAlpha = before * (0.3 + 0.12 * Math.sin(t * 1.1 + n * 2))
    const [u, v] = [Math.cos(way), Math.sin(way)]
    line('#fff3bb', x + u * 8, y - 6 + v * 7, x + u * 30, y - 6 + v * 26, 2)
  }
  ctx.globalAlpha = before
  for (const u of [-8, 7]) d('#fff3bb', x + u, y - 12, 1, 10)
  d('#fff3bb', x - 7, y - 6, 14, 1)
  emit(ctx, x, y - 8, 74, 0xffe08a, 1)
}
const effects = { w: steam, c: frost, b: rays }

/** A case standing at `x`, `y`, and what comes out of it. `q` is one with its owner: it keeps quiet. */
export function show(b, letter, x, y, t) {
  if (letter === 'd') holes(b, x, y, t)
  drawn[letter](b.ctx, x, y)
  effects[letter]?.(b, x, y, t)
}

/** The lamps near a case full of holes lose most of their light. `lights` as in `shade` of a kind. */
export function swallow(lights, { ox, oy }, x, y) {
  for (const lamp of lights) {
    const far = Math.hypot(lamp.x + ox - x, lamp.y + oy - y)
    if (far > 120) continue
    const left = 0.25 + 0.75 * Math.max(0, (far - 60) / 60)
    lamp.radius *= left
    lamp.power *= left
  }
}

// ---- who has which

/** The owners in the order of the save, after them the one that is in nobody's hands. */
export const owners = ['hodge', 'burl', 'delve', 'amble']
export const hisOwn = { hodge: 'c', burl: 'w', delve: 'd', amble: 'b' }
export const caseOf = (land, who) => land.kept.cases[owners.indexOf(who)]
export const loose = (land) => land.kept.cases[owners.length]

/** Somebody gets the loose one, and she has his. */
export function exchange(land, who) {
  const list = [...land.kept.cases]
  const n = owners.indexOf(who)
  ;[list[n], list[owners.length]] = [list[owners.length], list[n]]
  land.kept.cases = list.join('')
}

const bag = load({
  name: 'case',
  w: wide,
  h: high,
  paint: () => {},
  live: (it, b, w, t, x, y) => show(b, loose(it.land), x, y, w.reduced ? 1.3 : t),
  light: (it) => (loose(it.land) === 'b' ? { x: it.x, y: it.y - 8, radius: 60 } : null),
})
Object.assign(bag.kind, {
  shade(it, lights, view) {
    if (loose(it.land) === 'd') swallow(lights, view, it.x, it.y - 8)
  },
})

/** The case that is in nobody's hands. */
export const looseCase = (options) => ({ ...bag, ...options })
