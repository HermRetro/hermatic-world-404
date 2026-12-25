import { speck } from '../paint/raster.js'
import { once, poses, stamp, toward } from './marks.js'
import { seldom, wings } from './actors/usual.js'
import { alongOf, seen, sound } from './stage.js'

// Between her and whoever is watching. Everything here is nearly black, stays
// at the edges or is soon gone, and never hides her for long.
const R = Math.round
const S = Math.sin
const C = Math.cos
const dark = '#0a0e20'
const edge = '#242c50'
const rim = '#46527e'

/**
 * A big dark animal walks past between her and us. Only its back, its head and its horns reach into the
 * picture, and one eye that turns towards us as it goes. `way` is 1 or -1, `pace` its speed, `high` how
 * far up its back comes.
 */
export function beast({ way = -1, pace = 105, high = 150, ...rest } = {}) {
  const long = 330
  const body = once(long, 190, ({ d, disk, rnd }) => {
    // Facing right: rump, a dip, the hump of its shoulders, a low broad head.
    const back = (x) => {
      const u = x / long
      return (
        78 -
        34 * Math.exp(-(((u - 0.2) / 0.16) ** 2)) -
        52 * Math.exp(-(((u - 0.55) / 0.17) ** 2)) -
        14 * u
      )
    }
    for (let x = 0; x < 268; x++) {
      const round = Math.max(0, 16 - x) ** 2 * 0.35 + Math.max(0, x - 236) ** 2 * 0.075
      const y = back(x) + round + 2 * S(x * 0.23) + S(x * 0.61)
      // Its breast curves back under it and hangs in shags.
      const under = x < 226 ? 190 : 190 - (x - 226) * 1.5 + 7 * S(x * 0.9)
      d(dark, x, y, 1, under - y)
      if (rnd() < 0.7) d(rim, x, y)
      if (rnd() < 0.5) d(edge, x, y + 2, 1, 2 + rnd() * 9)
      // Tufts lie along its back, combed towards the tail.
      if (rnd() < 0.24) for (let k = 0; k < 6; k++) d(dark, x - k, y - 4 + k * 0.7, 2, 5)
    }
    disk(dark, 262, 88, 37, 30)
    disk(dark, 292, 104, 25, 18)
    disk(dark, 304, 110, 15, 12)
    for (let n = 0; n < 26; n++) d(dark, 232 + rnd() * 58, 108 + rnd() * 10, 3, 14 + rnd() * 20)
    for (let n = 0; n < 34; n++) {
      const u = rnd()
      d(n % 3 ? edge : rim, 236 + u * 62, 61 + u * u * 32 + rnd() * 12, 1, 3 + rnd() * 5)
    }
    // One horn whole, one broken off short.
    for (let k = 0; k < 40; k++) {
      const a = k / 40
      const w = 7 * (1 - a) + 1
      d(dark, 262 + 30 * S(a * 1.7), 66 - 34 * a + 8 * a * a, w, w)
      if (k > 3) d(rim, 262 + 30 * S(a * 1.7), 66 - 34 * a + 8 * a * a)
    }
    for (let k = 0; k < 13; k++) d(dark, 244 + k * 0.7, 66 - k, 8 - k * 0.2, 4)
    d(edge, 252, 53, 7)
    for (let k = 0; k < 17; k++) d(dark, 240 - k, 74 + k * 0.7, 7, 6 - k * 0.2)
    d(edge, 226, 85, 12)
  })
  return {
    act: {
      name: 'beast',
      large: true,
      passes: true,
      fade: 0.8,
      lasts: 6,
      begin(it, w) {
        // With reduced motion it stands behind her, so that it does not hide her.
        it.x = alongOf(it, w) * it.layer.rate - way * (long / 2 + (w.reduced ? 50 : wings))
        it.walked = 0
      },
      hold() {},
      step(it, w, dt) {
        const before = Math.floor(it.walked / 58)
        it.x += way * pace * dt
        it.walked += pace * dt
        if (Math.floor(it.walked / 58) !== before) sound(it, w, 'footfall', { volume: 0.8 })
        const place = seen(it, w).x * way
        if (place > wings + long / 2 || place < -3 * wings) it.over = true
      },
      paint(it, { ctx, d }, s) {
        const x = R(it.x)
        const step = it.walked / 58
        const y = R(s.bottom - high - 26 + 3 * S(step * 2 * Math.PI) + 34 * (1 - Math.min(1, it.shown)))
        ctx.save()
        ctx.translate(x, y)
        if (way < 0) ctx.scale(-1, 1)
        // The shoulders and the rump do not rise together.
        const roll = R(2 * S(step * 2 * Math.PI + 2))
        ctx.drawImage(body(), 0, 0, 120, 190, -long / 2, roll, 120, 190)
        ctx.drawImage(body(), 120, 0, long - 120, 190, -long / 2 + 120, 0, long - 120, 190)
        ctx.restore()
        // Half asleep, until it has nearly passed.
        const place = seen(it, s.w).x * way
        const open = place > -60 && place < 170 ? 4 : 1
        const ex = x + way * (274 - long / 2)
        d('#4a3a44', ex - 4, y + 86, 9, 7)
        d('#d9985a', ex - 3, y + 91 - open, 7, open)
        if (open === 1) return
        d('#ffe4a0', ex - 3, y + 87, 7)
        d(dark, ex - 1 + (place > 60 ? -way : 0), y + 87, 2, 4)
      },
    },
    comes: seldom,
    ...rest,
  }
}

