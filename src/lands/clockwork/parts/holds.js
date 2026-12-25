import { at } from '../../kit/place.js'
import { floorUnder, roofOver } from '../../kit/parts/movers/machinery.js'

// What long boards rest on or hang from.
const ink = '#17101c'
const thing = (kind, more) => ({ kind, w: 12, h: 16, free: true, ...more })

const pile = {
  layer: -1,
  start(it, w) {
    it.foot = floorUnder(w, it.homeX, it.homeY + 4, 9) ?? it.homeY + 60
  },
  paint(it, b) {
    const { x, y } = it
    // It goes on above the boards, worn round by hands.
    b.d(ink, x - 5, y - 26, 10, it.foot - y + 26)
    b.d('#5c344a', x - 4, y - 25, 8, it.foot - y + 25)
    b.d('#8a4d45', x - 4, y - 25, 4, it.foot - y + 25)
    b.d('#c57351', x - 4, y - 25, 1, it.foot - y + 25)
    b.d(ink, x - 6, y - 28, 12, 6)
    b.d('#d98a52', x - 5, y - 27, 10, 4)
    b.d('#ffe3a0', x - 5, y - 27, 10, 1)
    if (!it.next) return
    // The rope to the next one hangs through a little.
    for (let u = 6; u < it.next - 6; u++) {
      const part = u / it.next
      b.d(ink, x + u, y - 20 + Math.round(36 * part * (1 - part)), 1, 3)
      b.d('#b8754a', x + u, y - 20 + Math.round(36 * part * (1 - part)), 1, 1)
    }
  },
}
const stay = {
  layer: -4,
  start(it, w) {
    it.roof = roofOver(w, it.homeX, it.homeY - 8, 14) ?? it.homeY - 90
  },
  paint(it, b) {
    b.d(ink, it.x - 2, it.roof - 6, 4, it.y - it.roof + 6)
    b.d('#b8754a', it.x - 1, it.roof - 6, 1, it.y - it.roof + 4)
    b.d(ink, it.x - 6, it.y - 5, 12, 5)
    b.d('#d98a52', it.x - 5, it.y - 4, 10, 3)
  },
}

/** Piles in the water under boards at `floor`, with a rope from one to the next. */
export const piles = (floor, ...cols) =>
  cols.map((col, n) => at(col, floor - 1, thing(pile, { next: (cols[n + 1] - col) * 16 || 0 })))
/** Rods from the roof that hold the boards at `floor`. */
export const stays = (floor, ...cols) => cols.map((col) => at(col, floor - 1, thing(stay)))
