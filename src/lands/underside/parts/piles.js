import { ink } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'

// What stands in the night water stands on piles, and they stand behind everything one can touch.
const R = Math.round

// How far one of them goes from where it is said to begin: up to what it holds, down to where it stands.
function reach(it, w, x) {
  const { filled } = w.plane
  let [top, foot] = [it.y - it.h, it.y - it.h]
  while (!filled(x, top - 1, top) && top > it.y - it.h - 96) top--
  while (!filled(x, foot, foot + 1) && foot < it.y) foot++
  return [top, foot]
}

const kind = {
  layer: -8,
  always: true,
  start(it, w) {
    it.spans = it.legs.map((u) =>
      it.boards ? [it.y - it.h, reach(it, w, it.x + u)[1]] : reach(it, w, it.x + u),
    )
  },
  paint(it, b) {
    for (const [n, u] of it.legs.entries()) {
      const [top, foot] = it.spans[n]
      const x = R(it.x + u)
      const wide = it.thick
      const tall = foot - top
      // Stones round its foot, and a cap that takes the weight.
      b.d(ink, x - wide / 2 - 6, foot - 5, wide + 12, 6)
      b.d(it.tones[1], x - wide / 2 - 5, foot - 4, wide + 10, 5)
      b.d(ink, x - wide / 2 - 1, top, wide + 2, tall)
      b.d(it.tones[0], x - wide / 2, top, wide, tall)
      b.d(it.tones[1], x - wide / 2, top, Math.max(1, wide / 3), tall)
      b.d(ink, x - wide / 2 - 4, top, wide + 8, 5)
      b.d(it.tones[2], x - wide / 2 - 3, top + 1, wide + 6, 3)
      for (let v = 12 + n * 9; v < tall - 8; v += 40) {
        b.d(ink, x - wide / 2 - 2, top + v, wide + 4, 5)
        b.d(it.tones[2], x - wide / 2 - 1, top + v + 1, wide + 2, 1)
      }
      // The tide has left its line on every one of them.
      if (it.tide && it.tide > top + 8) {
        const y = it.tide - 3
        for (let j = 0; j < 4; j++)
          b.d(j % 2 ? '#4f8fa8' : '#9fd8d8', x - wide / 2 - 1 + ((j * 5) % wide), y + j * 3, 3, 2)
      }
    }
    if (!it.braced) return
    const [a, z] = [it.legs[0], it.legs.at(-1)]
    const top = it.y - it.h
    for (let v = 20; v + 40 < it.h; v += 72) {
      b.line(ink, it.x + a, top + v, it.x + z, top + v + 34, 4)
      b.line(it.tones[0], it.x + a, top + v, it.x + z, top + v + 34, 2)
    }
  },
}

/**
 * Piles at these columns of the land, begun in row `from` below what they hold and `to` at the deepest. They
 * reach up and down to the ground by themselves; `boards` are held where they begin.
 */
export function piles({
  land,
  cols,
  from,
  to,
  thick = 8,
  tones = ['#1a1f3c', '#2c2f55', '#4a3a5c'],
  tide = undefined,
  ...more
}) {
  const middle = (cols[0] + cols.at(-1)) / 2
  return {
    kind,
    x: land.at[0] + (middle + 0.5) * size,
    y: land.at[1] + to * size,
    w: (cols.at(-1) - cols[0]) * size + thick,
    h: (to - from) * size,
    legs: cols.map((col) => (col - middle) * size),
    thick,
    tones,
    tide: tide === undefined ? null : land.at[1] + tide * size,
    ...more,
  }
}

const deck = {
  layer: -1,
  box: (it) => ({
    left: it.x - it.w / 2,
    right: it.x + it.w / 2,
    top: it.y,
    bottom: it.y + 6,
    ledge: true,
  }),
  paint(it, b) {
    const left = it.x - it.w / 2
    b.d(ink, left - 1, it.y - 1, it.w + 2, 10)
    for (let u = 0; u < it.w; u += 20) {
      b.d('#7a3357', left + u, it.y, Math.min(19, it.w - u), 8)
      b.d('#b34a5f', left + u, it.y, Math.min(19, it.w - u), 3)
    }
    b.d('#ffcc87', left, it.y, it.w, 1)
  },
}
/** Boards that hold from above; whoever is turned over goes through them as through air. */
export const planks = ({ land, from, to, row, ...more }) => ({
  kind: deck,
  x: land.at[0] + ((from + to + 1) / 2) * size,
  y: land.at[1] + row * size,
  w: (to - from + 1) * size,
  h: 16,
  ...more,
})
