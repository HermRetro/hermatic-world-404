// Thin things printed on the high white: the Wire with its pole, and the Kite on its string.
import { still } from '../../kit/paint/decor.js'
import { ink } from '../parts/line/paint.js'
import { across, down, house, kite, sheet, stamp, wire } from './places.js'

const faint = '#a7a3a0'

// It stands on the Stamp, as if somebody had taken that for a hill.
const poleFoot = 141.5
const pole = still(40, 336, (b) => {
  b.d(ink, 18, 4, 4, 332)
  b.d('#5a5563', 19, 6, 1, 328)
  for (const [y, half] of [
    [15, 15],
    [27, 11],
  ]) {
    b.d(ink, 20 - half, y, 2 * half, 3)
    for (const side of [-1, 1]) b.d(ink, 20 + side * (half - 3) - 1, y - 5, 3, 5)
  }
  // Pegs only far up: nobody can climb it.
  for (let y = 48; y < 250; y += 26) b.d(ink, y % 52 ? 14 : 22, y, 4, 2)
})

const paperKite = still(64, 64, (b) => {
  for (let v = 0; v < 52; v++) {
    const half = Math.round(v < 18 ? v * 1.1 : (52 - v) * 0.585)
    b.d(ink, 32 - half - 1, 6 + v, 2 * half + 3, 1)
    if (half > 1 && v > 1 && v < 50)
      b.d(v < 18 ? '#fffdf2' : '#e9e4d4', 32 - half + 1, 6 + v, 2 * half - 1, 1)
  }
  b.d(ink, 32, 6, 1, 52)
  b.d(ink, 12, 24, 41, 1)
})

/** So long the kite is still about a tug at its string, in seconds. */
const minds = 1.8

// How the kite moves once there is wind: a little to the side and up, and never far from its string.
function pull(view) {
  const { w, land } = view
  const u = (w.time - (land.state.tugged ?? -9)) / minds
  const wind = blow(view)
  if (u >= 1) return wind
  // First it comes down to her hand, then it wants to be higher than before.
  const down = w.reduced ? 10 : Math.round(22 * Math.sin(u * Math.PI * 2) * (1 - u))
  return { x: wind.x - Math.round(down / 3), y: wind.y + down, blown: wind.blown || u * 9 }
}

function blow({ w, land, t }) {
  if (w.reduced || !w.on(land, 'wind')) return { x: 0, y: 0, blown: 0 }
  return {
    x: Math.round(3 * Math.sin(t * 0.8)),
    y: Math.round(-3 - 3 * Math.sin(t * 1.3)),
    blown: t * 3,
  }
}

function string(b, view) {
  const { ox, oy, W, H } = view
  const { x: aside, y: lift, blown } = pull(view)
  const from = [across(house.left + 4), down(house.ridge)]
  const to = [across(kite.col), down(kite.row)]
  // The ridge and the bridle are different distances apart on each
  // axis. The long strand always ends at the moving kite.
  const span = to[0] + aside - from[0]
  const rise = to[1] + lift - from[1]
  for (let n = Math.max(0, Math.floor(ox - from[0])); n <= Math.min(span, ox + W - from[0]); n++) {
    const s = n / span
    const y = from[1] + Math.round(s * rise + 28 * s * (1 - s))
    if (y >= oy && y < oy + H && n % 9 < 7) b.d(faint, from[0] + n, y, 1, 1)
  }
  // Its tail, three bows on a bent thread.
  for (let n = 0; n < 120; n++) {
    const x = to[0] + aside + 4 + Math.round((blown ? 3 + n * 0.06 : 5) * Math.sin(n * 0.13 - blown))
    const y = to[1] + lift + 22 + n
    b.d(faint, x, y, 1, 1)
    if (n % 36 === 30) {
      b.d(ink, x - 5, y - 1, 4, 3)
      b.d(ink, x + 2, y - 1, 4, 3)
    }
  }
}

/** The high white, every frame: only what is in sight costs anything. */
export function paintSights(b, view) {
  const { ox, oy, W, H } = view
  const y = down(wire.row)
  if (y > oy && y < oy + H) {
    const from = Math.max(ox, across(poleFoot))
    const to = Math.min(ox + W, across(sheet.right))
    if (to > from) b.d(ink, from, y, to - from, 1)
    // A nail holds its other end, at the very edge of the sheet.
    b.d(ink, across(sheet.right) - 4, y - 3, 3, 7)
    b.d(faint, across(sheet.right) - 3, y - 2, 1, 1)
  }
  string(b, view)
  pole(b.ctx, across(poleFoot), down(stamp.top))
  const { x, y: lift } = pull(view)
  paperKite(b.ctx, across(kite.col) + x, down(kite.row) + 32 + lift)
}