/**
 * Somebody walks past close by, so tall that only boots and the hem of a coat are in the picture.
 * `many` is how many follow each other; the last one stops for a moment.
 */
export function legs({ way = 1, many = 2, pace = 150, ...rest } = {}) {
  // Boot and shin in one, the knee is out of the picture.
  const leg = once(70, 330, ({ d, rnd }) => {
    for (let y = 0; y < 330; y++) {
      const r = y < 236 ? 15 - y * 0.014 : 13 + (y - 236) * 0.03
      d(dark, 26 - r, y, 2 * r)
      if (rnd() < 0.85) d(rim, 26 - r, y)
      if (y < 200 && rnd() < 0.1) d(edge, 26 - r + 4 + rnd() * 12, y, 1, 5 + rnd() * 10)
    }
    for (let y = 0; y < 26; y++) {
      const toe = 30 * Math.sqrt(Math.min(1, y / 15))
      d(dark, 11, 300 + y, 18 + toe)
    }
    d(dark, 9, 324, 54, 6)
    for (const y of [232, 238]) d(edge, 12, y, 27, 2)
    for (let y = 262; y < 304; y += 8) {
      d(edge, 27 + (y - 262) * 0.2, y, 7, 1)
      d(edge, 29 + (y - 262) * 0.2, y + 3, 5, 1)
    }
    d(edge, 38, 305, 13)
  })
  const hem = once(150, 120, ({ d, rnd }) => {
    for (let x = 0; x < 150; x++) {
      const low = 86 + 14 * S(x * 0.045 + 1) + 5 * S(x * 0.21) + (x % 23 < 2 ? -9 : 0)
      d(dark, x, 0, 1, low * Math.min(1, 0.55 + Math.min(x, 150 - x) * 0.03))
      if (x % 23 > 19) d(edge, x, 0, 1, low * 0.8)
      if (rnd() < 0.8) d(rim, x, low * Math.min(1, 0.55 + Math.min(x, 150 - x) * 0.03) - 3, 1, 2)
    }
  })
  const apart = 270
  return {
    act: {
      name: 'legs',
      large: true,
      passes: true,
      fade: 0.8,
      lasts: 5,
      begin(it, w) {
        it.x = alongOf(it, w) * it.layer.rate - way * (w.reduced ? 150 : wings + 60)
        it.walked = it.stood = 0
      },
      hold() {},
      step(it, w, dt) {
        const place = seen(it, w).x * way - (many - 1) * apart
        // The last one has seen something, about where she is not.
        const waits = place > -150 && place < 0 && it.stood < 1.8
        if (waits) it.stood += dt
        it.speed = toward(it.speed ?? 1, waits ? 0 : 1, dt * 1.8)
        const before = Math.floor(it.walked / 80)
        it.x += way * pace * it.speed * dt
        it.walked += pace * it.speed * dt
        if (Math.floor(it.walked / 80) !== before) sound(it, w, 'steps', { volume: 0.8 })
        if (place > wings + 100 || place < -5 * wings) it.over = true
      },
      paint(it, { ctx }, s) {
        const swing = it.walked / 80
        ctx.save()
        ctx.translate(R(it.x), 0)
        if (way < 0) ctx.scale(-1, 1)
        for (let n = 0; n < many; n++) {
          const u = -n * apart
          for (const phase of [0, 0.5]) {
            const p = (swing * 0.5 + phase + n * 0.3) % 1
            const planted = p < 0.6
            const dx = planted ? 48 - p * 160 : -48 + ((p - 0.6) / 0.4) * 96
            const up = planted ? 0 : 20 * S(((p - 0.6) / 0.4) * Math.PI)
            ctx.drawImage(leg(), R(u + dx) - 26, R(s.bottom - 318 - up))
          }
          ctx.drawImage(
            hem(),
            R(u - 78 + 5 * S(swing * Math.PI)),
            R(s.top - 26 + 3 * C(swing * 2 * Math.PI)),
          )
        }
        ctx.restore()
      },
    },
    comes: seldom,
    ...rest,
  }
}

