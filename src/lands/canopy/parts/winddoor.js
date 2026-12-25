import { ink } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { still } from '../../kit/paint/decor.js'
import { windAt } from '../../kit/parts/currents/winds.js'
import { size } from '../../kit/tiles.js'

// A round door in the last tree. A cloud with fat cheeks is carved on it, and round its edge somebody has nailed
// ribbons. They hang. It has no handle: once all of them fly, it rolls aside and stays there.
const R = Math.round
const radius = 34
const turns = 12
// Wind enough to lift a ribbon to its full length, and so long it has to last.
const strong = 110
const sure = 1.3

const [bark, wood, light, rim, gap] = ['#573046', '#8d4c47', '#c57351', '#ffcc87', '#2a1c33']
const [cloud, shade, bright] = ['#b9a9b4', '#8a7690', '#f3dfc4']

/** What is at a point of the closed door, `u` to the right and `v` down from its middle. */
function carved(u, v) {
  const far = Math.hypot(u, v)
  if (far > radius) return null
  if (far > radius - 2) return ink
  if (far > radius - 6) return u + v < -14 ? rim : u + v < 12 ? light : wood
  if (far > radius - 7) return ink
  const face = head(u + 1, v)
  if (face) return face
  // Rays of planks behind the cloud.
  const a = Math.atan2(v, u) / (Math.PI / 6)
  if (Math.abs(a - R(a)) * far < 0.7 && far > 8) return gap
  return u + v * 0.4 < -6 ? wood : bark
}

const puffs = [[-9, -12, 9], [2, -15, 9], [11, -9, 8], [-15, -2, 8], [-14, 9, 8], [-3, 14, 9], [8, 11, 7], [0, 0, 15]] // prettier-ignore
function head(u, v) {
  const deep = Math.max(...puffs.map(([x, y, r]) => r - Math.hypot(u - x, v - y)))
  // Two cheeks as round as apples, and lips that push out to the left, where the wind is going.
  const cheek = 7 - Math.hypot(u + 3, v - 6)
  const lips = Math.max(4.5 - Math.hypot(u + 17, v - 5), 3 - Math.hypot(u + 22, v - 5))
  if (deep < 0 && lips < 0) return null
  if (Math.min(-deep, -lips) > -1.4) return ink
  if (Math.abs(v + 4) < 0.8 && Math.abs(u + 9) < 3.2) return ink
  if (Math.abs(v + 9 - 0.2 * (u + 9)) < 0.7 && Math.abs(u + 9) < 3.6) return shade
  if (Math.hypot(u + 21, v - 5) < 1.3) return ink
  if (cheek > 0) return cheek < 1 ? shade : u + v < 0 ? '#f0a58a' : '#d9805a'
  for (const [x, y, r] of puffs) {
    const at = r - Math.hypot(u - x, v - y)
    if (at > 0 && at < 1.2 && deep > 3 && u - x < 0) return shade
  }
  return u + v < -10 ? bright : u + v > 12 ? shade : cloud
}

const poses = Array.from({ length: turns }, (_, n) =>
  still(radius * 2 + 4, radius * 2 + 4, (b, w) => {
    const a = (-n / turns) * 2 * Math.PI
    const [c, s] = [Math.cos(a), Math.sin(a)]
    for (let y = 0; y < w; y++)
      for (let x = 0; x < w; x++) {
        const [u, v] = [x - w / 2 + 0.5, y - w / 2 + 0.5]
        const tone = carved(u * c - v * s, u * s + v * c)
        if (tone) b.d(tone, x, y)
      }
  }),
)

// So far it rolls, and by so many of its poses it has turned then.
const way = 58
const turned = R((way / (2 * Math.PI * radius)) * turns)

// `[px to the right of its middle, px down, length, tone]`: all of them in the two rows the wind comes through.
/** @type {[number, number, number, string, string][]} */
const ribbons = [
  [13, -30, 30, '#e0483f', '#8a2f3c'],
  [20, -25, 27, '#ffcc87', '#c57351'],
  [25, -18, 30, '#5fb7c6', '#2f7f97'],
  [28, -10, 25, '#e0483f', '#8a2f3c'],
  [30, -2, 28, '#b9c46a', '#3a7a55'],
]

