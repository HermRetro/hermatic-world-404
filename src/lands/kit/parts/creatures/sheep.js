import { since, beat, kin, luck } from './being.js'
import { blinks } from './manners.js'
import { footingAt, cast, limb, pose, sided } from './art.js'
import { stroller, plain } from './stroller.js'
import { ink, cream, plum } from '../../../../art/brush.js'

const fleece = cast(30, 20, 14, (d, dye) => {
  const [light, tuft, body, shade] = dye.wool ?? ['#fff5d9', '#e6d3bd', '#c5b6b1', '#a094a5']
  for (const [u, v, r] of curls) disk(d, ink, u, v, r + 1)
  for (const [u, v, r] of curls) disk(d, body, u, v, r)
  for (const [u, v, r] of curls) disk(d, v > -9 ? shade : tuft, u - 1, v - 1, r - 1)
  for (const [u, v, r] of curls) if (v < -9) disk(d, light, u - 1, v - 2, r - 2)
  for (const [u, v] of [
    [-9, -9],
    [-5, -11],
    [2, -10],
    [6, -7],
    [-2, -5],
  ]) {
    d(tuft, u, v, 3)
    d(tuft, u + 2, v - 1)
  }
})
const curls = [
  [-9, -7, 4],
  [9, -7, 4],
  [-3, -5, 4],
  [4, -5, 4],
  [-8, -12, 4],
  [-1, -13, 5],
  [7, -12, 5],
  [0, -8, 5],
]
function disk(d, tone, u, v, r) {
  for (let j = -r; j <= r; j++) {
    const wide = Math.round(Math.sqrt(r * r - j * j + 0.8))
    d(tone, u - wide, v + j, wide * 2 + 1)
  }
}
const colors = { f: '#3b3553', F: '#5b5478' }
const face = pose(
  [
    '..KwwK...',
    '.KwwwwK..',
    'KKwwwfKK.',
    'KFKffffK.',
    '.KKfwKffK',
    '..KfffffK',
    '...KfffFK',
    '....KKKK.',
  ],
  { foot: 4, colors },
)

const kind = stroller('sheep', {
  pace: 16,
  run: 55,
  acts: 2,
  hum: () => 'sheep',
  start: (it) => {
    it.hop = null
    it.copied = 0
  },
  // Where one of them jumped, the next one jumps too. There is nothing there.
  leads(it, w, dt) {
    if (it.hop !== null) {
      it.hop += dt
      if (it.hop > 0.5) it.hop = null
      return it.pace === 0
    }
    if (!beat(it, w, 6) || it.mood !== 'stroll') return false
    const other = kin(it, w, 'sheep', 260)
    const spot = other?.fence
    const passes = spot !== undefined && Math.abs(it.x - spot) < 5 && it.fence !== spot
    if (!passes && !(it.fence === undefined && luck(it) < 0.06)) return false
    it.fence = passes ? spot : it.x
    it.hop = 0
    return false
  },
  paint(it, b, w, t) {
    const { x, dir } = it
    const jump = it.hop === null || w.reduced ? 0 : Math.round(13 * Math.sin((it.hop / 0.5) * Math.PI))
    const y = it.y - jump
    const d = sided(b, x, y, dir)
    const act = it.mood === 'act' ? since(it) : 0
    const dip = w.reduced ? 0 : Math.max(0, Math.min(1, (act - 0.2) * 3, (1.8 - act) * 3))
    const wool = it.dye?.wool?.[0] ?? cream
    for (const [n, u] of [-8, 8, -4, 4].entries()) {
      const phase = it.gait * 0.35 + (n === 1 || n === 2 ? Math.PI : 0)
      const swing = jump ? Math.sign(u) * 3 : it.pace ? Math.round(Math.sin(phase) * 2) : 0
      const foot = u + swing
      const sole =
        (jump || it.mood === 'drift' ? 0 : footingAt(it, foot)) -
        (it.pace ? Math.max(0, Math.round(2 * Math.cos(phase))) : 0)
      limb(d, n < 2 ? plum : '#6b607d', u, -9, foot, sole - 3, 2, 1)
      d(ink, foot - 1, sole - 2, 4, 2)
    }
    const chew = !w.reduced && !it.pace && Math.floor(t * 2.5 + it.homeX) % 2 ? 1 : 0
    const u = 13 + Math.round(2 * dip)
    const v = -10 + Math.round((9 + footingAt(it, u)) * dip) + chew
    limb(d, it.dye?.f ?? plum, 8, -14, u - 1, v - 6, 3, 1)
    fleece(b, x, y - 5, dir, it.dye)
    face(b, x + dir * u, y + v, dir, it.dye)
    if (blinks(it, t)) d(it.dye?.F ?? '#5b5478', u, v - 4, 2)
    d(wool, -14, -14, 2, 3)
  },
})

/**
 * A sheep. It grazes and chews. While it walks it may jump over nothing at all, and from then on every other
 * sheep that comes past jumps there too.
 */
export const sheep = (options = {}) => ({ kind, ...plain, w: 24, h: 22, range: 80, ...options })
