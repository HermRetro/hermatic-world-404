import { emit } from '../../../lighting/lights.js'
import { ink } from '../../../art/brush.js'
import { sprite } from '../../kit/parts/rides/art.js'
import { at } from '../../kit/place.js'
import { speck } from '../../kit/paint/raster.js'
import { afterglow, listening } from './passing.js'
import { point, skin } from './heart.js'

const R = Math.round

// Thin stones that have grown up from the floor in a row, like the teeth of a comb. Each shines at its tip when
// a sound goes by, and one sees it run along the row. Whoever runs through plays them, the longest the lowest.
// They have no voice, so no stone answers them.
const heights = [22, 31, 26, 38, 29, 44, 34, 25, 36, 28]
const tooth = (high) =>
  sprite(12, high, ({ d }) => {
    for (let y = 0; y < high; y++) {
      const half = 0.6 + 4 * (y / high) ** 1.7
      const m = 6 + 0.6 * Math.sin(y * 0.4)
      d(ink, m - half - 1, y, 2 * half + 2)
      d('#605878', m - half, y, 2 * half)
      d('#3a3656', m + half * 0.2, y, half * 0.8)
      d('#a9a2c0', m - half, y, 1)
      if (y % 7 === 5) d('#8d86a8', m - half, y, 2 * half)
    }
  })
const drawings = heights.map(tooth)

const tallest = [...heights].sort((a, b) => b - a)
const comb = {
  ...listening,
  layer: -2,
  touch(it, w, h) {
    // Again only after she has been away from it.
    const fresh = w.time - (it.touched ?? -9) > 0.3
    it.touched = w.time
    if (!fresh || h.low || Math.abs(h.vx) < 40) return
    const note = Math.floor(tallest.indexOf(it.h) / 2)
    it.reached = w.time
    w.play(it, note, { name: 'tooth', sound: 'glass-note', range: 96, over: 12 })
  },
  paint(it, b, w) {
    drawings[it.n](b.ctx, it.x, it.y + 2)
    const glow = afterglow(it, w, 1.2)
    if (!glow) return
    b.d(glow > 0.5 ? '#ffffff' : '#d9b8f2', R(it.x) - 1, it.y - it.h + 1, 2, R(it.h * 0.5 * glow))
    emit(b.ctx, it.x, it.y - it.h, 34, 0xd9b8f2, glow)
  },
}

/** A row of them from one column to another, on whatever ground is there. */
export const teeth = (from, to, row) =>
  Array.from({ length: to - from + 1 }, (_, k) => {
    const n = (k * 3) % heights.length
    const dx = R((speck(from + k, row, 9) - 0.5) * 6)
    return at(from + k, row, { kind: comb, n, w: 8, h: heights[n], dx, id: `tooth-${from + k}` })
  })

// The ends of the heart's root, where they come out of the roof over the gallery. They beat with it.
const tips = sprite(130, 74, (b) => {
  for (const [x, w, long] of [
    [4, 18, 22],
    [18, 24, 44],
    [92, 22, 38],
    [108, 18, 20],
    [38, 30, 72],
    [66, 28, 56],
  ])
    point(b, x, 0, w, long, skin)
})
const root = {
  layer: -4,
  light: (it) => ({ x: it.x, y: it.y - it.h / 2, radius: 70 }),
  paint(it, b, w) {
    tips(b.ctx, it.x, it.y)
    const beat = w.reduced ? 0.5 : 0.5 + 0.5 * Math.sin((w.time * Math.PI * 2) / 5)
    const sung = w.on(null, 'mines/heart') ? 0.3 : 0
    emit(b.ctx, it.x - 10, it.y - it.h * 0.7, 84, sung ? 0xe8a2c8 : 0x8f62b8, 0.45 + 0.35 * beat + sung)
  },
}
/** Hangs with its upper end in the rock. */
export const rootTips = (options) => ({ kind: root, w: 130, h: 74, free: true, ...options })
