import { ring } from '../../kit/parts/finds/rings.js'
import { toward } from '../../kit/parts/machinery.js'
import { chalk, silk } from '../look/tones.js'

// Among the ferns and fishes in the wall lies one that nobody will find in a book. Asked, it turns, and shows
// where the nearest thing is that she has not come upon yet. It does not say what.
const R = Math.round

/** What it knows of, in this order: whether she has it, and where it is in squares of the land. */
/** @type {[(w: any, land: any) => boolean, number, number][]} */
const knows = [
  [(w, land) => w.on(land, 'chute'), 112, 80],
  [(w) => w.found.has('edge/lodger'), 22, 40],
  [(w) => w.found.has('edge/paper'), 147, 62],
  [(w) => w.found.has('edge/chair'), 134, 60],
  [(w) => w.found.has('girl:edge'), 198, 33],
]

const kind = {
  layer: -5,
  reach: 12,
  start: (it, w) =>
    Object.assign(it, { angle: w.kept(it) ? angleOf(it, w) : -0.7, asked: -9, was: -0.7 }),
  prompt: () => 'Touch',
  wants: () => null,
  use(it, w) {
    it.asked = w.time
    w.keep(it)
    w.call('stone', it.x, it.y - 24, it, 120, { sound: 'slab' })
    return 'operate'
  },
  step(it, w, dt) {
    if (w.time - it.asked > 4) return
    const to = angleOf(it, w)
    const off = Math.atan2(Math.sin(to - it.angle), Math.cos(to - it.angle))
    const before = it.angle
    it.angle = w.reduced ? to : toward(it.angle, it.angle + off, 2.4 * dt)
    if (!w.reduced && Math.abs(off) > 0.05 && w.ticks % 14 === 0) dust(it, w)
    if (before !== it.angle && Math.abs(off) < 0.02) arrives(it, w)
  },
  paint(it, { d }, w) {
    const [x, y] = [R(it.x), R(it.y) - 24]
    const [c, s] = [Math.cos(it.angle), Math.sin(it.angle)]
    const dot = (u, v, tone) => d(tone, x + R(u * c - v * s), y + R(u * s + v * c), 2, 2)
    // The same pale stone as all that lie here, and ribs across it, only that these are no ribs.
    const drawn = (shift, tone) => {
      for (let u = -13; u <= 13; u++) dot(u + shift, shift, tone)
      for (let n = 1; n <= 8; n++)
        for (const side of [-1, 1]) dot(13 - n + shift, side * n + shift, tone)
      for (const u of [-13, -9, -5])
        for (const v of [-3, -2, 2, 3]) dot(u - Math.abs(v) + 2 + shift, v + shift, tone)
    }
    drawn(1, '#2f2946')
    drawn(0, w.time - it.asked < 3 ? silk[0] : chalk[2])
  },
}

function angleOf(it, w) {
  const { land } = it
  const next = knows.find(([known]) => !known(w, land))
  // When there is nothing left it points at her.
  const [x, y] = next
    ? [land.left + next[1] * 16 + 8, land.top + next[2] * 16 + 8]
    : [w.hero?.x ?? it.x, (w.hero?.y ?? it.y) - 16]
  return Math.atan2(y - it.y + 24, x - it.x)
}

const dust = (it, w) =>
  w.puff({ x: it.x, y: it.y - 24, wide: 12, count: 2, vy: 16, gravity: 120, life: 0.7, colors: chalk })
const arrives = (it, w) => ring(w, it.land, it.x, it.y - 24, { to: 30 })

export const fossilArrow = (options) => ({ kind, era: 'now', w: 28, h: 40, ...options })
