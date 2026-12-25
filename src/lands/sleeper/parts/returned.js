import { cream, ink } from '../../../art/brush.js'

// Nine letters that came back, tied up with string. All of them have the same address and the same stamp.
const kind = {
  layer: 0,
  reach: 10,
  prompt: () => 'Read',
  start: (it) => (it.lift = 0),
  use(it, w) {
    it.lift = 1
    w.noise('paper', it.x, it.y - 10)
    w.read(it.paper)
    return 'read'
  },
  step: (it, w, dt) => (it.lift = Math.max(0, it.lift - dt)),
  paint(it, { d }) {
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    for (let n = 0; n < 9; n++) {
      const u = x - 13 + ((n * 5) % 4)
      const v = y - 3 - n * 2
      d(ink, u - 1, v - 1, 26, 4)
      d(n % 3 ? '#e8dcc0' : cream, u, v, 24, 2)
    }
    // The uppermost leans against the others and shows its face.
    const v = y - 22 - it.lift * 3
    d(ink, x - 14, v - 16, 28, 18)
    d(cream, x - 13, v - 15, 26, 16)
    for (const [row, long] of [9, 13, 10].entries()) d('#5a3158', x - 10, v - 10 + row * 3, long, 1)
    d('#cf6d62', x + 7, v - 13, 4, 5)
    // The stamp of the post, across everything.
    d('#a93a3c', x - 6, v - 3, 18, 1)
    d('#a93a3c', x - 6, v - 8, 18, 1)
    d('#a93a3c', x - 4, v - 6, 14, 2)
    d('#c57351', x - 2, y - 21, 2, 20)
  },
}

/** `paper` is what one sees from near by. */
export const returned = ({ paper, ...more }) => ({ kind, paper, era: 'now', w: 28, h: 38, ...more })
