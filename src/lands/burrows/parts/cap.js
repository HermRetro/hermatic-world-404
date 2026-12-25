import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { size } from '../../kit/tiles.js'

const R = Math.round
const [pale, soft, blue, shade, gill] = ['#eef6e6', '#c9d7e8', '#8993ae', '#555073', '#d9b7a6']
const moon = 0xcfe6ff
// With more light than this on it a cap folds.
const bright = 0.12
const slow = { out: 0.9, in: 0.5 }

/** How much of the light of somebody's lamp something else has taken away, for the caps that notice it first. */
const flicker = (it, w) => w.lands.get('burrows')?.state.lampShade ?? 0

/** The stem, from where it grows to the middle under the cap, as a bow. */
function stem(b, it, x, top) {
  const [u0, v0] = [it.homeX + it.from[0] * size, it.homeY + it.from[1] * size]
  const steps = 12
  const line = []
  for (let n = 0; n <= steps; n++) {
    const s = n / steps
    // First away from the wall, then upright.
    const u = u0 + (x - u0) * (1 - (1 - s) ** 2)
    const v = v0 + (top + 4 - v0) * s ** 1.4
    line.push([R(u), R(v)])
  }
  const pull = (tone, thick) => {
    const off = thick >> 1
    for (const [n, [u, v]] of line.slice(1).entries())
      b.line(tone, line[n][0] - off, line[n][1] - off, u - off, v - off, thick)
  }
  pull(ink, 6)
  pull(shade, 4)
  pull(soft, 2)
  b.disk(ink, u0, v0, 6, 4)
  b.disk(blue, u0, v0 - 1, 5, 3)
}

/** The hat at `open` from 0, shut like an umbrella, to 1, flat enough to stand on. */
function hat(b, x, top, open) {
  const half = R(7 + 17 * open)
  const tall = R(26 - 14 * open)
  const y = top + R(2 * (1 - open))
  // Shut it is a long bell with a hem that turns out, open a dome.
  const shape = (s) => {
    const bell = 2 + 3 * Math.sin(Math.min(1, s * 2.2) * 1.57) + (half - 5) * Math.max(0, s - 0.62) * 2.6
    const dome = half * Math.sqrt(1 - (1 - s) ** 2.6)
    return R(bell * (1 - open) + dome * open)
  }
  for (let v = 0; v < tall; v++) {
    const n = shape(v / tall)
    b.d(ink, x - n - 1, y + v, 2 * n + 3, 1)
    b.d(v < tall * 0.3 ? pale : v < tall * 0.66 ? soft : blue, x - n, y + v, 2 * n + 1, 1)
    if (v > 1 && v < tall * 0.6) b.d('#ffffff', x - n + 1, y + v, Math.max(1, R(n * 0.4)), 1)
    // Folds, which are gone when it is stretched.
    if (open < 0.6 && v > 6) for (const u of [-0.45, 0.35]) b.d(blue, x + R(n * u), y + v, 1, 1)
  }
  const wide = shape((tall - 1) / tall)
  b.d(ink, x - wide, y + tall, 2 * wide + 1, 1)
  if (open <= 0.5) return
  for (let u = -half + 3; u < half - 2; u += 3) b.d(u % 2 ? gill : '#a97a78', x + u, y + tall - 2, 2, 2)
  for (const [u, r] of [[-11, 3], [3, 4], [13, 2]]) b.disk('#ffffff', x + u, y + 4, r, 1) // prettier-ignore
}

const kind = {
  layer: 1,
  start(it, w) {
    it.open = w.lit(it.x, it.homeY - 8) > bright ? 0 : 1
    it.weigh = 0
    it.nudge = 0
  },
  box: (it) =>
    it.open > 0.75
      ? {
          left: it.x - it.w / 2,
          right: it.x + it.w / 2,
          top: it.y - size,
          bottom: it.y - size + 8,
          ledge: true,
        }
      : null,
  landed(it, w, body, speed) {
    it.weigh = Math.min(5, speed / 60)
    w.noise('puff', it.x, it.y - 12, { pitch: 1.4, soft: true })
  },
  step(it, w, dt) {
    const light = w.lit(it.x, it.y - 8)
    const full = w.load(it) > 0
    const shut = light > bright && !full
    // As soon as the lamp dims a little it looks out, and thinks better of it.
    const goal = shut ? Math.min(0.32, flicker(it, w) * 1.4) : 1
    const before = it.open
    it.open += Math.max(-dt / slow.in, Math.min(dt / slow.out, goal - it.open))
    if (before <= 0.75 && it.open > 0.75) {
      w.noise('pop', it.x, it.y - 10, { pitch: 0.8, soft: true })
      w.puff({
        x: it.x,
        y: it.y - 14,
        spread: 24,
        wide: 20,
        count: 7,
        gravity: -8,
        life: 1.4,
        colors: [pale, soft],
      })
    }
    if (before > 0.75 && it.open <= 0.75) w.noise('cloth', it.x, it.y - 10, { pitch: 1.5, soft: true })
    it.weigh += (0 - it.weigh) * Math.min(1, dt * 9)
  },
  paint(it, b) {
    const x = R(it.x)
    const top = R(it.y - size + (it.open > 0.75 ? it.weigh : 0))
    stem(b, it, x, top + 6)
    hat(b, x, top, it.open)
    if (it.open > 0.3) emit(b.ctx, x, top + 4, 34 * it.open, moon, 0.55 * it.open)
  },
}

/**
 * A white cap that is shy of light: folded like an umbrella while a quarter of a lamp falls on it, and flat and
 * firm in the dark. With somebody on it, it waits. Its square is the middle one of the three it covers.
 *
 * `from: [c, r]` where its stem grows, in squares from the lower edge of that square
 */
export const cap = ({ from, ...more }) => ({
  kind,
  from,
  free: true,
  w: 3 * size,
  h: size,
  era: 'now',
  ...more,
})
