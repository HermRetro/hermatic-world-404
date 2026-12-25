import { ink } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'

// What carries rock and brick that would otherwise hang in the air. All of it is painted on the wall behind her.

const iron = { edge: '#11172f', dark: '#343c58', face: '#4f5a72', light: '#8da0c0' }

function beam({ d }, x, y, w) {
  d(iron.edge, x, y, w, 12)
  d(iron.face, x, y + 1, w, 10)
  d(iron.light, x, y + 1, w, 1)
  d(iron.dark, x, y + 4, w, 4)
  for (let u = 6; u < w; u += 14) d(iron.light, x + u, y + 9, 2, 1)
}

const thing = (paint) => ({ layer: -9, paint })

const girders = thing((it, b, w) => {
  // In the dark the piece hangs together with the rock beside it, and beams would be too small to see.
  if (w.plane.pageAt(it.x, it.y - size) !== 'now') return
  const left = Math.round(it.x) - 5 * size - size / 2
  const top = Math.round(it.y) - 4 * size
  for (const y of [top + 4, top + 52]) {
    beam(b, left, y, 5 * size)
    beam(b, left + 10 * size, y, 2 * size)
  }
})

const pillar = thing((it, { d }) => {
  const [x, top, w, h] = [Math.round(it.x) - 36, Math.round(it.y) - it.h, 72, it.h]
  d('#1a1b38', x + 4, top, w - 8, h)
  for (let y = 0; y < h; y += 8) {
    const off = (y / 8) % 2 ? 0 : 8
    for (let u = 5 - off; u < w - 5; u += 16) {
      const [from, to] = [Math.max(5, u), Math.min(w - 6, u + 15)]
      d('#3d3450', x + from, top + y, to - from, 7)
      d('#4c3f52', x + from, top + y, to - from, 1)
    }
  }
  d('#84614f', x + 4, top, 2, h)
  for (const y of [0, h - 12]) {
    d('#1a1b38', x, top + y, w, 12)
    d('#5d4a55', x + 1, top + y + 1, w - 2, 10)
    d('#a97a5b', x + 1, top + y + 1, w - 2, 1)
  }
})

// An iron angle under the end of the bridge. `side` is where its wall is.
const bracket = thing((it, { d }) => {
  const [x, y, to] = [Math.round(it.x) + it.side * 8, Math.round(it.y) - 14, -it.side]
  const put = (color, u, v, w, h) => d(color, to > 0 ? x + u : x - u - w, y + v, w, h)
  put(ink, 0, -2, 30, 6)
  put(iron.face, 0, -1, 29, 4)
  put(iron.light, 0, -1, 29, 1)
  put(ink, 0, 0, 6, 26)
  put(iron.face, 0, 1, 5, 24)
  for (let n = 0; n < 5; n++) {
    put(ink, 5 + n * 4, 18 - n * 4, 6, 6)
    put(iron.dark, 5 + n * 4, 19 - n * 4, 5, 4)
  }
  put(iron.light, 1, 20, 2, 2)
})

const flat = { free: true }
/** Beams through the chimney and the shaft on both sides of the rock that hangs between them. */
export const shaftBeams = { kind: girders, w: 208, h: 64, ...flat }
/** Fourteen squares from the hall's floor up to the pier. She walks past in front of it. */
export const pierPillar = { kind: pillar, w: 72, h: 224, dx: 8, ...flat }
/** @param {-1 | 1} side where the wall is that it is bolted to */
export const bridgeBracket = (side) => ({ kind: bracket, side, w: 32, h: 32, ...flat })