// One leaf turning over in the air: broad, slanting away, on its edge, upright.
const turns = [
  [
    '...........KK',
    '......KKKrKK.',
    '....KKKKrKKK.',
    '..KKKKKrKKK..',
    '.KKKKKrKKKK..',
    '.KKKKrKKKK...',
    '.KKKrKKKK....',
    '.KKrKKK......',
    'KKKKK........',
    'K............',
  ],
  ['...........K', '......KKKKK.', '...KKKrrKK..', '.KKKrrKKK...', '.KKKKKK.....', 'K...........'],
  ['............KK', '.....KKKKKKK..', '.KKKKrrrK.....', 'KK............'],
  [
    '......K.',
    '.....KK.',
    '...KKKK.',
    '..KKrKKK',
    '.KKKrKKK',
    '.KKrKKKK',
    'KKKrKKK.',
    'KKKrKKK.',
    'KKrKKK..',
    '.KKKK...',
    '.KK.....',
    '.K......',
  ],
]
const leaf = poses(
  26,
  26,
  (b, n) =>
    stamp(b, turns[n], { K: dark, r: edge }, -(turns[n][0].length >> 1), -(turns[n].length >> 1)),
  13,
)

/**
 * A gust carries a handful of large dark leaves across the picture. `way` is 1 or -1, `many` how many.
 *
 * @param {{ way?: number, many?: number, [more: string]: any }} [options]
 */
export function leaves({ way = -1, many = 13, ...rest } = {}) {
  const lasts = 7
  return {
    act: {
      name: 'leaves',
      passes: true,
      lasts,
      begin(it, w) {
        it.x = alongOf(it, w) * it.layer.rate
        sound(it, w, 'gust', { volume: 0.5 })
      },
      hold() {},
      step(it) {
        if (it.age > lasts) it.over = true
      },
      paint(it, { ctx }, s) {
        const wide = s.right - s.left
        const age = s.w.reduced ? 2.4 : it.age
        for (let n = 0; n < many; n++) {
          const late = 2.6 * speck(n, 1, 21)
          const u = (age - late) / (2.6 + speck(n, 2, 21) * 1.6)
          if (u < 0 || u > 1) continue
          const a = u * (7 + 4 * speck(n, 3, 21)) + n
          const x = (way > 0 ? s.left : s.right) + way * (u * (wide + 60) - 30 + 16 * S(a))
          const y = s.top + (0.1 + 0.8 * speck(n, 4, 21)) * (s.bottom - s.top) + 40 * u + 20 * S(a * 0.8)
          leaf(ctx, x, y, Math.floor(a * 1.3) % 4, n % 2 === 0)
        }
      },
    },
    comes: { after: 5, chance: 0.5, rest: 60 },
    ...rest,
  }
}

