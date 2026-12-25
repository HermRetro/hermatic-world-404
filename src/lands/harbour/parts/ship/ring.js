import { ink } from '../../../../art/brush.js'

// What her chain is caught on. It only exists on the old page, where nothing hangs on it, and somebody keeps it
// polished for a ship that is late.
const ringKind = {
  layer: -1,
  paint(it, b, w, t) {
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    b.d(ink, x - 13, y - 13, 26, 13)
    b.d('#6b7ba6', x - 12, y - 12, 24, 12)
    b.d('#a9b6cf', x - 12, y - 12, 24, 2)
    b.d('#4a5478', x - 12, y - 3, 24, 3)
    b.disk(ink, x, y - 21, 10)
    b.disk('#a9b6cf', x, y - 21, 9)
    b.disk('#dfe3da', x - 1, y - 22, 7)
    b.disk('#8d93ab', x, y - 21, 6)
    b.disk('#1c3560', x, y - 21, 5)
    if (Math.sin(t * 1.4) > 0.8) {
      b.d('#fff3bb', x - 9, y - 27, 5, 1)
      b.d('#fff3bb', x - 7, y - 29, 1, 5)
    }
  },
}
export const ironRing = (more) => ({ kind: ringKind, w: 26, h: 30, era: 'then', ...more })
