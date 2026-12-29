import { ink } from '../../../art/brush.js'
import { sprite } from '../../kit/parts/rides/art.js'
import { drift } from '../../kit/paint/raster.js'

// Two lips of stone across a way. They hear everything and shut before every sound. The lower one lies on the
// floor and feels running feet in it at once, for she is quicker than the noise she makes. After three quiet
// seconds they open again. On whatever lies or stands between them they never close.
const [quiet, pace, feels] = [3, 5, 104]
const tones = ['#11172f', '#1a2140', '#262a4c', '#3a3656', '#605878', '#8d86a8']
const R = Math.round
const [wide, upper, lower] = [38, 30, 25]

// A lip in its stone, swollen in the middle. `way` 1 for the one that comes down.
const lip = (tall, way) =>
  sprite(wide, tall, ({ d }) => {
    for (let x = 0; x < wide; x++) {
      const u = (x / (wide - 1)) * 2 - 1
      const long = R(tall * (0.8 + 0.2 * Math.sqrt(1 - u * u)) - 1.5 * drift(x * 0.3, 1, 4))
      for (let n = 0; n < long; n++) {
        const y = way > 0 ? n : tall - 1 - n
        // Swollen: light from above, dark towards the crease.
        const v = n / long
        const lit =
          way > 0 ? 2 + 2.9 * v - 3.4 * Math.max(0, v - 0.72) * 4 : 2.1 + 4.4 * Math.max(0, v - 0.45)
        const side = Math.abs(u) > 0.86 ? -1 : 0
        const k = Math.max(
          0,
          Math.min(5, R(lit + side - (u > 0.3 ? 0.7 : 0) + 0.6 * drift(x * 0.2, y * 0.3, 9))),
        )
        d(n >= long - 1 ? ink : tones[k], x, y, 1, 1)
      }
    }
    // Small creases, as in lips that are pressed together often.
    for (let x = 5; x < wide - 4; x += 6) {
      const at = way > 0 ? tall - 9 : 3
      d('#1a2140', x + R(drift(x, 2, 3) * 2), at, 1, 6)
    }
  })
const [above, below] = [lip(upper, 1), lip(lower, -1)]

// Narrower than the shut lips: whoever leans against them is not between them.
const zone = (it) => ({ left: it.x - 14, right: it.x + 14, top: it.y - 48, bottom: it.y })

function between(it, w) {
  const { left, right, top, bottom } = zone(it)
  const inside = (one, tall) =>
    one.x + (one.w ?? 14) / 2 > left &&
    one.x - (one.w ?? 14) / 2 < right &&
    one.y > top &&
    one.y - tall < bottom
  if (inside({ x: w.hero.x, y: w.hero.y, w: 12 }, 30)) return true
  return w.awake.some((one) => one.kind.tall && one !== w.carried && inside(one, one.h))
}

const running = (it, { x, y, vx, ground, low }) =>
  !!ground && !low && Math.abs(vx) > 30 && Math.abs(x - it.x) < feels && Math.abs(y - it.y) < 24

function startle(it, w) {
  // Once, and not at each step.
  if (w.time - it.heard > 1) {
    w.noise('stone-tap', it.x, it.y - 30, { size: 1.6 })
    w.puff({ x: it.x, y: it.y - 40, wide: 14, vy: 10, count: 4, gravity: 140, colors: ['#a9a2c0'] })
  }
  it.heard = w.time
}

