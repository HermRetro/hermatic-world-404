import { still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'
import { at } from '../../kit/place.js'
import { gear } from '../look/gear.js'
import { quiet } from '../look/quiet.js'

// What hangs in the air of the Long Quiet, because nothing falls there any more: dust, drops, whatever was just
// going to land. What she walks through gives way a little and stays there, so behind her lies the way she came.
const R = Math.round
const ink = '#17101c'
const pewter = { body: '#6f7a98', shade: '#4a536f', rim: '#e4f1ea' }

const small = (r, pose) => {
  const show = gear({ r, teeth: r / 2, tones: pewter, arms: 3 })
  return { half: r, draw: (ctx, x, y) => show(ctx, x, y, pose) }
}
const drawn = (w, h, paint) => {
  const show = still(w, h, paint)
  return { half: Math.max(w, h) / 2, draw: (ctx, x, y) => show(ctx, x, y + h / 2) }
}

/** A splinter of milky glass: three corners, counted from its middle. */
const shard = (...corners) =>
  drawn(28, 28, ({ d }) => {
    const inside = (x, y) =>
      corners.every(([a, b], n) => {
        const [c, e] = corners[(n + 1) % 3]
        return (c - a) * (y - b) - (e - b) * (x - a) >= 0
      })
    for (let y = -14; y < 14; y++)
      for (let x = -14; x < 14; x++) {
        if (!inside(x, y)) continue
        const edge = !inside(x - 1, y) || !inside(x, y - 1)
        const [u, v] = [x + 14, y + 14]
        d(edge ? '#ffffff' : (x + y) % 9 < 2 ? '#dfe6ee' : '#9db0c8', u, v)
      }
  })

const sorts = {
  drop: drawn(5, 9, ({ d }) => {
    d('#68b3bf', 2, 0, 1, 3)
    d('#68b3bf', 1, 3, 3, 5)
    d('#e4f1ea', 1, 4, 1, 3)
    d('#2f7f97', 3, 5, 1, 3)
  }),
  feather: drawn(22, 12, ({ d }) => {
    for (let n = 0; n < 19; n++) {
      const y = 9 - n * 0.35 + (n * n) / 90
      const wide = n < 4 ? 0 : 3.2 * Math.sin(((n - 3) / 17) * Math.PI)
      d('#c3c8d8', n + 1, y - wide, 1, wide * 2 + 1)
      d('#8088a6', n + 1, y + wide * 0.4, 1, wide * 0.7)
      d('#ffffff', n + 1, y, 1, 1)
    }
  }),
  spoon: drawn(9, 24, ({ d }) => {
    d(ink, 3, 6, 4, 17)
    d('#a9a2c0', 4, 7, 2, 15)
    d('#e4f1ea', 4, 7, 1, 15)
    d(ink, 1, 0, 7, 9)
    d('#a9a2c0', 2, 1, 5, 7)
    d('#605878', 3, 2, 3, 4)
    d('#ffffff', 2, 1, 1, 4)
  }),
  // The tea has left the cup and gone no further.
  cup: drawn(38, 34, ({ d }) => {
    for (let n = 0; n < 24; n++) {
      const [x, y] = [17 - n * 0.55, 10 + n * n * 0.036]
      d('#8a4d45', x - 2, y, 5 - n * 0.12, 2)
      d('#d98a52', x - 2, y, 1, 1)
    }
    for (const [x, y] of [
      [4, 32],
      [9, 31],
      [1, 28],
    ])
      d('#a8624a', x, y, 2, 2)
    for (let n = 0; n < 11; n++) {
      d(ink, 15 + n, 3 + n * 0.5, 3, 13 - n * 0.7)
    }
    for (let n = 0; n < 11; n++) {
      d(n < 2 ? '#ffffff' : n < 7 ? '#dfe6ee' : '#a9b4c8', 16 + n, 4 + n * 0.5, 1, 11 - n * 0.7)
    }
    d('#9f514b', 21, 7, 2, 8)
    d(ink, 26, 11, 7, 2)
    d(ink, 31, 12, 2, 6)
    d(ink, 26, 17, 6, 2)
    d('#dfe6ee', 27, 12, 4, 1)
  }),
  // A tin soldier, head first, and quite calm about it.
  soldier: drawn(20, 34, ({ d }) => {
    d(ink, 4, 0, 5, 12)
    d(ink, 11, 1, 5, 11)
    d('#35507c', 5, 1, 3, 11)
    d('#35507c', 12, 2, 3, 10)
    d(ink, 3, 11, 14, 12)
    d('#9f514b', 4, 12, 12, 10)
    d('#c57351', 4, 12, 3, 10)
    d('#fff3bb', 9, 13, 2, 8)
    d(ink, 0, 18, 4, 11)
    d('#9f514b', 1, 19, 2, 9)
    d(ink, 16, 16, 4, 12)
    d('#9f514b', 17, 17, 2, 9)
    d(ink, 6, 22, 9, 6)
    d('#e8c9a8', 7, 22, 7, 5)
    d(ink, 8, 24, 1, 1)
    d(ink, 12, 24, 1, 1)
    d(ink, 5, 27, 11, 7)
    d('#2f6d63', 6, 27, 9, 6)
    d('#ffcc87', 6, 27, 9, 1)
  }),
  letter: drawn(18, 14, ({ d }) => {
    for (let n = 0; n < 15; n++) {
      d(ink, 1 + n, 2 + n * 0.3 - 1, 2, 9)
      d('#fff3e0', 1 + n, 2 + n * 0.3, 1, 7)
    }
    for (let n = 0; n < 7; n++) d('#a9a2c0', 2 + n, 3 + n * 0.8, 1, 1)
    for (let n = 0; n < 7; n++) d('#a9a2c0', 14 - n, 6 + n * 0.3, 1, 1)
    d('#9f514b', 8, 7, 3, 3)
  }),
  moth: drawn(16, 12, ({ d }) => {
    d('#c3c8d8', 1, 1, 6, 6)
    d('#c3c8d8', 9, 1, 6, 6)
    d('#858ca8', 2, 7, 5, 3)
    d('#858ca8', 9, 7, 5, 3)
    d('#ffcc87', 3, 3, 2, 2)
    d('#ffcc87', 11, 3, 2, 2)
    d('#ffffff', 1, 1, 6, 1)
    d('#ffffff', 9, 1, 6, 1)
    d(ink, 7, 2, 2, 8)
  }),
  wheel: small(16, 3),
  cog: small(12, 1),
  bit: small(8, 2),
  long: shard([-12, 9], [2, -12], [8, 4]),
  wide: shard([-10, -6], [11, -3], [-2, 8]),
  chip: shard([-5, 4], [0, -6], [5, 3]),
}

const kind = {
  layer: 2,
  start(it, w) {
    const { left, top } = it.land
    const open = (x, y) => !w.plane.filled(x, y - 3, y + 3)
    it.hung = it.items.map(([what, col, row]) => ({
      ...sorts[what],
      x: left + col * 16,
      y: top + row * 16,
      left: 3,
    }))
    // Dust: a grain for every place where the noise says so, more of them the quieter it is.
    it.grains = []
    const [x0, x1] = [it.homeX - it.w / 2, it.homeX + it.w / 2]
    for (let y = it.homeY - it.h; y < it.homeY; y += 9)
      for (let x = x0; x < x1; x += 9) {
        if (speck(x, y, 61) > 0.05 + 0.4 * quiet(x, y)) continue
        const [u, v] = [x + 8 * speck(x, y, 62), y + 8 * speck(x, y, 63)]
        const size = speck(x, y, 64) > 0.88 ? 2 : 1
        if (open(u, v)) it.grains.push({ x: u, y: v, size, tone: speck(x, y, 65) })
      }
  },
  step(it, w) {
    const h = w.hero
    if (Math.abs(h.x - it.x) > it.w / 2 + 20 || Math.abs(h.y - it.y) > it.h + 20) return
    const middle = h.y - 17
    for (const one of it.grains) {
      const [u, v] = [(one.x - h.x) / 15, (one.y - middle) / 23]
      const far = Math.hypot(u, v)
      if (far >= 1) continue
      const more = Math.min(1 / Math.max(far, 0.2), 1.6)
      one.x = h.x + u * more * 15
      one.y = middle + v * more * 23
    }
    for (const one of it.hung) {
      if (!one.left || Math.abs(one.x - h.x) > one.half + 7 || Math.abs(one.y - middle) > one.half + 16)
        continue
      one.x += Math.sign(one.x - h.x) || 1
      one.left--
      w.noise('tick', one.x, one.y, { soft: true, range: 120 })
    }
  },
  paint(it, b) {
    for (const { x, y, size, tone } of it.grains)
      b.d(tone < 0.2 ? '#fff3e0' : tone < 0.6 ? '#a9b4c8' : '#6f7a98', x, y, size, size)
    for (const one of it.hung) one.draw(b.ctx, R(one.x), R(one.y))
  },
}

/**
 * The air between two columns, `rows` the first and the last open one. `items` are `[what, column, row]` with
 * parts of squares.
 */
export const held = (id, [from, to], [high, low], items) =>
  at((from + to) >> 1, low, {
    kind,
    id,
    w: (to - from + 1) * 16,
    h: (low - high + 1) * 16,
    dx: (to - from) % 2 ? 8 : 0,
    free: true,
    items,
  })

/** Drops one under the other, as they left the roof, farther and farther apart. */
export const leak = (col, row, many) =>
  Array.from({ length: many }, (_, n) => ['drop', col, row + 0.5 + 0.35 * n + 0.09 * n * n])
