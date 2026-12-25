import { ink } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'

// What carries rock and brick that would otherwise hang in the air. All of it is painted on the wall behind her.

const iron = { edge: '#11172f', dark: '#343c58', face: '#4f5a72', light: '#8da0c0' }

// Two rods across each other: level beams would look like a way over.
function cross({ d, line }, x, y, w, h) {
  for (const [from, to] of [
    [y, y + h],
    [y + h, y],
  ]) {
    line(iron.edge, x, from, x + w, to, 5)
    line(iron.dark, x, from, x + w, to, 3)
    for (const [u, v] of [
      [x, from],
      [x + w - 5, to],
    ]) {
      d(iron.edge, u, v - 4, 6, 9)
      d(iron.face, u + 1, v - 3, 4, 7)
    }
  }
  const [mid, half] = [x + (w >> 1), y + (h >> 1)]
  d(iron.edge, mid - 4, half - 4, 9, 9)
  d(iron.face, mid - 3, half - 3, 7, 7)
}

const thing = (paint) => ({ layer: -9, paint })

const girders = thing((it, b, w) => {
  // In the dark the piece hangs together with the rock beside it, and beams would be too small to see.
  if (w.plane.pageAt(it.x, it.y - size) !== 'now') return
  const left = Math.round(it.x) - 5 * size - size / 2
  const top = Math.round(it.y) - 4 * size
  // As far as the rock reaches in the dark.
  cross(b, left - 20, top + 6, 5 * size + 20, 50)
  cross(b, left + 10 * size, top + 6, 2 * size, 50)
})

// One block wide in the dark, and as flat as everything else there.
const dim = ['#443a5c', '#4c4166', '#403658']
const pillar = thing((it, { d }, w) => {
  const [mid, top, h] = [Math.round(it.x), Math.round(it.y) - it.h, it.h]
  const lit = (v) => w.plane.pageAt(it.x + 8, top + v) === 'now'
  for (let v = 0; v < h; v += 32) {
    if (!lit(v + 8)) {
      d(dim[(v / 32) % 3], mid - 16, top + v, 32, 32)
      continue
    }
    const [x, wide] = [mid - 20, 40]
    d('#1a1b38', x, top + v, wide, 32)
    for (let y = v; y < v + 32; y += 8) {
      const off = (y / 8) % 2 ? 0 : 8
      for (let u = 1 - off; u < wide - 1; u += 16) {
        const [from, to] = [Math.max(1, u), Math.min(wide - 2, u + 15)]
        d('#3d3450', x + from, top + y, to - from, 7)
        d('#4c3f52', x + from, top + y, to - from, 1)
      }
    }
    d('#84614f', x, top + v, 2, 32)
  }
  for (const [y, wide] of [
    [0, 64],
    [12, 52],
    [h - 12, 56],
  ]) {
    if (!lit(Math.min(y, h - 8))) continue
    d('#1a1b38', mid - wide / 2, top + y, wide, 12)
    d('#5d4a55', mid - wide / 2 + 1, top + y + 1, wide - 2, 10)
    d('#a97a5b', mid - wide / 2 + 1, top + y + 1, wide - 2, 1)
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
export const pierPillar = { kind: pillar, w: 64, h: 224, dx: 8, ...flat }
/** @param {-1 | 1} side where the wall is that it is bolted to */
export const bridgeBracket = (side) => ({ kind: bracket, side, w: 32, h: 32, ...flat })
