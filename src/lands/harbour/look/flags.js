import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'

// The words of the harbour. Every flag can be told by its pattern in ink and cream alone, colour only helps.
// `u` counts from the pole outwards, `v` downwards, so an arrow points at the mast from both sides.
const [ink, cream, blue, orange] = ['#141a36', '#ead9b4', '#2b5b86', '#e17c50']
export const [long, high] = [28, 18]

const round = (u, v, x, y, r) => (u - x) ** 2 + (v - y) ** 2 <= r * r
const within = (u, v, x, y, w, h) => u >= x && u < x + w && v >= y && v < y + h

/** What is at a spot of a flag, null where there is none. @type {Record<string, (u: number, v: number) => string | null>} */
const signs = {
  // A head with something over both ears.
  she(u, v) {
    const [own, other] = u < 14 ? [ink, cream] : [cream, ink]
    if (round(u, v, 6, 7, 3.4) || round(u, v, 21, 7, 3.4)) return other
    return within(u, v, 6, 2, 16, 2) ? other : own
  },
  kettle: (u, v) => (within(u, v, 9, 6, 10, 9) || within(u, v, 19, 4, 4, 4) ? ink : cream),
  balloon: (u, v) => (round(u, v, 13.5, 7, 6) ? orange : within(u, v, 13, 13, 2, 4) ? ink : cream),
  kite: (u, v) => (Math.abs(u - 13.5) / 10 + Math.abs(v - 8.5) / 7.5 <= 1 ? cream : blue),
  ship: (u, v) =>
    v < 7 || (v < 12 && (u % 9) - 4.5 < 0 && v - 7 < 5 - Math.abs((u % 9) - 2)) ? cream : blue,
  up: (u, v) =>
    within(u, v, 4, 12, 20, 3) || within(u, v, 11, 8, 13, 4) || within(u, v, 18, 3, 6, 5) ? cream : blue,
  come: (u, v) => (Math.abs(v - 8.5) <= (u - 3) * 0.36 && u < 25 ? cream : ink),
  hold: (u, v) => (within(u, v, 7, 3, 14, 12) && !within(u, v, 10, 6, 8, 6) ? ink : cream),
  where: (u, v) => (round(u, v, 13.5, 8.5, 2.4) ? ink : cream),
  not(u, v) {
    if (v < u * 0.17 || v > 9 - u * 0.17) return null
    return Math.floor(u / 5) % 2 ? cream : ink
  },
  // Words nobody uses any more.
  fish: (u, v) =>
    ((u - 12) / 7) ** 2 + ((v - 9) / 4) ** 2 <= 1 || (u > 17 && u < 24 && Math.abs(v - 9) < u - 17)
      ? round(u, v, 8, 8, 1)
        ? cream
        : blue
      : cream,
  cake: (u, v) =>
    within(u, v, 6, 9, 16, 6) ? (v === 11 ? orange : cream) : within(u, v, 13, 4, 2, 5) ? orange : ink,
  spectacles(u, v) {
    const ring = (x) => round(u, v, x, 9, 5) && !round(u, v, x, 9, 3)
    return ring(8) || ring(20) || within(u, v, 13, 8, 2, 2) ? ink : cream
  },
}
// The six weathers: the square itself with a cream border. Again the drawing alone tells them apart.
const night = '#1c3560'
const edged = (paint) => (u, v) => (within(u, v, 2, 2, 24, 14) ? paint(u - 2, v - 2) : cream)
const skies = {
  rain: edged((u, v) => ((u + v) % 6 === 0 && v % 5 < 3 ? '#a5f3ee' : blue)),
  snow: edged((u, v) =>
    (u % 6 === 2 && v % 6 === 2) || (u % 6 === 5 && v % 6 === 5) ? cream : '#6a78a3',
  ),
  wind: edged((u, v) => (v % 4 === 1 && (u + v * 5) % 24 < 15 ? cream : '#4a9392')),
  fog: edged((u, v) => (v % 4 < 2 ? '#c8cfd2' : '#7889a0')),
  // One zigzag from the upper edge to the lower.
  storm: edged((u, v) =>
    Math.abs(u - (v < 6 ? 15 - v : v < 8 ? v + 4 : 19 - v)) <= 1 ? '#ffcc87' : ink,
  ),
  stars: edged((u, v) => {
    const far = (v - 9) * 2 + u
    const head = round(u, v, 5, 9, 1.6)
    return head || (u > 5 && Math.abs(far - 5) < 2) || (u % 9 === 7 && v === 11) ? cream : night
  }),
}
Object.assign(signs, skies)

/** What is at a spot of a flag, for whoever paints one from something else than cloth. */
export const spotOf = (name, u, v) => signs[name](u, v)

/** The ten that can be hoisted, in the order in which they lie on the pegs. */
export const words = ['she', 'kettle', 'balloon', 'kite', 'ship', 'up', 'come', 'hold', 'where', 'not']

const wide = (name) => (name === 'not' ? 44 : long)
const cut = new Map()

/** The strips of a flag from the pole outwards, each a list of `[v, length, tone]`. */
function strips(name) {
  let list = cut.get(name)
  if (list) return list
  list = Array.from({ length: wide(name) }, (_, u) => {
    /** @type {[number, number, string][]} */
    const strip = []
    for (let v = 0; v < high; v++) {
      const tone = signs[name](name === 'not' ? (u * long) / wide(name) : u, v)
      const last = strip.at(-1)
      if (!tone) continue
      if (last?.[2] === tone) last[1]++
      else strip.push([v, 1, tone])
    }
    return strip
  })
  cut.set(name, list)
  return list
}

