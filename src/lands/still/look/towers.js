import { once, rolling } from '../../kit/behind/marks.js'
import { speck } from '../../kit/paint/raster.js'
import { between } from '../tower/times.js'

// Seven other towers, far away. They fall and rise with this one, each a little out of step; at the beginning
// all of them stand and are lit.
const R = Math.round
const long = 1150
const near = { body: '#96747a', shade: '#7f6474', rim: '#ead09f', lit: '#fff3bb', dim: '#5e5470' }
const far = { body: '#ab8679', shade: '#96747a', rim: '#ead09f', lit: '#fff3bb', dim: '#7f6474' }

// Three storeys from the lowest up: how high, how much narrower, and where it goes when it goes, in parts of
// the height of the whole.
const plan = [
  { high: 0.42, thin: 0, stays: true },
  { high: 0.2, thin: 0.06, out: 0.05, start: 11, land: 17 },
  { high: 0.17, thin: 0.02, out: 0.62, start: 9, land: 30 },
  { high: 0.21, thin: 0.1, out: 1.15, start: 7, land: 34 },
]

function storey(w, h, tones, seed, stump, top) {
  const paint = (lit) =>
    once(w + 6, h + 34, ({ d }) => {
      const y0 = 34
      d(tones.body, 3, y0, w, h)
      d(tones.shade, 3 + R(w * 0.66), y0, w - R(w * 0.66), h)
      d(tones.rim, 3, y0, 1, h)
      d(tones.body, 0, y0, w + 6, 3)
      d(tones.rim, 0, y0, w + 6, 1)
      if (top)
        for (let i = 0; i < 26; i++) {
          const half = R((w / 2) * (1 - i / 27) ** 1.5)
          d(i % 9 === 8 ? tones.shade : tones.body, 3 + (w >> 1) - half, y0 - i - 1, 2 * half + 1)
          d(tones.rim, 3 + (w >> 1) - half, y0 - i - 1)
        }
      const cols = Math.max(2, R(w / 16))
      const rows = Math.max(1, R(h / 26))
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          const [x, y] = [3 + R(((c + 0.5) * w) / cols) - 2, y0 + 9 + r * 24]
          if (y + 9 > y0 + h) continue
          d(lit && speck(c, r, seed) > 0.25 ? tones.lit : tones.dim, x, y, 4, 7)
        }
      if (stump) for (let u = 0; u < w; u += 6) d(tones.body, 3 + u, y0 - R(speck(u, seed, 2) * 4), 6, 4)
    })
  return [paint(false), paint(true)]
}

// Place, height, width, how many seconds behind this one it is, and which way it falls.
/** @type {[number, number, number, number, number, any][]} */
const rows = [
  [70, 150, 40, 1.5, 1, far],
  [250, 236, 58, -1, 1, near],
  [410, 120, 34, 3, -1, far],
  [560, 190, 46, 0.5, -1, near],
  [720, 260, 62, 2, 1, near],
  [900, 140, 38, -2, 1, far],
  [1050, 205, 50, 2.5, -1, near],
]
const all = rows.map(([x, tall, w, late, way, tones], n) => ({
  x,
  tall,
  late,
  way,
  parts: plan.map((one, i) => {
    const wide = R(w * (1 - one.thin))
    const h = R(tall * one.high)
    return { ...one, wide, h, images: storey(wide, h, tones, n * 7 + i, !i, i === plan.length - 1) }
  }),
}))

const ease = (u) => 1 - (1 - u) ** 2

function tower(ctx, s, one, t) {
  const own = Math.max(0, Math.min(40, t - one.late))
  const lit = own < 3 ? 1 : 0
  let above = 0
  for (const { wide, h, images, stays, out, start, land } of one.parts) {
    above += h
    let [dx, y] = [0, -above]
    if (!stays) {
      const u = between(
        [
          [start, 0],
          [land, 1],
        ],
        own,
      )
      dx = one.way * one.tall * out * ease(u)
      y = -above + (above - h * (out < 0.1 ? 1 + one.parts[0].h / h : 1)) * u * u
    }
    const x = R(one.x + dx - wide / 2)
    ctx.drawImage(images[lit](), x - 3, R(s.foot + y) - 34)
  }
}

const [plain, fold, rim] = ['#b8917c', '#a98277', '#ead09f']
const wide = 1280

export function towers() {
  const line = rolling(wide, [
    [2, 3],
    [5, 2],
  ])
  return {
    period: wide,
    up: 24,
    down: 240,
    over: null,
    under: plain,
    ground: () => 0,
    // The plain they stand on.
    paint({ d }) {
      for (let x = 0; x < wide; x += 2) {
        const y = R(line(x)) - 9
        d(plain, x, y, 2, 240 - y)
        d(rim, x, y, 2, 1)
        for (let n = 1; n < 5; n++)
          if ((x + n * 130) % 330 < 210) d(fold, x, R(y * 0.5 + n * n * 9 + line(x * 2 + n * 90)), 2, n)
      }
    },
    live(b, s) {
      const { t } = s.w.lands.get('still').kept
      // With reduced motion it is one of nine still pictures.
      const now = s.w.reduced ? R(t / 5) * 5 : t
      for (let x = Math.floor((s.left - 400) / long) * long; x < s.right + 400; x += long) {
        b.ctx.save()
        b.ctx.translate(x, 0)
        for (const one of all)
          if (x + one.x > s.left - 420 && x + one.x < s.right + 420) tower(b.ctx, s, one, now)
        b.ctx.restore()
      }
    },
  }
}