/**
 * A branch close to our eyes. Its limb comes down out of the picture above and bends off at `x`, `y`.
 * `way` is the side it reaches to. It breathes a little in the air.
 *
 * @param {{ way?: number, long?: number, [more: string]: any }} [options]
 */
export function bough({ way = 1, long = 190, ...rest } = {}) {
  const own = once(long + 60, 150, (b) => {
    const { d, rnd, line } = b
    const at = (u) => [4 + u * long, 10 + 60 * u * u + 6 * S(u * 9)]
    for (let u = 0; u < 1; u += 1 / long) {
      const [x, y] = at(u)
      const r = 10 * (1 - u) ** 1.2 + 1.5
      d(dark, x, y - r, 1, 2 * r)
      if (rnd() < 0.6) d(rim, x, y - r)
    }
    for (let n = 0; n < 62; n++) {
      const u = 0.06 + (0.94 * n) / 62
      const [x, y] = at(u)
      const side = n % 5 ? 1 : -1
      const reach = 5 + rnd() * 24
      const ex = x + rnd() * 14
      const ey = y + side * reach
      line(dark, x, y, ex, ey)
      // Broad leaves with the light just catching their backs.
      const size = 9 + rnd() * 8
      for (let k = 0; k < size; k++) {
        const half = 4.5 * S(((k + 0.6) / size) ** 0.8 * Math.PI)
        d(dark, ex - 2 + k, ey - half + side * k * 0.6, 2, 2 * half + 1)
        if (n % 3 === 0 && k > 1 && k < size - 3) d(edge, ex - 2 + k, ey + side * k * 0.6)
      }
    }
  })
  return {
    act: {
      name: 'bough',
      paint(it, { ctx, d }, s) {
        const x = R(it.x)
        const y = R(it.y)
        // The limb it grows from comes down out of the top of the picture, but goes where the leaves are
        // out of sight: seen from the rooms above it would be a post through all of them.
        const seen = Math.max(0, Math.min(1, (5 * (s.bottom - y)) / (s.bottom - s.top)))
        if (!seen) return
        const image = own()
        ctx.save()
        ctx.globalAlpha *= seen
        if (s.top < y + 8) {
          d(dark, x - 9, s.top, 22, y + 14 - s.top)
          d(dark, x - 6, y + 14, 16, 5)
          d(rim, x - 9, s.top, 1, y + 10 - s.top)
        }
        ctx.translate(x, y)
        if (way < 0) ctx.scale(-1, 1)
        // It bends more the farther out it is.
        for (let u = 0; u < image.width; u += 46) {
          const w = Math.min(46, image.width - u)
          const sway = R((u / image.width) ** 1.5 * 3 * S(s.t * 0.8 + it.homeX))
          ctx.drawImage(image, u, 0, w, 150, u, sway, w, 150)
        }
        ctx.restore()
      },
    },
    ...rest,
  }
}

/**
 * A spider on her thread, right before our eyes. She comes down to look while everything is still and is
 * gone upwards at the first loud sound or quick step. `x`, `y` is where her thread is tied, `long` how
 * far down she comes.
 *
 * @param {{ long?: number, [more: string]: any }} [options]
 */