const kind = {
  // Behind the plaster of the painted wall, where it rolls to.
  layer: -5,
  // It has to notice the wind from as far as she can see it.
  start(it, w) {
    it.open = w.kept(it) ? 1 : 0
    it.held = 0
    it.lift = ribbons.map(() => 0)
  },
  box: (it) =>
    it.open < 0.7 ? { left: it.x - size, right: it.x + size, top: it.y - 4 * size, bottom: it.y } : null,
  step(it, w, dt) {
    // The wind counts up to where it meets the trunk; what is left of it goes up there.
    const x = it.x + 5 * size
    const middle = it.y - 2 * size
    // When little is missing they stir already.
    const nearly = !w.on(it.land, it.sets) && bough(it).sunk < 3 && !w.reduced
    const breath = nearly ? 0.3 + 0.16 * Math.sin(w.time * 5) : 0
    for (const [n, [, v]] of ribbons.entries()) {
      const wind = windAt(w, x, middle + v) / strong
      const air = Math.abs(wind) > breath ? wind : -breath
      it.lift[n] += (Math.max(-1.1, Math.min(1.1, air)) - it.lift[n]) * Math.min(1, dt * 3)
    }
    if (!it.open && w.on(it.land, it.sets)) it.open = 1
    if (it.open) {
      const before = it.open
      it.open = Math.min(1, it.open + dt / 1.6)
      if (before < 1 && it.open === 1) w.call('thud', it.x - way, it.y, it, 120)
      return
    }
    // The bough has to be there too, or it would only seem as if nothing hung in the way.
    const all = it.lift.every((one) => Math.abs(one) > 0.8) && w.awake.includes(bough(it))
    it.held = all ? it.held + dt : 0
    if (it.held < sure) return
    it.open = 0.01
    w.noise('stone', it.x, middle, { size: 1.4 })
    w.noise('sky-wind', it.x, middle)
    w.puff({ x: it.x - 12, y: it.y, wide: 30, count: 14, vy: -18, life: 0.9, colors: ['#8d5a5a', '#c98a68'] }) // prettier-ignore
    done(w, it, { x: it.x, y: middle })
  },
  paint(it, b, w) {
    const u = it.open * it.open * (3 - 2 * it.open)
    const [x, y] = [it.x - R(way * u), it.y - 2 * size]
    const pose = R(turned * u) % turns
    poses[(turns - pose) % turns](b.ctx, x, y + radius + 2)
    for (const [n, one] of ribbons.entries()) ribbon(it, b, w, one, it.lift[n], n)
  },
}
const bough = (it) => (it.bough ??= it.land.things.find((one) => one.name === it.waits))

// Nailed to the bark beside the door, so they stay when it goes.
function ribbon(it, b, w, [u, v, long, tone, back], lift, n) {
  const [x, y] = [it.x + u, it.y - 2 * size + v]
  const t = w.reduced ? 0 : w.time
  const flat = Math.min(1, Math.abs(lift))
  let [a, c] = [x, y]
  for (let i = 0; i < long; i++) {
    const wave =
      flat * 0.75 * Math.sin(i * 0.42 - t * 9 + n * 1.7) + (1 - flat) * 0.1 * Math.sin(t * 1.3 + n)
    const out = Math.sign(lift) * flat * 0.96
    a += out
    c += Math.sqrt(Math.max(0, 1 - out * out)) * (1 - flat * 0.5) + wave * flat
    b.d(ink, R(a) - 1, R(c), 4, 2)
    b.d(Math.sin(i * 0.42 - t * 9 * flat + n * 1.7) > 0 ? tone : back, R(a), R(c), 2, 2)
  }
  b.d(ink, x - 2, y - 2, 5, 5)
  b.d(rim, x - 1, y - 1, 3, 2)
}

/** It stands in an opening two squares wide and four high; `waits` is the bough that holds back its wind. */
export const windDoor = ({ waits, ...more }) => ({
  kind,
  era: 'now',
  waits,
  w: 2 * size,
  h: 4 * size,
  sets: 'curtain',
  ...more,
})
