import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { drift } from '../../kit/paint/raster.js'
import { turf } from '../turf.js'
import { bare } from './glow.js'

// What the hill is when there is no fog to say otherwise: a house, turn within turn, on a long pale foot, and
// in the west two eyes that come up to see who it is.
const R = Math.round
const S = Math.sin
const size = 16
const grain = 2
/** The columns it is painted in, and the rows. */
const [from, to, top, bottom] = [86, 194, 20, 40]
/** Where its foot begins to get thinner towards both ends. */
const [tail, chin] = [102, 178]
const [middle, heart] = [141, 34]
const mod = (a, n) => ((a % n) + n) % n
const clamp = (u) => Math.max(0, Math.min(1, u))

const bands = ['#c57351', '#d9925f', '#c57351', '#9f514b', '#8a4650', '#6b3a4c']
const [seam, rimmed, gleam] = ['#41234b', '#ed965b', '#ffcc87']
const flesh = ['#6f5a78', '#8a7088', '#a98a94', '#c2a6a3', '#d8c3b4']

function tone(x, y) {
  const [u, v] = [(x / size + from - middle) * 0.82, y / size + top - heart]
  const far = Math.hypot(u, v * 1.18) + 0.5 * drift(x * 0.02, y * 0.02, 8)
  if (far < 21) {
    // One winding from the middle to the edge, each wider than the one before.
    const turn = Math.log(far / 1.6 + 0.5) * 1.5 - Math.atan2(v, u) / (2 * Math.PI)
    const part = mod(turn, 1)
    if (part < 0.05) return seam
    if (part < 0.1) return rimmed
    // Growth lines across it.
    const across = mod(Math.atan2(v, u) * 13 + turn * 2, 1)
    if (part < 0.16 && across < 0.5) return gleam
    const n = Math.floor(((part - 0.1) / 0.9) * bands.length)
    return across < 0.1 && n < 5 ? bands[n + 1] : bands[n]
  }
  if (far < 21.7) return seam
  // The foot goes on to both sides, in folds that lean the way it is going.
  const fold = 0.5 + 0.5 * S((x + 1.3 * y) * 0.055 + 1.6 * drift(x * 0.01, y * 0.02, 5))
  const down = clamp((y / size + top - 28) / 12)
  return flesh[Math.max(0, Math.min(4, Math.floor(fold * 2.4 + 2.6 - 2.4 * down)))]
}

let picture = null
/** How deep the foot goes under a column: at both ends it runs out into the grass. */
function sole(x) {
  const col = x / size + from
  const out = Math.max(tail - col, col - chin, 0) / (tail - from)
  return R((picture.height * Math.sqrt(1 - out * out) + 3 * S(x * 0.05)) / grain) * grain
}

// The walls in the two banks are built, and the round door stands in one of them: they stay as they are, and the
// shell rises beside them as round as it is everywhere.
const walls = [
  [126, 128.6],
  [151.4, 155],
]
const terrace = (25 - top) * size
const shoulder = 4

/** Where the shell begins under a place, a hand's breadth into the ground. */
function crustAt(line, x) {
  const col = x / size + from
  const ground = line[Math.floor((x + from * size) / 4)]
  const away = Math.min(...walls.map(([a, z]) => Math.max(a - col, col - z, 0)))
  if (away >= shoulder || ground > terrace) return ground + 15
  return terrace - (terrace - ground) * Math.sqrt(1 - (1 - away / shoulder) ** 2) + 15
}

/** Everything that is rock, from a hand's breadth under the grass. */
function flank(land) {
  if (picture) return picture
  picture = canvas((to - from) * size, (bottom - top) * size)
  const ctx = picture.getContext('2d')
  const line = turf(land).map((y) => y - land.top - top * size)
  for (let x = 0; x < picture.width; x += grain) {
    const first = R((crustAt(line, x) + 3 * S(x * 0.21) + 2 * S(x * 0.57)) / grain) * grain
    const deep = Math.min(
      picture.height,
      x / size + from > tail && x / size + from < chin ? 1e4 : sole(x),
    )
    let [start, last] = [first, null]
    for (let y = first; y <= deep; y += grain) {
      const next = y < deep - grain ? tone(x, y) : y < deep ? '#2f1b3c' : null
      if (next === last) continue
      if (last) {
        ctx.fillStyle = last
        ctx.fillRect(x, start, grain, y - start)
      }
      ;[start, last] = [y, next]
    }
    ctx.fillStyle = '#2f1b3c'
    ctx.fillRect(x, first, grain, grain)
  }
  return picture
}

