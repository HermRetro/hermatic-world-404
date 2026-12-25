import { cream, ink } from '../../../art/brush.js'
import { drift } from '../../kit/paint/raster.js'
import { col, row } from './place.js'

// What is laid over the squares after they have been painted. All of it is flat paper, wood or a pin.
const R = Math.round
const rim = '#a9cdf0'

const hex = (n) =>
  '#' + [n, n >> 8, n >> 16].map((one) => (one & 255).toString(16).padStart(2, '0')).join('')

// How much wall there is around a pixel, looked up two squares far, tells where the tear runs: so it is round
// where the squares only have corners.
const far = 2
const weight = (dx, dy) => Math.exp(-(dx * dx + dy * dy) / 420)

/** Where the wall ends in the open air the paper is torn, and its edge curls towards the light. */
export function torn() {
  function pass(b, s, k, { land, page }) {
    if (!(s.flags & k.air) || s.flags & (k.solid | k.veil)) return
    const { cols, lean, owner } = land.pages.get(page)
    const paper = []
    const all = []
    for (let r = -far; r <= far; r++)
      for (let c = -far; c <= far; c++) {
        if (!s.open(c, r) || lean[(s.row + r - land.row0) * cols + s.col + c - land.col0]) continue
        all.push([c * 16 + 8, r * 16 + 8])
        if (!s.is(c, r, k.air)) paper.push([c * 16 + 8, r * 16 + 8])
      }
    if (!paper.length) return
    const sum = (list, x, y) => list.reduce((n, [u, v]) => n + weight(x - u, y - v), 0)
    const [x0, y0] = [s.x - 8, s.y]
    const more = (x, y) =>
      sum(paper, x, y) / sum(all, x, y) -
      0.31 -
      0.16 * (drift((x0 + x) * 0.11, (y0 + y) * 0.11, 81) - 0.5) -
      0.07 * (drift((x0 + x) * 0.4, (y0 + y) * 0.4, 82) - 0.5)
    const { back, backs } = land.look
    const wall =
      backs[land.def.rooms[owner[(s.row - land.row0) * cols + s.col - land.col0]].back] ?? back
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        const n = more(x, y)
        if (n <= 0) continue
        const [u, v] = [x0 + x, y0 + y]
        const edge =
          more(x - 1, y) <= 0 || more(x + 1, y) <= 0 || more(x, y - 1) <= 0 || more(x, y + 1) <= 0
        b.d(edge ? rim : n < 0.05 ? '#3a6dab' : hex(wall.tone(u, v, 60)), u, v)
      }
  }
  pass.across = pass.along = far
  return pass
}

const clip = (b, x, y) => {
  b.d(ink, x - 3, y - 5, 7, 7)
  b.d('#ed965b', x - 2, y - 4, 5, 5)
  b.d('#ffcc87', x - 2, y - 4, 5, 1)
  b.d(ink, x - 1, y - 8, 3, 3)
  b.d('#c9d4dc', x, y - 8, 1, 3)
}

/** Torn corners instead of grass, and here and there a pin, a clip or what a sharpener left. */
export function fringe(b, s) {
  const { x } = s
  const what = s.chance()
  const n = what < 0.5 ? 2 : what < 0.75 ? 1 : 0
  for (let i = 0; i < n; i++) {
    const u = s.chance() * 13
    const y = s.floor(u)
    const [wide, high] = [3 + R(s.chance() * 4), 2 + R(s.chance() * 3)]
    const way = s.chance() < 0.5 ? 1 : -1
    for (let v = 0; v < high; v++) {
      const w = Math.max(1, R(wide * (1 - v / high)))
      b.d(
        v === high - 1 ? '#fff3bb' : '#c9d4dc',
        x - 8 + u + (way > 0 ? v : wide - w - v + 1),
        y - 1 - v,
        w,
        1,
      )
    }
  }
  if (what > 0.95) clip(b, x, s.floor(8))
  else if (what > 0.9) {
    // Shavings, rolled up as they fell.
    const y = s.floor(8)
    for (let i = 0; i < 3; i++) {
      b.d('#6d3945', x - 5 + i * 4, y - 3, 3, 3)
      b.d('#ffcc87', x - 5 + i * 4, y - 3, 3, 1)
    }
  }
}

/** Loose corners of sheets that hang from a roof, and some come down as a strip that has rolled itself up. */
export function curls(b, s) {
  const what = s.chance()
  if (what > 0.34) return
  const u = 2 + s.chance() * 9
  const y = s.roof(u) - 1
  const x = s.x - 8 + u
  const way = s.chance() < 0.5 ? 1 : -1
  const long = what < 0.12 ? 14 + R(s.chance() * 16) : 5 + R(s.chance() * 5)
  for (let v = 0; v < long; v++) {
    const bend = R(way * (v / long) ** 2 * 5)
    const w = what < 0.12 ? 6 : Math.max(1, R(7 * (1 - v / long)))
    b.d('#33507a', x + bend, y + v, w, 1)
    b.d('#6f8fb8', x + bend + (way > 0 ? 0 : w - 1), y + v)
  }
  if (what >= 0.12) return
  b.disk('#2a4478', x + 3 + way * 4, y + long, 4, 3)
  b.d('#a9cdf0', x + way * 4, y + long - 3, 6, 1)
  b.d(ink, x + 2 + way * 4, y + long, 2, 1)
}

