import { cream, ink } from '../../../art/brush.js'
import { load } from '../../kit/parts/loads/load.js'
import { still } from '../../kit/paint/decor.js'
import { size } from '../../kit/tiles.js'
import { penOf } from '../look/pair.js'

// An iron from the one floor of the bath house, and the marks it has left on both. Carried by somebody of the
// other side it pulls upwards.
const R = Math.round
const [plum, rose, copper, bright, light] = ['#41234b', '#b34a5f', '#a85c50', '#ed965b', '#ffcc87']

function shape({ d }) {
  // The sole with its point, the body, and a wooden handle on two feet.
  d(ink, 0, 8, 16, 4)
  d(ink, 1, 5, 14, 4)
  d(ink, 3, 0, 11, 6)
  d(cream, 1, 9, 14, 1)
  d('#8cc7b0', 1, 10, 13, 1)
  d(copper, 2, 6, 11, 3)
  d(bright, 2, 6, 10, 1)
  d(light, 3, 6, 4, 1)
  d(rose, 4, 1, 9, 2)
  d('#ffb29a', 4, 1, 7, 1)
  d(copper, 4, 3, 1, 3)
  d(copper, 12, 3, 1, 3)
  // Between handle and body one looks through.
  for (const x of [6, 7, 8, 9, 10]) d('#24152f', x, 3, 1, 2)
}

// Steam goes the wrong way, like everything else in the bath house.
// The little chevron survives reduced motion and shows which way it pulls.
function steam(it, b, w, t, x, y) {
  if (!it.turned) return
  for (let n = 0; n < 2; n++) {
    const u = w.reduced ? 0.22 + n / 2 : (t * 0.9 + n / 2) % 1
    const v = y - 14 - R(10 * (1 - u))
    const color = u > 0.6 ? '#4a9392' : '#dfe8c4'
    b.d(color, x - 2, v + 2, 5, 1)
    b.d(color, x - 4, v, 2, 2)
    b.d(color, x + 3, v, 2, 2)
  }
}

/** She takes it from below as well: it is meant to be reached for overhead. */
export const iron = (more = {}) =>
  load({ name: 'iron', w: 16, h: 12, weight: 1, paint: shape, live: steam, id: 'iron', reach: 22, ...more })

/** The board it belongs on, as a drawing for `twice`. */
export const boardShape = {
  wide: 34,
  tall: 27,
  paint(p) {
    const leg = (x, X) => {
      for (let y = 0; y < 22; y++) {
        const u = R(x + ((X - x) * y) / 21)
        p(ink, u - 1, y, 4, 1)
        p(copper, u, y, 2, 1)
      }
    }
    leg(6, 25)
    leg(25, 6)
    p(ink, 0, 21, 34, 6)
    p('#4a9392', 1, 22, 32, 2)
    p('#dfe8c4', 1, 24, 32, 2)
    p('#8cc7b0', 1, 23, 32, 1)
    // Somebody was called away once.
    p('#a85c50', 13, 25, 8, 1)
    p(plum, 15, 25, 4, 1)
  },
}
export const boardTall = 26

/** What carries the iron: only the top of the board, and only from above. */
export const boardTop = {
  kind: {
    box: (it) => ({
      left: it.x - 16,
      right: it.x + 16,
      top: it.y - it.h,
      bottom: it.y - it.h + 4,
      ledge: true,
    }),
    paint() {},
  },
  w: 32,
  h: boardTall,
  free: true,
}

const mark = still(20, 12, ({ d }) => {
  // The sole of an iron, burnt into the tiles.
  for (let y = 0; y < 10; y++) {
    const half = Math.min(8, 1 + R(8 * Math.sin((Math.PI * Math.min(1, (y + 1) / 7)) / 2)))
    d('#0c2028', 10 - half, 1 + y, 2 * half, 1)
    if (half > 2) d('#2c2233', 11 - half, 1 + y, 2 * half - 2, 1)
  }
  for (const [x, y] of [
    [7, 6],
    [12, 6],
    [10, 3],
  ])
    d('#0c2028', x, y, 1, 1)
  d('#a85c50', 3, 10, 14, 1)
})

const burnt = {
  layer: 1,
  step(it, w) {
    // It remembers the iron, and smokes as long as that is on its way.
    it.warm = w.carried?.what === 'iron'
    if (!it.warm || w.reduced || w.ticks % 27) return
    w.puff({
      x: it.x + ((w.ticks / 27) % 3) * 4 - 4,
      y: it.y + 2,
      vy: 16,
      spread: 5,
      count: 1,
      life: 1.6,
      size: 2,
      colors: ['#8cc7b0', '#4a9392', '#dfe8c4'],
    })
  },
  paint(it, b) {
    mark(b.ctx, it.x, it.y)
    if (!it.warm) return
    b.d(bright, R(it.x) - 6, it.y - 2, 12, 1)
    b.d(light, R(it.x) - 3, it.y - 2, 6, 1)
  },
}
/** A burnt patch in the underside of row `row`. */
export const scorch = ({ land, col, row }) => ({
  id: 'scorch',
  kind: burnt,
  x: land.at[0] + (col + 0.5) * size,
  y: land.at[1] + (row + 1) * size,
  w: 20,
  h: 12,
})

// ---- the old page

const woman = [0, 1].map((pose) =>
  still(58, 46, ({ d }) => {
    const p = penOf(d, 46, true)
    // The board before her.
    p(ink, 24, 21, 34, 5)
    p('#dfe8c4', 25, 22, 32, 3)
    for (let y = 0; y < 21; y++) {
      p(ink, 30 + R(y * 0.9), y, 2, 1)
      p(ink, 50 - R(y * 0.9), y, 2, 1)
    }
    // A long apron, an arm with the iron, hair in a knot.
    for (let y = 2; y < 30; y++) {
      const half = y < 20 ? R(8 - y * 0.18) : 5
      p(ink, 14 - half - 1, y, 2 * half + 2, 1)
      p(y < 20 ? '#4a9392' : '#dfe8c4', 14 - half, y, 2 * half, 1)
      if (y < 24) p('#fff3bb', 14, y, Math.max(1, half - 1), 1)
    }
    p(ink, 9, 0, 4, 3)
    p(ink, 15, 0, 4, 3)
    p(ink, 8, 30, 12, 11)
    p('#ffb29a', 11, 31, 8, 8)
    p('#5c344a', 8, 35, 9, 6)
    p('#5c344a', 5, 37, 5, 5)
    p(ink, 17, 35, 1, 2)
    const reach = pose ? 36 : 29
    for (let n = 0; n <= reach - 18; n++) p('#ffb29a', 18 + n, 27 - R((n * 2) / (reach - 18)), 2, 2)
    p(ink, reach - 2, 25, 13, 6)
    p(bright, reach - 1, 26, 11, 2)
    p('#b34a5f', reach + 1, 29, 7, 1)
  }),
)
const ironing = {
  layer: 2,
  paint(it, b, w, t) {
    woman[w.reduced ? 0 : Math.floor(t * 0.8) % 2](b.ctx, it.x, it.y)
  },
}
/** Somebody who had her board on the ceiling, in the days when nobody wondered. */
export const ironer = ({ land, col, row }) => ({
  id: 'ironer',
  kind: ironing,
  era: 'then',
  x: land.at[0] + (col + 0.5) * size,
  y: land.at[1] + (row + 1) * size + 46,
  w: 58,
  h: 46,
})