const strip = 8
/** Painted over the rock, from the top down, as far as the fog has gone. Its lower edge is that of the fog. */
export function shell(b, land, part) {
  const image = flank(land)
  const deep = image.height * clamp(part)
  if (!deep) return
  const [x, y] = [land.left + from * size, land.top + top * size]
  if (part >= 1) return void b.ctx.drawImage(image, x, y)
  for (let u = 0; u < image.width; u += strip) {
    const ragged = 26 * drift(u * 0.012, 1, 3) + 9 * drift(u * 0.06, 2, 4)
    const high = R(Math.min(image.height, deep - ragged * Math.min(1, deep / 60)) / grain) * grain
    if (high > 0) b.ctx.drawImage(image, u, 0, strip, high, x + u, y, strip, high)
  }
}

// ---- the eyes

const stalks = [
  { col: 119.4, lean: 1.6, up: 0, late: 0 },
  { col: 124.4, lean: -1.2, up: 22, late: 0.25 },
]
const round = 13

function stalk(b, x, foot, y, lean, w) {
  const tall = foot - y
  for (let v = 0; v < tall; v += 2) {
    const u = v / tall
    const wide = R(9 + 9 * u * u)
    const bend = lean * size * (1 - u) ** 2 + (w.reduced ? 0 : 2 * S(w.time * 0.7 + u * 3) * (1 - u))
    const left = R(x + bend - wide / 2)
    b.d('#2f1b3c', left - 1, y + v, wide + 2, 2)
    b.d('#8a7088', left, y + v, wide, 2)
    b.d('#a98a94', left, y + v, R(wide * 0.6), 2)
    b.d('#d8c3b4', left + 1, y + v, 2, 2)
    if (mod(R(u * 40), 7) === 0) b.d('#8a7088', left + 2, y + v, R(wide * 0.5), 1)
  }
  return x + lean * size
}

function eye(b, x, y, open, h) {
  b.disk('#2f1b3c', x, y, round + 2)
  b.disk('#a98a94', x, y, round + 1)
  const high = R(round * open)
  if (high > 1) {
    b.disk('#fff3bb', x, y, round - 1, Math.max(1, high - 1))
    const far = Math.hypot(h.x - x, h.y - 20 - y) || 1
    const [u, v] = [R((5 * (h.x - x)) / far), R((5 * (h.y - 20 - y)) / far)]
    const pupil = Math.min(6, high - 1)
    b.disk('#1b1430', x + u, y + v, 6, Math.max(1, pupil))
    if (pupil > 3) b.d('#ffffff', x + u - 3, y + v - 3, 2, 2)
  }
  // The lid, and the light on it.
  if (open < 0.95) b.d('#6f5a78', x - round + 2, y - high, 2 * round - 3, 1)
  b.d('#d8c3b4', x - 7, y - round, 8, 1)
}

/** Two of them, as high as she is, for as long as she can see them. */
export const eyes = () =>
  bare((b, s) => {
    const { w } = s
    const { clear = 0, met = -99 } = w.lands.get('samehill').state
    const land = w.lands.get('samehill')
    if (clear < 0.35) return
    const { hero: h } = w
    const level = Math.max(land.top + 3 * size, Math.min(land.top + 17 * size, h.y - 26))
    for (const { col, lean, up, late } of stalks) {
      const part = clamp((clear - 0.35 - late * 0.4) / 0.5)
      if (!part) continue
      const rise = w.reduced ? Math.ceil(part * 3) / 3 : part * part * (3 - 2 * part)
      const foot = land.top + 27 * size
      const x = land.left + col * size
      const y = foot - R((foot - level - up) * rise)
      const at = stalk(b, x, foot, y + 8, lean, w)
      // They open once they are up. Every now and then they blink, one after the other.
      const blink = w.reduced
        ? 1
        : Math.abs(S(Math.min(Math.PI / 2, Math.abs(mod(w.time - late * 2, 7) - 6.7) * 5.2)))
      const open = clamp((w.time - met - late) / 0.9)
      eye(b, R(at), y, open * blink, h)
    }
  })
