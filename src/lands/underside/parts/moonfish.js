import { ink } from '../../../art/brush.js'
import { find } from './find.js'

// Fish that live in the moon and know their way about it. Whoever leaves it at its belly falls upwards: every few
// seconds a small school goes out there, round the end of the rim, up beside it and in again at the top.
const R = Math.round
const tones = ['#a9545a', '#ffb07a', '#fff3bb']
const [every, takes, behind] = [9, 3.4, 0.24]
const many = 6

// The way, as an angle and a distance from the middle of the moon: slowly to the end of the rim, fast upwards.
function track(u, n) {
  const part = u < 0.45 ? (u / 0.45) * 0.5 : 0.5 + 0.5 * ((u - 0.45) / 0.55) ** 1.5
  const angle = 1.05 - 2.1 * part
  const far = 74 + (62 + (n % 3) * 5) * Math.sin(Math.PI * part) ** 0.7
  return [Math.cos(angle) * far, Math.sin(angle) * far]
}

function swims(b, x, y, dx, dy, wag) {
  const [cx, cy] = [R(x), R(y)]
  if (Math.abs(dx) > Math.abs(dy)) {
    const s = dx > 0 ? 1 : -1
    b.d(ink, cx - 4, cy - 2, 9, 5)
    b.d(tones[1], cx - 3, cy - 1, 7, 3)
    b.d(tones[2], cx - 3, cy + 1, 7, 1)
    b.d(tones[0], cx - s * 5 - 1, cy - 2 + wag, 2, 4)
    return b.d(ink, cx + s * 2, cy, 1, 1)
  }
  const s = dy > 0 ? 1 : -1
  b.d(ink, cx - 2, cy - 4, 5, 9)
  b.d(tones[1], cx - 1, cy - 3, 3, 7)
  b.d(tones[2], cx + 1, cy - 3, 1, 7)
  b.d(tones[0], cx - 2 + wag, cy - s * 5 - 1, 4, 2)
  b.d(ink, cx, cy + s * 2, 1, 1)
}

const kind = {
  always: true,
  layer: 6,
  start: (it) => (it.moon = null),
  step(it, w) {
    it.moon ??= find(it, 'moon-face')
    ;[it.x, it.y] = [it.moon.x, it.moon.y]
    const round = Math.floor(w.time / every)
    if (round === it.round) return
    it.round = round
    if (w.reduced || Math.hypot(w.hero.x - it.x, w.hero.y - it.y) > 360) return
    w.noise('bubble', it.x + 40, it.y + 70, { volume: 0.5 })
  },
  paint(it, b, w, t) {
    if (!it.moon) return
    for (let n = 0; n < many; n++) {
      // Whoever wants it still sees them all along their way at once.
      const u = w.reduced ? (n + 0.6) / many : ((t % every) - n * behind) / takes
      if (u <= 0 || u >= 1) continue
      const [x, y] = track(u, n)
      const [px, py] = track(Math.max(0, u - 0.02), n)
      swims(b, it.x + x, it.y + y, x - px, y - py, w.reduced ? 0 : R(Math.sin(t * 14 + n)))
    }
  },
}

/** Swims round the moon wherever that hangs. */
export const moonfish = (more = {}) => ({ id: 'moonfish', kind, x: 0, y: 0, w: 1, h: 1, ...more })