const kind = {
  layer: 3,
  start(it) {
    it.solid = false
    it.shut = 0
    it.heard = -99
  },
  hear: startle,
  box(it) {
    return it.solid ? { left: it.x - 16, right: it.x + 16, top: it.y - 48, bottom: it.y } : null
  },
  step(it, w, dt) {
    if (running(it, w.hero)) startle(it, w)
    // A footprint on the sill counts just like a physical prop.
    const print = w.gear.tools.pocket.print
    const held = print && Math.abs(print.x-it.x)<18 && Math.abs(print.y-it.y)<5
    const loud = !held && w.time - it.heard < quiet
    const free = !loud || !between(it, w)
    const goal = loud && free ? 1 : 0
    // Keep the passage blocked while the lips are parting. Once somebody
    // is in the gap they yield, even to the last step of a run.
    it.solid = it.shut > 0.12 && (it.solid || !between(it,w))
    if (it.shut === goal) return
    const before = it.shut
    // Shutting is quicker than opening.
    it.shut = goal ? Math.min(1, before + pace * dt) : Math.max(0, before - 1.4 * dt)
    if (it.shut === 1) {
      w.noise('shut', it.x, it.y - 20, { volume: 0.8 })
      w.puff({ x: it.x, y: it.y - 22, wide: 16, spread: 24, count: 7, colors: ['#605878', '#a9a2c0'] })
    } else if (before === 1) w.noise('heave', it.x, it.y - 20, { volume: 0.6 })
  },
  // The upper lip comes out of the roof, the lower one out of the floor. A little of both can always be seen.
  paint(it, b, w) {
    const u = it.shut
    const listens = w.time - it.heard < quiet
    const twitch = !w.reduced && listens && w.time - it.heard < 0.3 ? R(Math.sin(w.time * 60)) : 0
    const { ctx } = b
    const { top, bottom } = zone(it)
    ctx.save()
    ctx.beginPath()
    ctx.rect(it.x - 30, top, 60, bottom - top)
    ctx.clip()
    above(ctx, it.x, R(top + 6 + (upper - 7) * u) + twitch)
    below(ctx, it.x, R(bottom + (lower - 3) * (1 - u)) - twitch)
    ctx.restore()
    brow(ctx, it.x, top + 2)
    // Its eyes: shut tight when something is loud. Else it looks where she is, and away when she looks back.
    for (const side of [-1, 1]) {
      const [x, y] = [it.x + side * 14, top - 21]
      if (listens) {
        for (let n = -5; n <= 5; n++) b.d(ink, x + n, y + 1 - R((n * side) / 4), 1, 2)
        for (let n = 0; n < 3; n++)
          b.d(w.time-it.heard < n+1 ? '#f2c2ac' : '#605878', x - side * 8, y + (n-1) * 3, 2, 1)
        continue
      }
      const h = w.hero
      const seen = Math.sign(h.x - it.x)
      const look = Math.abs(h.x - it.x) < 200 ? (h.dir === -seen ? -seen : seen) * 2 : 0
      for (const [v, half] of [
        [-2, 3],
        [-1, 5],
        [0, 6],
        [1, 6],
        [2, 5],
        [3, 3],
      ]) {
        b.d('#0a0e20', x - half, y + v, 2 * half + 1)
        if (v > -2 && v < 3) b.d('#a9a2c0', x - half + 1, y + v, 2 * half - 1)
      }
      b.d(ink, x - 1 + look, y - 1, 3, 4)
      b.d('#efe4e0', x - 1 + look, y - 1, 1, 1)
      // The lid hangs low, as with everybody who would rather not be looked at.
      b.d('#3a3656', x - 5, y - 2, 11, 2)
    }
  },
}

// Forehead, nose and cheeks stand out of the rock over the way.
const brow = sprite(62, 40, ({ d }) => {
  const hill = (x, y, cx, cy, rx, ry, high) => {
    const far = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
    return far < 1 ? high * Math.sqrt(1 - far) : 0
  }
  const height = (x, y) =>
    hill(x, y, 30.5, 22, 32, 24, 16) +
    hill(x, y, 16, 11, 13, 5, 6) +
    hill(x, y, 45, 11, 13, 5, 6) +
    hill(x, y, 30.5, 22, 6, 14, 9) +
    hill(x, y, 30.5, 33, 10, 6, 9)
  for (let y = 0; y < 40; y++)
    for (let x = 0; x < 62; x++) {
      const rim = ((x - 30.5) / 30) ** 2 + ((y - 21) / 20) ** 2 + 0.2 * drift(x * 0.13, y * 0.13, 6)
      if (rim > 1) continue
      const light = height(x + 1.5, y + 1.8) - height(x, y)
      const k = Math.max(0, Math.min(5, R(2 - light * 0.9 - (rim > 0.75 ? (rim - 0.75) * 7 : 0))))
      if (rim > 0.9 && (x + y) % 2) continue
      d(tones[k], x, y, 1, 1)
    }
  for (const x of [25, 34]) d(ink, x, 35, 3, 2)
})

/** Its square is the left one of the two it closes, on the floor. */
export const shyDoor = (options) => ({ kind, w: 32, h: 48, dx: 8, ...options })
