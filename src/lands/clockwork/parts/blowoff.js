import { still } from '../../kit/paint/decor.js'

// A pipe out of the floor with a valve like a small bear's ear. Once the boiler is warm it lets off steam, each at
// its own beat of the four.
const R = Math.round
const ink = '#17101c'
const pipe = still(20, 30, ({ d, disk }) => {
  d(ink, 6, 10, 8, 20)
  d('#a8624a', 7, 10, 6, 20)
  d('#d98a52', 7, 10, 2, 20)
  d(ink, 3, 25, 14, 5)
  d('#85494a', 4, 26, 12, 4)
  d('#ffcc87', 4, 26, 12, 1)
  disk(ink, 10, 8, 7)
  disk('#a8624a', 10, 8, 5)
  disk('#d98a52', 9, 7, 3)
  disk('#4a2836', 10, 8, 2)
})
const kind = {
  layer: -2,
  step(it, w) {
    const second = Math.floor(w.time)
    if (second === it.second) return
    it.second = second
    if (second % 4 !== it.nth || !w.on(it.land, 'heat')) return
    w.noise('puff', it.x, it.y - 24, { volume: 0.4, range: 240 })
    w.puff({
      x: it.x,
      y: it.y - 30,
      vy: -46,
      spread: 14,
      wide: 5,
      count: w.reduced ? 4 : 14,
      gravity: -14,
      life: 2.2,
      colors: ['#e4f1ea', '#c5b6b1', '#a99fae'],
    })
  },
  paint: (it, b) => pipe(b.ctx, R(it.x), R(it.y)),
}
/** `nth` is the beat of four at which it blows. */
export const blowoff = ({ nth = 0, ...more } = {}) => ({ kind, nth, w: 14, h: 30, ...more })
