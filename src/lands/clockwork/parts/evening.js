import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { figures, unpainted } from '../look/figures.js'
import { byTip, holds, paints, row } from '../look/makers.js'

// What the thirteenth stroke brings back for an hour: lights along the way to the shop, the shop as it was, and the
// hand that still had one figure to do.
const R = Math.round
const ink = '#17101c'

const cup = still(12, 14, ({ d }) => {
  d(ink, 1, 9, 10, 5)
  d('#85494a', 2, 10, 8, 3)
  d('#d98a52', 2, 10, 8, 1)
  d(ink, 2, 1, 8, 9)
  d('#3d5a6a', 3, 2, 6, 8)
  d('#8fb7b4', 3, 2, 1, 7)
})

const lights = {
  layer: -1,
  light: (it, w) => (lit(it, w) ? { x: it.x, y: it.y - 8, radius: 60 } : null),
  paint(it, b, w) {
    cup(b.ctx, it.x, it.y)
    if (!lit(it, w)) return
    const [x, y] = [R(it.x), R(it.y)]
    // One after another, so that the row runs where it leads.
    const near = w.reduced ? 1 : (w.time * 5 - it.nth) % 8 < 1.5 ? 1 : 0.65
    b.d('#ffcc87', x - 2, y - 11, 5, 7)
    b.d('#fff8e0', x - 1, y - 10 + (near < 1 ? 1 : 0), 3, 5)
    emit(b.ctx, x, y - 8, 54 + 14 * near, 0xffb35c, near)
  },
}
const lit = (it, w) => {
  const { evening } = it.land.state
  // They go on from the bell to the shop.
  return w.on(it.land, 'evening') && w.time > (evening ?? 0) - 74.4 + it.nth * 0.12
}
/** One of the little lights on the way; `nth` is its place in the row. */
export const wayLight = (nth) => ({ kind: lights, w: 12, h: 14, free: true, nth })

// The parts of the scene, in seconds from the moment she comes in.
const parts = { comes: 2, white: 6, dips: 7.4, black: 11.4, sees: 14, ears: 16, turns: 18.5, goes: 21 }
const ends = parts.goes
const ease = (v) => v * v * (3 - 2 * v)
const within = (t, from, to) => Math.min(1, Math.max(0, (t - from) / (to - from)))

/** Where the tip of the hand is from the figure's foot. */
function hand(t) {
  const [x, y] =
    t < parts.white
      ? [stroke(t), -44 + 36 * within(t, parts.comes, parts.white)]
      : t < parts.dips
        ? [10, -8 - 60 * Math.sin(Math.PI * within(t, parts.white, parts.dips)) - 26 * within(t, parts.white, parts.dips)]
        : t < parts.black
          ? [stroke(t), -34 + 26 * within(t, parts.dips, parts.black)]
          : t < parts.sees
            ? [10 + 26 * ease(within(t, parts.black, parts.black + 0.8)), -8 - 42 * ease(within(t, parts.black, parts.black + 0.8))]
            : t < parts.ears
              ? [t < parts.sees + 1 ? -7 : 9, -28 + 2 * Math.sin(t * 9)]
              : [0, -36 - 14 * Math.sin(Math.PI * within(t, parts.ears + 0.6, parts.turns - 0.5))] // prettier-ignore
  // It comes out of the dark over the shelves, and goes there.
  const away = 1 - ease(within(t, 0, parts.comes)) + ease(within(t, parts.turns, ends))
  return [x + 60 * away, y - 210 * away]
}
const stroke = (t) => 7 * Math.sin(t * 7)

// The boards on the wall: `[y, first column, columns, seed, first free place]`. One of them stays full.
const board = 159
const shelves = [
  [79, 171, 21, 5],
  [119, 166, 30, 2],
  [board, 166, 30, 3, 15],
  [199, 166, 19, 4],
].map(([y, col, cols, seed, gap]) => ({ y, x: 6320 + 16 * (col + cols / 2), art: row(cols, seed, gap) }))
// Before them hang the shelves on which she walks: `[first column, last column, row]`.
const before = [
  [170, 189, 24],
  [170, 181, 27],
  [173, 184, 30],
]
const allBut = (ctx) => {
  ctx.beginPath()
  ctx.rect(6320 + 16 * 160, -100, 16 * 40, 400)
  for (const [c0, c1, r] of before) ctx.rect(6320 + 16 * c0, -316 + 16 * r - 1, 16 * (c1 - c0 + 1), 12)
  ctx.clip('evenodd')
}

const foot = still(24, 4, ({ d }) => {
  d(ink, 1, 0, 21, 4)
  d('#a8744a', 2, 1, 19, 3)
  d('#d9a273', 2, 1, 14, 1)
})