/** Two pencils as thick as trees, which hold the set square up. She walks past in front of them. */
export function posts() {
  const pencil = (b, c, from, to) => {
    const [x, y, foot] = [col(c) + 8, row(from), row(to)]
    b.d(ink, x - 10, y, 20, foot - y - 22)
    b.d('#5c344a', x - 9, y, 18, foot - y - 22)
    b.d('#8a4748', x - 9, y, 11, foot - y - 22)
    b.d('#a85c50', x - 6, y, 4, foot - y - 22)
    b.d('#6d3945', x + 2, y, 1, foot - y - 22)
    // Sharpened: it stands on its point.
    for (let v = 0; v < 22; v++) {
      const half = R(9 * (1 - v / 24))
      b.d(ink, x - half - 1, foot - 22 + v, 2 * half + 2, 1)
      b.d(v > 14 ? '#2a2c4c' : '#ed965b', x - half, foot - 22 + v, 2 * half, 1)
      if (v < 14) b.d('#ffcc87', x - half, foot - 22 + v, half, 1)
    }
    for (const u of [-9, -3, 3]) b.d('#ed965b', x + u, foot - 24 - ((u + 9) % 5), 6, 3)
  }
  function pass(b, s) {
    if (s.row === row0 + 28 && s.col === col0 + 131) pencil(b, 131, 28, 36)
    if (s.row === row0 + 28 && s.col === col0 + 146) pencil(b, 146, 28, 36)
  }
  pass.along = 10
  pass.across = 2
  return pass
}
const [col0, row0] = [845, -74]

/** A batten along the upper edge, from which everything hangs that hangs on strings here. */
export function rail(b, s, k) {
  if (s.row !== row0 || !(s.flags & k.air)) return
  const [x, y] = [s.x - 8, s.y]
  b.d(ink, x, y, 16, 15)
  b.d('#6d3945', x, y, 16, 13)
  b.d('#8a4748', x, y, 16, 9)
  b.d('#c57351', x, y + 9, 16, 1)
  if (s.col % 9 === 0) b.d(ink, x + 6, y, 1, 13)
  if (s.col % 4 !== 0) return
  b.d(ink, x + 5, y + 3, 5, 5)
  b.d('#ed965b', x + 6, y + 4, 3, 3)
  b.d('#ffcc87', x + 6, y + 4, 2, 1)
}

/** The red line every sheet has at its left, straight down through the air until there is something to stand on. */
export function margin(b, s, k) {
  if (s.col !== col0 + 4 || s.row <= row0 || !(s.flags & k.air)) return
  b.d('#a45658', s.x - 1, s.y, 2, 16)
}

// Where the great sheet is held, and on which row it is there.
const held = [
  [35, 3],
  [48, 9],
  [70, 6],
  [77, 6],
]
/** Strings from the batten: they carry the great sheet, and the slung one that is the Nest. */
export function strings() {
  const top = row(1)
  const string = (b, x, foot) => {
    b.d('#c9d4dc', x, top, 1, foot - top)
    b.d(ink, x - 1, foot - 1, 3, 1)
  }
  function pass(b, s) {
    const c = s.col - col0
    if (s.row === row0 + 6 && c === 84) sling(b)
    const one = held.find(([at, foot]) => at === c && s.row === row0 + foot)
    if (!one) return
    // A clip that bites into the edge.
    const [x, y] = [s.x, s.floor(8)]
    string(b, x, y - 11)
    b.d(ink, x - 4, y - 11, 9, 7)
    b.d('#a9bfd6', x - 3, y - 10, 1, 6)
    b.d('#a9bfd6', x + 3, y - 10, 1, 6)
    b.d(ink, x - 7, y - 5, 15, 9)
    b.d('#a85c50', x - 6, y - 4, 13, 7)
    b.d('#ffcc87', x - 6, y - 4, 13, 1)
  }
  function sling(b) {
    const [left, right, foot] = [col(84), col(92), row(6)]
    for (const x of [left + 5, right - 6]) {
      string(b, x, foot - 4)
      b.d(ink, x - 2, foot - 5, 5, 6)
      b.d('#ed965b', x - 1, foot - 4, 3, 4)
    }
    for (let x = left - 3; x < right + 3; x++) {
      const u = Math.max(0, Math.min(1, (x - left) / (right - left)))
      const deep = R(22 * Math.sin(Math.PI * u) ** 0.7) + 5
      b.d('#2a4478', x, foot + 5, 1, deep)
      b.d(x % 24 ? '#213663' : '#2a4478', x, foot + 6, 1, Math.max(0, deep - 6))
      b.d('#8fa9cc', x, foot + 4 + deep)
    }
  }
  pass.along = 10
  pass.across = 9
  return pass
}

/** The hole of the set square, where its squares only have corners. */
export function eye() {
  const [x0, y0] = [col(134), row(19)]
  const r = 39
  function pass(b, s) {
    if (s.row - row0 !== 19 || s.col - col0 !== 134) return
    for (let v = 0; v < 80; v++) {
      const half = v < 1 || v > 78 ? 0 : R(Math.sqrt(Math.max(0, r * r - (v - 39.5) ** 2)))
      for (const [from, wide] of [
        [0, 40 - half],
        [40 + half, 40 - half],
      ])
        b.d('#c57351', x0 + from, y0 + v, wide, 1)
      if (!half) continue
      // Its rim catches the light where it faces up.
      b.d(v > 40 ? '#ffcc87' : '#41234b', x0 + 39 - half, y0 + v, 2, 1)
      b.d(v > 40 ? '#ffcc87' : '#41234b', x0 + 39 + half, y0 + v, 2, 1)
    }
    b.d('#41234b', x0 + 28, y0, 24, 1)
    b.d('#ffcc87', x0 + 28, y0 + 79, 24, 1)
  }
  pass.across = pass.along = 6
  return pass
}

/** A pin that something hangs from, seen from the front. */
export function pin(b, x, y) {
  b.disk(ink, x, y, 5)
  b.disk('#a85c50', x, y, 4)
  b.disk('#ed965b', x - 1, y - 1, 2)
  b.d(cream, x - 2, y - 2, 1, 1)
}
