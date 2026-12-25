import { cream, ink } from '../../../art/brush.js'
import { warm } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { write } from '../../kit/text/write.js'

// The other end of the line. In the hollow behind the hill it hangs out of the wall, white and loose. Pulled it runs out
// and writes one word, another one every time she comes; and when it has said everything it draws.
const R = Math.round
const white = '#dfeeff'
const writes = 1.6

const pot = [
  [
    [-7, 0],
    [-7, -8],
    [-4, -10],
    [-4, -14],
    [4, -14],
    [4, -10],
    [7, -8],
    [7, 0],
    [-7, 0],
  ],
  // With a hat on; upside down; and one that walks off.
  [
    [-7, 0],
    [-7, -8],
    [7, -8],
    [7, 0],
    [-7, 0],
    [-10, -8],
    [10, -8],
    [5, -8],
    [5, -14],
    [-5, -14],
    [-5, -8],
  ],
  [
    [-7, -14],
    [-7, -6],
    [-4, -4],
    [-4, 0],
    [4, 0],
    [4, -4],
    [7, -6],
    [7, -14],
    [-7, -14],
  ],
  [
    [-6, -4],
    [-6, -11],
    [-3, -15],
    [3, -15],
    [6, -11],
    [6, -4],
    [-6, -4],
    [-4, -4],
    [-5, 0],
    [-8, 0],
    [-5, 0],
    [-3, -4],
    [3, -4],
    [5, 0],
    [8, 0],
  ],
]

const kind = {
  layer: 0,
  reach: 6,
  start(it, w) {
    it.at = -9
    // What it wrote last still stands there.
    it.n = it.land.kept.line - 1
  },
  prompt: (it, w) => (it.land.kept.lined === w.visits('unfinished') ? null : 'Pull'),
  wants: () => null,
  use(it, w) {
    const { kept } = it.land
    it.n = kept.line
    kept.line++
    kept.lined = w.visits('unfinished')
    it.at = w.time
    w.keep(it)
    w.noise('line-twang', it.x, it.y)
    w.noise('pencil', it.x, it.y)
    if (it.words[it.n]) w.beside = { text: it.words[it.n], until: w.time + 5 }
    w.event ??= 'secret'
    return 'operate'
  },
  paint(it, b, w) {
    const { d, line } = b
    const [x, y] = [R(it.x), R(it.y)]
    const age = w.time - it.at
    const u = w.reduced ? 1 : Math.min(1, age / writes)
    const out = u < 1 ? 4 + R(10 * Math.sin(u * Math.PI)) : 0
    // It comes out of the wall in a curl, and its end is frayed.
    let [a, c] = [x + 7, y - 26]
    for (let n = 1; n < 24; n++) {
      const [e, f] = [
        x + 7 - R(n * 0.45) - R(3 * Math.sin(n * 0.5)),
        y - 26 + R(n * 0.9) + (n > 12 ? out : 0),
      ]
      line(ink, a + 1, c + 1, e + 1, f + 1)
      line(white, a, c, e, f)
      ;[a, c] = [e, f]
    }
    d(white, a - 1, c + 1)
    d(white, a + 1, c + 2)
    d(ink, x + 5, y - 28, 5, 4)
    if (it.n < 0) return
    const [p, q] = [R(it.x) + it.to[0], R(it.y) + it.to[1]]
    const word = it.words[it.n]
    if (word) {
      write(b, word, p, q, {
        align: 'center',
        font: 'lean',
        color: cream,
        shown: Math.ceil(word.length * u),
      })
      return
    }
    const art = pot[(it.n - it.words.length) % pot.length]
    const upTo = Math.ceil((art.length - 1) * u)
    for (let n = 1; n <= upTo; n++)
      line(cream, p + art[n - 1][0], q + 9 + art[n - 1][1], p + art[n][0], q + 9 + art[n][1])
  },
}
/** `words` one for each visit, `to` where it writes, in pixels from its foot. */
export const strand = (options) => ({ kind, w: 14, h: 28, ...options })

const candle = {
  layer: 1,
  light: (it) => ({ x: it.x, y: it.y - 12, radius: 74 }),
  paint(it, b, w, t) {
    const { d } = b
    const [x, y] = [R(it.x), R(it.y)]
    d(ink, x - 6, y - 3, 12, 3)
    d('#a85c50', x - 5, y - 3, 10, 2)
    d(ink, x - 3, y - 10, 6, 8)
    d('#dcd9cf', x - 2, y - 9, 4, 7)
    d(cream, x - 2, y - 9, 1, 7)
    d(ink, x, y - 11, 1, 2)
    const tall = w.reduced ? 0 : Math.sin(t * 2.1) > 0.3 ? 1 : 0
    d('#ed965b', x - 1, y - 15 - tall, 3, 4 + tall)
    d(cream, x, y - 14, 1, 3)
    emit(b.ctx, x, y - 13, 74, warm, 0.8)
  },
}
export const light = (more = {}) => ({ kind: candle, w: 12, h: 15, ...more })

/** The same light from outside, where two sheets do not quite meet. */
const crackKind = {
  layer: 1,
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    for (let v = 0; v < it.long; v++) {
      const u = R(1.6 * Math.sin(v * 0.4))
      b.d(ink, x + u - 1, y - v, 3, 1)
      b.d(v % 5 ? '#ed965b' : '#ffcc87', x + u, y - v)
    }
    const breath = w.reduced ? 0.45 : 0.42 + 0.1 * Math.sin(t * 0.9)
    emit(b.ctx, x, y - it.long / 2, 26, warm, breath)
  },
}
export const crack = ({ long = 16, ...more }) => ({
  kind: crackKind,
  long,
  w: 4,
  h: long,
  free: true,
  ...more,
})