const maker = {
  always: true,
  layer: -2,
  start(it) {
    it.play = 0
    it.seen = false
    it.warm = 0
  },
  step(it, w, dt) {
    const evening = w.on(it.land, 'evening')
    it.warm = Math.max(0, Math.min(1, it.warm + (evening || it.play ? dt : -dt) / 2))
    if (!evening && !it.play) {
      it.seen = false
      return
    }
    const h = w.hero
    const near = Math.abs(h.x - it.x) < 330 && Math.abs(h.y - it.y) < 200
    if (!it.play) {
      if (!near || it.seen) return
      it.play = 0.01
    }
    const last = it.play
    it.play += dt
    const over = (t) => last < t && it.play >= t
    if (over(0.1)) w.noise('creak', it.x, it.y - 90, { pitch: 0.7, volume: 0.6 })
    // The brush goes to and fro.
    if (it.play > parts.comes && it.play < parts.black && Math.floor(last * 2.2) !== Math.floor(it.play * 2.2))
      w.noise('cloth', it.x, it.y - 20, { volume: 0.4 }) // prettier-ignore
    if (over(parts.dips - 0.6)) w.noise('plop', it.x + 10, it.y - 60, { volume: 0.5 })
    if (over(parts.sees) || over(parts.sees + 1)) w.noise('tick', it.x, it.y - 28)
    if (over(parts.turns - 0.4)) {
      w.noise('clack', it.x, it.y)
      w.puff({ x: it.x, y: it.y - 20, spread: 50, count: 10, colors: ['#fff3bb', '#ffcc87', '#ffffff'] })
    }
    if (it.play < ends) return
    it.play = 0
    it.seen = true
  },
  light: (it, w) =>
    w.on(it.land, 'thirteen') ? { x: it.x, y: it.y - 40, radius: 110 + 120 * it.warm } : null,
  paint(it, b, w) {
    const { ctx } = b
    const was = w.on(it.land, 'thirteen')
    const [x, y] = [R(it.x), R(it.y)]
    // In four steps from now to then.
    const warm = Math.ceil(it.warm * 4) / 4
    ctx.save()
    allBut(ctx)
    for (const one of shelves) {
      ctx.globalAlpha = one.y === board && was ? 1 : warm
      if (ctx.globalAlpha) one.art(ctx, one.x, one.y)
    }
    ctx.restore()
    if (warm)
      for (const [u, v] of [
        [-230, -60],
        [-90, 10],
        [60, -70],
        [150, 40],
      ])
        // prettier-ignore
        emit(ctx, x + u, y + v, 190, 0xffc27a, 0.9 * warm)
    if (was) emit(ctx, x, y - 34, 90, 0xffd28a, 0.9)
    if (!was) return
    const t = it.play
    // At four she has work to do.
    const out = !t && w.on(it.land, 'four') && Math.floor(w.hour()) % 12 === 4
    if (!t || t >= parts.turns - 0.5) {
      if (out) foot(ctx, x, y)
      else figures[4](ctx, x, y)
    } else {
      const lift = t > parts.ears ? hand(t)[1] + 36 : 0
      const [under, over, part] =
        t < parts.white
          ? [unpainted[0], unpainted[1], within(t, parts.comes, parts.white)]
          : [unpainted[1], unpainted[2], within(t, parts.dips, parts.black)]
      const whole = t > parts.sees + 1.4 ? figures[4] : null
      ;(whole ?? under)(ctx, x, y + R(lift))
      if (!whole && part) {
        ctx.save()
        ctx.beginPath()
        ctx.rect(x - 24, y - 60, 48, R(16 + 44 * part))
        ctx.clip()
        over(ctx, x, y)
        ctx.restore()
      }
    }
    if (!t) return
    const [u, v] = hand(t).map(R)
    // It reaches in from above: under the roof of the shop, and through the hole that goes up to the attic.
    ctx.save()
    ctx.beginPath()
    ctx.rect(6320 + 16 * 167, -316 + 16 * 22, 16 * 28, 240)
    ctx.rect(6320 + 16 * 187, -316 + 16 * 19 - 7, 16 * 8, 60)
    ctx.clip()
    ;(t > parts.ears ? holds : paints)(ctx, ...byTip(x + u, y + v))
    ctx.restore()
  },
}
/** The figure on its shelf, once there has been an hour for it. */
export const workshop = (options) => ({ kind: maker, w: 24, h: 40, free: true, ...options })

// A rocking chair at the stove. Somebody has just got up from it.
const wood = ['#7c443f', '#a8624a', '#e0a35a']
const rocker = {
  layer: -2,
  start(it) {
    it.sway = 0
  },
  step(it, w) {
    const near = Math.abs(w.hero.x - it.x) < 200
    if (w.on(it.land, 'evening') && !near) it.sway = w.time
  },
  paint(it, b, w) {
    const was = w.on(it.land, 'thirteen')
    const [x, y] = [R(it.x), R(it.y)]
    const left = Math.max(was ? 0.25 : 0, 1 - (w.time - it.sway) / 20) * (it.sway || was ? 1 : 0)
    const lean = w.reduced ? 0 : Math.sin(w.time * Math.PI) * 3 * left
    // It leans as one piece: what is higher goes further.
    const at = (v) => x + R((-v * lean) / 24)
    const bar = (u, v, wide, high, n = 0) => {
      for (let k = 0; k < high; k += 4) {
        const part = Math.min(4, high - k)
        b.d(ink, at(v + k) + u - 1, y + v + k - (k ? 0 : 1), wide + 2, part + (k ? 1 : 2))
      }
      for (let k = 0; k < high; k++) b.d(wood[n], at(v + k) + u, y + v + k, wide, 1)
    }
    bar(-15, -4, 4, 2)
    bar(12, -4, 4, 2)
    bar(-12, -2, 25, 2, 1)
    bar(-8, -11, 3, 9)
    bar(6, -21, 3, 19)
    bar(-10, -33, 3, 22, 1)
    bar(-9, -13, 19, 3, 2)
    bar(-8, -23, 17, 2, 1)
    // A shawl over its back, red as nothing else here.
    const u = at(-28) - 13
    b.d(ink, u - 1, y - 35, 9, 17)
    b.d('#9f514b', u, y - 34, 7, 15)
    for (let n = 2; n < 15; n += 4) b.d('#ffcc87', u, y - 34 + n, 7, 1)
    if (was) emit(b.ctx, x, y - 16, 46, 0xff9a4c, 0.6)
  },
}
export const rockingChair = (options) => ({ kind: rocker, w: 28, h: 34, free: true, ...options })
