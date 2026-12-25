import { poses } from '../../kit/behind/marks.js'
import { alongOf, sound } from '../../kit/behind/stage.js'

// What comes down so close to us that it is only a shape.
const R = Math.round
const S = Math.sin
const [dark, edge, rim] = ['#0a0e20', '#242c50', '#46527e']

/** A comma as large as a sail, sinking like a leaf: to one side, a rest, to the other side. */
const comma = poses(
  120,
  120,
  (b, n) => {
    const a = (n / 16) * 0.9 - 0.45
    const [c, s] = [Math.cos(a), S(a)]
    const place = (u, v) => [u * c - v * s, -60 + u * s + v * c]
    const dot = (tone, u, v, r) => b.disk(tone, ...place(u, v), r)
    // Its tail gets thinner the farther it curls.
    for (const [tone, grow, off] of /** @type {[string, number, number][]} */ ([
      [rim, 1, -1],
      [dark, 0, 0],
    ])) {
      dot(tone, off, -14 + off, 25 + grow)
      for (let k = 0; k < 40; k++) {
        const u = k / 40
        dot(tone, 13 + 12 * S(u * 2.2) - 34 * u * u + off, -6 + 58 * u + off, 13 * (1 - u) + 1.5 + grow)
      }
    }
    dot(edge, -9, -23, 5)
    dot(dark, -7, -21, 5)
  },
  119,
)

export const ink = (more) => ({
  act: {
    name: 'ink',
    passes: true,
    large: true,
    fade: 0.5,
    begin(it, w) {
      it.x = alongOf(it, w) * it.layer.rate - w.hero.dir * 90
      it.fell = 0
    },
    step(it, w, dt) {
      // It comes from the side she does not look to, and crosses before her once.
      it.fell += dt / 7.5
      if (it.fell > 1) it.over = true
    },
    paint(it, { ctx }, s) {
      const u = it.fell
      const swing = S(u * 4 * Math.PI)
      const y = s.top - 20 + u * (s.bottom - s.top + 170) + 16 * Math.abs(swing)
      comma(ctx, it.x + 74 * swing + 60 * u, y, R(8 + 7.4 * Math.cos(u * 4 * Math.PI)))
    },
  },
  // It hides what is behind it for a moment. Whoever wants things to stand still is spared that.
  comes: { when: (w) => !w.reduced, after: 20, chance: 0.6, rest: 180 },
  ...more,
})

const slipper = poses(34, 22, (b) => {
  b.d(dark, -15, -8, 30, 8)
  b.d(dark, -2, -14, 15, 8)
  b.d('#7a4055', -14, -7, 28, 5)
  b.d('#9f514b', -1, -13, 13, 7)
  b.d('#c9786a', -1, -13, 13, 1)
  b.d('#ffcc87', 4, -11, 4, 3)
  b.d(rim, -14, -2, 28, 1)
})

/** Somebody very large has turned over upstairs. First comes the dust, then one slipper. */
export const turned = (more) => ({
  act: {
    name: 'turned',
    passes: true,
    fade: 1,
    lasts: 12,
    begin(it, w) {
      it.fell = 0
      sound(it, w, 'great-breath', { volume: 0.9 })
    },
    hold(it) {
      it.fell = 5
    },
    step(it, w, dt) {
      it.fell += dt
      if (it.fell > 15) it.over = true
    },
    paint(it, b, s) {
      const t = it.fell
      for (let n = 0; n < 46; n++) {
        const late = (n % 9) * 0.4
        const y = s.top - 30 + (t - late) * (34 + (n % 7) * 9)
        if (y < s.top - 10 || y > s.bottom) continue
        const wide = 4 + (n % 5) * 2
        const x = it.x + ((n * 61) % 170) - 85 + 9 * S(t + n)
        b.d(n % 3 ? '#a08cae' : '#d8c5c8', x, y, wide, 1)
        b.d(n % 3 ? '#a08cae' : '#d8c5c8', x + 1, y - 1, wide - 2, 3)
      }
      if (t < 5) return
      const u = (t - 5) / 9
      const y = s.top - 20 + u * (s.bottom - s.top + 60)
      slipper(b.ctx, it.x + 20 + 22 * S(t * 1.4), y, 0, S(t * 1.4) > 0)
    },
  },
  ...more,
})