export function spider({ long = 150, ...rest } = {}) {
  const show = poses(
    44,
    40,
    ({ d, disk, line }, n) => {
      for (const side of [-1, 1])
        for (let i = 0; i < 4; i++) {
          const spread = [15, 18, 17, 12][i]
          const up = [-12, -6, 5, 13][i] + (n && i % 2 === n % 2 ? 2 : 0)
          const kx = side * spread * 0.62
          const ky = up * 0.5 - 6
          line(dark, 0, -2, kx, ky, 2)
          line(dark, kx, ky, side * spread, up, i === 1 ? 2 : 1)
          line(edge, kx, ky, side * (spread - 2), up - 1)
        }
      disk(dark, 0, -7, 7, 8)
      disk(dark, 0, 3, 5, 4)
      // A pale mark on her back, a little like a page.
      d(edge, -3, -11, 6, 7)
      d('#6b6f92', -2, -10, 4, 1)
      d('#6b6f92', -2, -8, 3, 1)
      d('#6b6f92', -2, -6, 4, 1)
      d('#d9985a', -3, 4, 2, 1)
      d('#d9985a', 1, 4, 2, 1)
    },
    20,
  )
  return {
    act: {
      name: 'spider',
      start(it) {
        it.down = 0.2
        it.fled = 0
      },
      hear(it) {
        it.fled = 3
      },
      hold(it) {
        it.down = 0.6
      },
      step(it, w, dt) {
        it.fled = Math.max(0, it.fled - dt)
        if (Math.abs(w.hero.vx) > 150) it.fled = Math.max(it.fled, 0.6)
        const goal = it.fled ? 0.12 : w.quiet >= 1 ? 1 : 0.55
        it.climbs = Math.abs(goal - it.down) > 0.01
        it.down = toward(it.down, goal, dt * (it.fled ? 0.9 : 0.14))
      },
      paint(it, { ctx, d }, s) {
        const y = it.homeY + it.down * long
        const sway = 3 * it.down * S(s.t * 0.9)
        for (let v = Math.max(it.homeY, s.top); v < y; v += 6)
          d(
            '#3b4266',
            it.x + (sway * (v - it.homeY)) / Math.max(1, y - it.homeY),
            v,
            1,
            Math.min(6, y - v),
          )
        show(ctx, it.x + sway, y, it.climbs ? 1 + (Math.floor(it.down * 60) % 2) : 0)
      },
    },
    ...rest,
  }
}

const bead = poses(
  12,
  22,
  ({ d }, n) => {
    const r = 2 + n
    for (let v = -r; v <= r; v++) {
      const w = Math.sqrt(Math.max(0, r * r - v * v)) * (v < 0 ? 0.8 : 1)
      d('#c4dcec2e', -w, v, 2 * w + 1)
      if (v > 0) d('#c4dcec30', w * 0.2, v, w * 0.8)
    }
    d('#eaf6ffb0', -r + 1 + (n > 1 ? 1 : 0), -r + 2, n > 1 ? 2 : 1, n > 1 ? 2 : 1)
  },
  11,
)

/**
 * Drops on the glass between her and us. Some hold still, some gather and run down. Give it `rooms` that
 * are wet, or `comes: { weather: 'rain' }`. `many` is how many.
 */
export function drops({ many = 24, ...rest } = {}) {
  return {
    act: {
      name: 'drops',
      passes: true,
      fade: 2,
      lasts: 40,
      hold() {},
      step(it) {
        if (it.age > 40) it.over = true
      },
      paint(it, { ctx, d }, s) {
        // They belong to the glass, not to any place, so they stay when she walks.
        const wide = s.right - s.left
        const high = s.bottom - s.top
        for (let n = 0; n < many; n++) {
          const x = s.left + speck(n, 1, 33) * wide
          const y = s.top + speck(n, 2, 33) * high
          if (n % 4) {
            bead(ctx, x, y, n % 3)
            continue
          }
          // It hangs, fills, and lets go in two or three short runs.
          const time = 9 + 6 * speck(n, 3, 33)
          const u = ((s.t + n * 2.3) % time) / time
          const run = u < 0.5 ? 0 : (u - 0.5) * 2
          const fall = (run + 0.09 * S(run * 19)) * high * 0.8
          const start = y - high * 0.4
          for (let v = 14; v < Math.min(fall, 60); v += 3)
            d('#c4dcec1c', x + S((fall - v) * 0.05) * 2, start + fall - v, 1, 3)
          bead(ctx, x + S(fall * 0.05) * 2, start + fall, u < 0.25 ? 1 : 2)
        }
      },
    },
    ...rest,
  }
}
