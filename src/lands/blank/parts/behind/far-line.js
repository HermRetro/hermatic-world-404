// Someone Else's Line. High up on the white, very far away and very faint, somebody else draws a line: a dot
// that walks uphill, stops, jumps, falls and begins again. It gets on by one piece each time she comes to this
// land. When she draws a slope the dot gives a hop, and when she rests it sits down. At the fifth visit it has
// built itself a house.
import { across, down, fold } from '../../look/places.js'
import { everywhere } from '../everywhere.js'

const place = { x: across(144), y: down(14) }
/** It lies behind the sheet, so it moves less than the sheet does. */
const depth = 0.3
const tones = { line: '#b9b4b0', dot: '#8f8c94', light: '#ffcc87' }
const pace = 13
const seen = { x: 330, y: 210 }

// One piece for every visit, as points of a line.
const pieces = [
  [[-74, 0], [-40, 0], [-6, -34], [16, -34], [16, -10], [30, -10]], // prettier-ignore
  [[30, -10], [44, -24], [62, -24], [62, -40], [70, -40]], // prettier-ignore
  [[70, -40], [92, -62], [92, -48], [112, -48]], // prettier-ignore
  [[112, -48], [138, -74], [160, -74]], // prettier-ignore
]
const long = (piece) =>
  piece.slice(1).reduce((sum, [x, y], n) => sum + Math.hypot(x - piece[n][0], y - piece[n][1]), 0)
const lengths = pieces.map(long)

function at(piece, far) {
  let left = far
  for (let n = 1; n < piece.length; n++) {
    const [a, b] = [piece[n - 1], piece[n]]
    const part = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (left <= part || n === piece.length - 1) {
      const u = Math.min(1, left / part)
      // Straight down it fell, and there is no line of that.
      return { x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, falls: a[0] === b[0] }
    }
    left -= part
  }
  return { x: 0, y: 0, falls: false }
}

const kind = {
  always: true,
  start(it) {
    Object.assign(it, { far: 0, hop: 9, known: 0 })
    it.land.state.farLine = it
  },
  step(it, w, dt) {
    const h = w.hero
    if (!h || h.x < fold || Math.abs(h.x - place.x) > seen.x || Math.abs(h.y - place.y) > seen.y) return
    const { wet, idle } = it.land.state
    it.hop += dt
    const last = wet.at(-1)
    if (last && last.kind !== 1 && last.at !== it.known) {
      it.known = last.at
      if (it.hop > 0.6) it.hop = 0
    }
    if (idle < 3) it.far += pace * dt
  },
}

export const someoneElse = { kind, ...everywhere, id: 'far-line' }

function trace(b, piece, x, y, far) {
  let left = far
  for (let n = 1; n < piece.length && left > 0; n++) {
    const [a, z] = [piece[n - 1], piece[n]]
    const part = Math.hypot(z[0] - a[0], z[1] - a[1])
    const u = Math.min(1, left / part)
    if (a[0] !== z[0]) b.line(tones.line, x + a[0], y + a[1], x + a[0] + (z[0] - a[0]) * u, y + a[1] + (z[1] - a[1]) * u) // prettier-ignore
    left -= part
  }
}

function house({ d }, x, y, t) {
  for (let n = 0; n < 7; n++) d(tones.line, x - 7 + n, y - 9 - n, 1, 1)
  for (let n = 0; n < 7; n++) d(tones.line, x + 6 - n, y - 9 - n, 1, 1)
  d(tones.line, x - 5, y - 9, 1, 9)
  d(tones.line, x + 4, y - 9, 1, 9)
  d(tones.light, x - 1, y - 6, 2, 2)
  // Its smoke, one ring after the other.
  for (let n = 0; n < 3; n++) {
    const u = (t * 0.16 + n / 3) % 1
    d(tones.line, x + 3 + Math.round(3 * Math.sin(u * 5)), y - 17 - Math.round(u * 16), 2, 1)
  }
}

/** Paints it on the white, faint enough to be overlooked. */
export function paintFarLine(b, { land, w, ox, oy, W, H, t }) {
  const it = land.state.farLine
  if (!it) return
  const x = Math.round(place.x + (ox + W / 2 - place.x) * depth)
  const y = Math.round(place.y + (oy + H / 2 - place.y) * depth)
  if (x + 180 < ox || x - 90 > ox + W || y < oy || y - 110 > oy + H || ox + W < fold) return
  const visit = Math.max(1, w.visits(land.id))
  const now = Math.min(visit, pieces.length) - 1
  const done = visit > pieces.length
  for (let n = 0; n < now; n++) trace(b, pieces[n], x, y, lengths[n])
  const far = done || w.reduced ? lengths[now] : Math.min(lengths[now], it.far)
  trace(b, pieces[now], x, y, far)
  const walker = at(pieces[now], far)
  if (done) house(b, x + pieces.at(-1).at(-1)[0] - 8, y + pieces.at(-1).at(-1)[1], t)
  const sits = land.state.idle >= 3
  const up = w.reduced || it.hop > 0.5 ? 0 : Math.round(7 * Math.sin((it.hop / 0.5) * Math.PI))
  const [u, v] = [Math.round(x + walker.x), Math.round(y + walker.y) - up]
  b.d(tones.dot, u - 1, v - (sits ? 3 : 5), 3, sits ? 2 : 3)
  if (!sits) b.d(tones.dot, u - 1 + (Math.floor(it.far / 4) % 2), v - 2, 2, 2)
}
