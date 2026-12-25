import { peach, cream } from '../../../../art/brush.js'
import { speck } from '../../paint/raster.js'

const R = Math.round

// How far below it the ground is, looked up now and then.
export function work(it, w) {
  if (it.from !== 'water' || w.ticks % 8 !== it.count % 8) return
  it.fall = 0
  if (it.move || it.mode === 'follow') return
  while (it.fall < 160 && !w.plane.filled(R(it.x) - 5, R(it.y) + it.fall, R(it.y) + it.fall + 1))
    it.fall++
}

export const works = {
  // It pours from its lower edge and makes a puddle, never a flood.
  water: {
    under(it, b, w, t, x, y) {
      if (it.move || it.mode === 'follow') return
      const foot = y + it.fall
      if (it.fall > 2) {
        b.d('#2f7f97', x - 7, y, 14, it.fall)
        b.d('#1f5a7d', x - 7, y, 2, it.fall)
        b.d('#1f5a7d', x + 1, y, 2, it.fall)
        for (const [n, u] of [-5, -3, -1, 4, 6].entries())
          for (let v = (R(t * 90) + n * 11) % 27; v < it.fall - 3; v += 27)
            b.d(n % 2 ? '#a5f3ee' : '#5fb7c6', x + u, y + v, 1, Math.min(9 + n * 2, it.fall - v))
        for (let n = 0; n < 7; n++)
          b.d(n % 3 ? '#a5f3ee' : cream, x - 9 + n * 3, foot - 3 - (R(t * 8 + n * 5) % 4), 2, 1)
      }
      const wide = 15 + R(1.5 * Math.sin(t * 1.4))
      b.d('#2f7f97', x - wide, foot - 1, 2 * wide, 2)
      b.d('#a5f3ee', x - wide + 3, foot - 1, 7, 1)
      b.d('#a5f3ee', x + 5 + R(2 * Math.sin(t)), foot - 1, 6, 1)
    },
  },
  // Around it, it is always midnight.
  night: {
    under(it, b, w, t, x, y) {
      const { ctx } = b
      for (const [r, alpha] of [
        [40, 0.22],
        [30, 0.3],
        [21, 0.4],
      ]) {
        ctx.globalAlpha = alpha
        b.disk('#0a0f2c', x, y - 8, r)
      }
      ctx.globalAlpha = 1
      for (let i = 0; i < 6; i++) {
        const u = R((speck(i, 1, 85) - 0.5) * 58)
        const v = R((speck(i, 2, 85) - 0.5) * 50)
        const bright = Math.sin(t * 0.9 + i * 2) > 0
        b.d(bright ? cream : '#93a7e0', x + u, y - 8 + v, 1, 1)
      }
    },
  },
  // Soot takes the light, and gives nothing back.
  soot: {
    under(it, b, w, t, x, y) {
      const { ctx } = b
      for (const [r, alpha] of [
        [30, 0.22],
        [20, 0.35],
      ]) {
        ctx.globalAlpha = alpha
        b.disk('#0a0f1c', x, y - 8, r)
      }
      ctx.globalAlpha = 1
    },
  },
  // Wherever it lies, there is a bank of fog as high as itself.
  fog: {
    under(it, b, w, t, x, y) {
      const { ctx } = b
      for (const [n, [u, v, r, h]] of [
        [-13, -7, 22, 8],
        [12, -5, 24, 7],
        [0, -12, 20, 10],
        [2, -4, 34, 5],
      ].entries()) {
        ctx.globalAlpha = 0.24
        b.disk(n % 2 ? '#93a4b0' : '#b4c2c6', x + u + R(3 * Math.sin(t * 0.5 + n * 2)), y + v, r, h)
      }
      ctx.globalAlpha = 1
    },
  },
  // Snow of the kind that falls when nobody sends anything. It still heaps.
  static: {
    under(it, b, w, t, x, y) {
      if (it.move || it.mode === 'follow' || it.depth) return
      b.d('#7b7c84', x - 13, y - 2, 26, 2)
      b.d('#d8d8d8', x - 11, y - 3, 22, 2)
      for (let i = 0; i < 6; i++) b.d('#55565e', x - 10 + R(speck(i, 1, 89) * 20), y - 2, 2, 1)
    },
    over(it, b, w, t, x, y) {
      if (it.move || it.mode === 'follow' || it.depth) return
      // It crackles, but no faster than an eye likes.
      const beat = Math.floor(t * 2.5)
      for (let i = 0; i < 7; i++)
        b.d(i % 2 ? '#f0f0ee' : '#1f2028', x - 7 + R(speck(i, beat, 90) * 13), y - 15 + i, 2, 1)
    },
  },
  // Its flakes never leave the square; what falls out of it stays below in a heap.
  snow: {
    under(it, b, w, t, x, y) {
      if (it.move || it.mode === 'follow' || it.depth) return
      b.d('#8ea6cf', x - 13, y - 2, 26, 2)
      b.d('#dbe8f6', x - 11, y - 3, 22, 2)
    },
    over(it, b, w, t, x, y) {
      if (it.move || it.mode === 'follow' || it.depth) return
      for (let i = 0; i < 4; i++) {
        const v = (speck(i, 3, 86) + t * 0.16) % 1
        b.d('#f5faff', x - 7 + R(speck(i, 4, 86) * 13), y - 15 + R(v * 11), 1, 1)
      }
    },
  },
  fire: {
    over(it, b, w, t, x, y) {
      if (it.move || it.turn || it.depth) return
      const lean = Math.floor(t * 2.6) % 3
      b.d('#ed965b', x - 2 + lean, y - 11, 2, 3)
      b.d(peach, x - 2 + lean, y - 9, 2, 3)
      for (let i = 0; i < 3; i++) {
        const v = (speck(i, 6, 87) + t * 0.5) % 1
        b.d(v < 0.5 ? peach : '#ed965b', x - 5 + i * 5, y - 16 - R(v * 16), 1, 1)
      }
    },
  },
  // Somebody is still at home there.
  window: {
    over(it, b, w, t, x, y) {
      if (it.move || it.turn || it.depth) return
      const u = R(18 * Math.sin(t * 0.21))
      if (Math.abs(u) < 5) {
        b.d('#7a3a4c', x + u - 1, y - 9, 3, 3)
        b.d('#7a3a4c', x + u - 2, y - 6, 4, 3)
      }
    },
  },
}