// One flag in one of the poses of its flutter, drawn once. A turn of it takes 1.57 seconds.
const poses = 16
const room = 4
const drawn = new Map()
function fluttering(name, way, pose) {
  const key = name + way + pose
  let image = drawn.get(key)
  if (image) return image
  const w = wide(name) + 2
  image = canvas(w, high + 2 * room)
  const b = brush(image.getContext('2d'))
  const turn = (pose / poses) * 2 * Math.PI
  for (const [u, strip] of strips(name).entries()) {
    if (!strip.length) continue
    const sway = Math.round(1.4 * Math.sin(u * 0.24 - turn) * Math.min(1, u * 0.08))
    const [top] = strip[0]
    const [from, tall] = strip.at(-1)
    const X = way > 0 ? u : w - 1 - u
    b.d(ink, X, room + top + sway - 1, 1, from + tall - top + 2)
    for (const [v, size, tone] of strip) b.d(tone, X, room + v + sway, 1, size)
    // A shadow runs along with every fold.
    if (Math.sin(u * 0.24 - turn + 1.3) > 0.55)
      b.d('#141a3638', X, room + top + sway, 1, from + tall - top)
  }
  drawn.set(key, image)
  return image
}

/** A flag in the wind, tied at `x`, `y` with its upper corner. `way` is where it blows to; `t` stands still where
 * nothing may move. */
export function flying(b, name, x, y, way, t) {
  const pose = ((Math.floor(((t * 4) / (2 * Math.PI)) * poses) % poses) + poses) % poses
  const image = fluttering(name, way, pose)
  b.ctx.drawImage(image, way > 0 ? x : x - image.width, y - room)
}

/** Without wind it hangs straight down from its corner and nobody can read it. */
export function limp(b, name, x, y, way) {
  const list = strips(name)
  for (let n = 0; n < 9; n++) {
    const strip = list[2 + n * 3] ?? []
    const X = x + way * n - (way < 0 ? 1 : 0)
    const tall = 26 - Math.abs(n - 3)
    b.d(ink, X, y + n, 1, tall + 1)
    for (const [v, size, tone] of strip)
      b.d(tone, X, y + 1 + n + Math.round(v * 1.2), 1, Math.ceil(size * 1.2))
    if (n % 3 === 2) b.d('#141a3666', X, y + 1 + n, 1, tall - 1)
  }
}

/** A flag spread flat, its upper left corner at `x`, `y`, `zoom` times as large; `sway` moves its lower edge. */
export function spreadOut(b, name, x, y, zoom = 1, sway = 0) {
  for (let v = 0; v < high; v++) {
    const aside = Math.round(sway * (v / high))
    let from = 0
    for (let u = 1; u <= long; u++) {
      const tone = signs[name](from, v)
      if (u < long && signs[name](u, v) === tone) continue
      if (tone) b.d(tone, x + aside + from * zoom, y + v * zoom, (u - from) * zoom, zoom)
      from = u
    }
  }
}

/** A flag half as large in the wind, for the short lines on which the puffins say again what was said. */
export function little(b, name, x, y, way, t) {
  for (let u = 0; u < long / 2; u++) {
    const sway = Math.round(Math.sin(u * 0.4 - t * 4) * Math.min(1, u * 0.12))
    const X = x + way * u - (way < 0 ? 1 : 0)
    let top = -1
    let foot = 0
    for (let v = 0; v < high / 2; v++)
      if (signs[name](u * 2, v * 2)) {
        if (top < 0) top = v
        foot = v + 1
      }
    if (top < 0) continue
    b.d(ink, X, y + top + sway - 1, 1, foot - top + 2)
    for (let v = top; v < foot; v++) {
      const tone = signs[name](u * 2, v * 2)
      if (tone) b.d(tone, X, y + v + sway, 1, 1)
    }
  }
}

/** The same flag half as large, spread on a board. */
export function pinned(b, name, x, y) {
  b.d('#11172f', x - 1, y - 1, long / 2 + 2, high / 2 + 2)
  for (let u = 0; u < long / 2; u++)
    for (let v = 0; v < high / 2; v++) {
      const tone = signs[name](u * 2, v * 2)
      if (tone) b.d(tone, x + u, y + v, 1, 1)
    }
}

/** A cloth as tall as she is that hangs from its upper edge, `zoom` times as large; `sway` moves its foot aside. */
export function hanging(b, name, x, y, zoom, sway) {
  const [w, h] = [long * zoom, high * zoom]
  const left = Math.round(x - w / 2)
  b.d('#452b3e', left - 5, y - 3, w + 10, 4)
  b.d('#8a5a4c', left - 5, y - 3, w + 10, 2)
  for (let v = 0; v < high; v++) {
    const aside = Math.round(sway * (v / high) ** 2)
    let from = 0
    for (let u = 1; u <= long; u++) {
      const tone = signs[name](from, v)
      if (u < long && signs[name](u, v) === tone) continue
      if (tone) b.d(tone, left + aside + from * zoom, y + v * zoom, (u - from) * zoom, zoom)
      from = u
    }
  }
  // It has hung in the dark for long: folds, and moths have been at its hem.
  for (let u = 5; u < w; u += 11) b.d('#1d183355', left + u, y, 4, h)
  b.d('#1d183366', left, y, w, h)
}
