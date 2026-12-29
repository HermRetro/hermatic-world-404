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

// Its rows from the mouth to the tail: how far along the body, how wide it is there, and of what.
const body = [
  [4, 1, 1],
  [3, 3, 1],
  [2, 3, 1],
  [1, 5, 1],
  [0, 5, 1],
  [-1, 3, 1],
  [-2, 3, 1],
  [-3, 1, 0],
]
function swims(b, x, y, dx, dy, wag) {
  const [cx, cy] = [R(x), R(y)]
  const across = Math.abs(dx) > Math.abs(dy)
  const s = (across ? dx : dy) > 0 ? 1 : -1
  // `a` goes along the fish and `v` across it, whichever way it swims.
  const p = (tone, a, v, wide = 1) =>
    across ? b.d(tone, cx + s * a, cy + v, 1, wide) : b.d(tone, cx + v, cy + s * a, wide, 1)
  for (const [a, wide] of body) p(ink, a, -(wide >> 1) - 1, wide + 2)
  p(ink, 5, 0)
  p(ink, -4, wag - 2, 5)
  p(ink, -5, wag - 3, 7)
  for (const [a, wide, tone] of body) p(tones[tone], a, -(wide >> 1), wide)
  for (let a = -1; a < 3; a++) p(tones[2], a, 1)
  // The tail is notched.
  p(tones[0], -4, wag - 1, 3)
  for (const v of [-2, 1]) p(tones[0], -5, wag + v, 2)
  p(ink, 2, 0)
}

const kind = {
  always: true,
  // A whistle at the rim calls the school out early. Follow them.
  hear(it, w, { name }) {
    if (name !== 'whistle' || Math.hypot(w.hero.x-it.x,w.hero.y-it.y)>210) return
    it.summoned = w.time
    w.noise('bubble',it.x+40,it.y+70)
  },
  layer: 6,
  start: (it) => (it.moon = null),
  step(it, w) {
    it.moon ??= find(it, 'moon-face')
    ;[it.x, it.y] = [it.moon.x, it.moon.y]
    const round = Math.floor((w.time-(it.summoned ?? 0)) / every)
    if (round === it.round) return
    it.round = round
    if (w.reduced || Math.hypot(w.hero.x - it.x, w.hero.y - it.y) > 360) return
    w.noise('bubble', it.x + 40, it.y + 70, { volume: 0.5 })
  },
  paint(it, b, w, t) {
    if (!it.moon) return
    for (let n = 0; n < many; n++) {
      // Whoever wants it still sees them all along their way at once.
      const u = w.reduced ? (n + 0.6) / many : (((t - (it.summoned ?? 0)) % every) - n * behind) / takes
      if (u <= 0 || u >= 1) continue
      const [x, y] = track(u, n)
      const [px, py] = track(Math.max(0, u - 0.02), n)
      swims(b, it.x + x, it.y + y, x - px, y - py, w.reduced ? 0 : R(Math.sin(t * 14 + n)))
    }
  },
}

/** Swims round the moon wherever that hangs. */
export const moonfish = (more = {}) => ({ id: 'moonfish', kind, x: 0, y: 0, w: 1, h: 1, ...more })
