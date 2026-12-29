import { cream, ink } from '../../../art/brush.js'
import { spring } from '../../kit/parts/movers/spring.js'
import { drawing } from '../../kit/text/paper.js'

// Sheets that did not turn out well, crumpled up. The small ones roll on before her feet, the large ones throw her
// up when she lands on them. Opened, each shows for a moment what was on it and closes again by itself.
const R = Math.round
const [lit, mid, low, deep] = [cream, '#c9d4dc', '#8fa9cc', '#4f6b98']
const opens = 0.35
const stays = 3.6
const width = 122
const made = spring({ look: 'mushroom', power: 5 })

/** A ball seen from the side, `r` pixels large, turned by eighths. Its creases are what one sees turning. */
function ball({ d, line }, x, y, r, turn, flat) {
  const high = R(2 * r - flat)
  for (let v = 0; v < high; v++) {
    const u = (v + 0.5) / high
    const half = R(Math.sqrt(1 - (2 * u - 1) ** 2) * (r + flat * 0.4) + ((v * 7 + turn * 3) % 3) - 1)
    d(ink, x - half - 1, y - high + v, 2 * half + 3, 1)
    d(u < 0.3 ? lit : u < 0.7 ? mid : low, x - half, y - high + v, 2 * half + 1, 1)
    if (u >= 0.3) d(low, x + half - R(r * 0.4), y - high + v, R(r * 0.4), 1)
  }
  d(ink, x - r + 2, y - high - 1, 2 * r - 3, 1)
  const [cx, cy] = [x, y - high / 2]
  for (let n = 0; n < 5; n++) {
    const a = ((turn + n * 1.7) * Math.PI) / 4
    const [c, s] = [Math.cos(a), Math.sin(a)]
    const [p, q] = [r * 0.25, r * 0.78]
    line(n % 2 ? deep : low, cx + c * p, cy + s * p * 0.9, cx + c * q - s * 3, cy + s * q * 0.85 + c * 2)
  }
}

const since = (it, w) => w.time - it.at

const kind = {
  returns: true,
  grip: 1,
  layer: 1,
  reach: 8,
  start(it, w) {
    made.kind.start?.(it, w)
    it.at = -99
    it.unfolded = -1
    it.vx = it.roll = 0
    it.was = false
  },
  // What is large enough carries her, and throws her when she lands on it.
  box: (it, w) => (it.large && !(since(it, w) < stays) ? made.kind.box(it, w) : null),
  push: (it, w, h, input, dt) => it.large && made.kind.push(it, w, h, input, dt),
  // First of all come things that something can be done with.
  first: () => -8,
  prompt: (it, w) => (since(it, w) < stays + opens ? null : 'Open'),
  wants: () => null,
  use(it, w) {
    it.unfolded = (it.unfolded + 1) % it.sheets.length
    it.sheet = it.sheets[it.unfolded]
    it.at = w.time
    it.vx = 0
    w.noise('paper-out', it.x, it.y)
    w.beside = { text: it.sheet.text || it.sheet.shows, until: w.time + stays }
    return 'read'
  },
  step(it, w, dt) {
    const age = since(it, w)
    const open = age < stays
    if (!open && it.was) w.noise('rustle', it.x, it.y)
    it.was = open
    if (it.large) return made.kind.step(it, w, dt)
    if (open) return
    const h = w.hero
    if (Math.abs(h.x - it.x) < 12 && Math.abs(h.y - it.y) < 12 && Math.abs(h.vx) > 60) {
      if (!it.vx) w.noise('rustle', it.x, it.y, { soft: true })
      it.vx = h.vx * 1.15
    }
    it.vx *= 1 - Math.min(1, 1.9 * dt)
    if (Math.abs(it.vx) < 4) return void (it.vx = 0)
    const x = it.x + it.vx * dt
    // It lies in its bowl: at the end of the level floor it comes back.
    const level = w.plane.filled(x, it.y, it.y + 2) && !w.plane.filled(x, it.y - 3, it.y - 1)
    if (!level || Math.abs(x - it.homeX) > it.range) return void (it.vx *= -0.5)
    it.roll += (x - it.x) / it.r
    it.x = x
  },
  paint(it, b, w) {
    const age = since(it, w)
    if (age < stays + opens) return sheet(it, b, w, age)
    const turn = Math.floor((it.roll * 4) / Math.PI) + it.seed
    const x = R(it.x)
    const y = R(it.y)
    // The corners of the other sheets stick out in the fold.
    for (let i = 1; i < it.sheets.length; i++) {
      const u = x + it.r - 2 + 3 * (i - 1)
      const v = y - it.r - 4
      b.d(ink, u, v - i, 5, 7)
      b.d(i + it.unfolded + 1 < it.sheets.length ? lit : low, u + 1, v + 1 - i, 3, 5)
    }
    ball(b, x, y, it.r, ((turn % 8) + 8) % 8, it.large ? Math.max(0, R(it.flat)) : 0)
  },
}

// It springs open from the floor upwards and falls in on itself again.
function sheet(it, b, w, age) {
  const { image, w: wide, h: high } = drawing(it.sheet, 'torn', width)
  const u = w.reduced ? 1 : age < opens ? age / opens : age > stays ? 1 - (age - stays) / opens : 1
  const n = Math.max(6, R(high * u))
  const m = Math.max(10, R(wide * (0.35 + 0.65 * u)))
  const [x, y] = [R(it.x - m / 2), R(it.y) - n]
  if (m === wide && n === high) b.ctx.drawImage(image, x, y)
  else b.ctx.drawImage(image, 0, 0, wide, high, x, y, m, n)
  // Its lower corners are still a little crumpled: that is what it stands on.
  for (const [at, way] of [
    [x, 1],
    [x + m - 1, -1],
  ])
    for (let v = 0; v < 5; v++) {
      b.d(ink, at + way * (v - 3), y + n - 1 - v, 6 - v, 1)
      b.d(low, at + way * (v - 2), y + n - 1 - v, 4 - v || 1, 1)
    }
}

/** `sheet` what is on it, `r` half its size in pixels: from 12 on it throws her. `range` how far it may roll. */
export const crumple = ({ sheet, inside = [], r = 7, range = 70, seed = 0, ...more }) => ({
  ...made,
  give: 7,
  ...more,
  sheet,
  sheets: [sheet, ...inside],
  r,
  range,
  seed,
  large: r >= 12,
  w: 2 * r,
  h: 2 * r - 2,
  kind,
})
