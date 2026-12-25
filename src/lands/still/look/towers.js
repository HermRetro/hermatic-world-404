import { once, rolling } from '../../kit/behind/marks.js'
import { speck } from '../../kit/paint/raster.js'
import { between } from '../tower/times.js'
import { pointAt } from './dial.js'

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

// What stands on top, round the middle of the upper edge: every tower has its own.
const roofs = {
  spire({ d }, tones, x, y, w) {
    for (let i = 0; i < 26; i++) {
      const half = R((w / 2) * (1 - i / 27) ** 1.5)
      d(i % 9 === 8 ? tones.shade : tones.body, x - half, y - i - 1, 2 * half + 1)
      d(tones.rim, x - half, y - i - 1)
    }
  },
  dome({ d }, tones, x, y, w) {
    const r = R(w * 0.42)
    for (let i = 0; i < r; i++) {
      const half = R(Math.sqrt(r * r - i * i))
      d(tones.body, x - half, y - i - 1, 2 * half + 1)
      d(tones.shade, x + R(half * 0.35), y - i - 1, half - R(half * 0.35) + 1)
      d(tones.rim, x - half, y - i - 1)
    }
    d(tones.body, x - 1, y - r - 8, 2, 8)
    d(tones.rim, x - 1, y - r - 8, 1, 8)
  },
  // Battlements, some of them missing.
  crown({ d }, tones, x, y, w) {
    for (let u = 0, n = 0; u < w; u += 9, n++)
      if (n !== 2) {
        d(tones.body, x - (w >> 1) + u, y - 7, 6, 7)
        d(tones.rim, x - (w >> 1) + u, y - 7, 6, 1)
      }
  },
  // A frame with a bell in it.
  frame({ d }, tones, x, y, w) {
    const half = R(w * 0.3)
    for (const side of [-1, 1]) d(tones.body, x + side * half - 1, y - 22, 3, 22)
    d(tones.body, x - half - 3, y - 25, 2 * half + 7, 4)
    d(tones.rim, x - half - 3, y - 25, 2 * half + 7, 1)
    for (let i = 0; i < 11; i++) {
      const wide = 2 + R(i ** 1.4 * 0.17)
      d(tones.shade, x - wide, y - 20 + i, 2 * wide + 1)
    }
  },
}

// On the highest storey of those that were clock towers as well. Their hand goes with T like all the others.
const middle = 18
function face({ disk }, tones, x, y) {
  disk(tones.shade, x, y, 10)
  disk(tones.rim, x, y, 8)
}

function pane({ d }, color, x, y, tall) {
  d(color, x + 1, y, 2, 1)
  d(color, x, y + 1, 4, tall)
}

function storey(w, h, tones, seed, stump, top, clock) {
  const paint = (lit) =>
    once(w + 6, h + 34, (b) => {
      const { d } = b
      const y0 = 34
      // Where it broke off, above and below, it ends in single stones.
      const dark = R(w * 0.66)
      for (let u = 0; u < w; u += 5) {
        const long = Math.min(5, w - u)
        const from = stump ? y0 - R(speck(u, seed, 2) * 6) : y0
        const to = stump ? y0 + h : y0 + h - R(speck(u, seed, 3) * 5)
        d(u < dark ? tones.body : tones.shade, 3 + u, from, long, to - from)
      }
      d(tones.rim, 3, y0, 1, h - 5)
      d(tones.body, 0, y0, w + 6, 3)
      d(tones.rim, 0, y0, w + 6, 1)
      if (top) roofs[top](b, tones, 3 + (w >> 1), y0, w)
      const cols = Math.max(2, R(w / 16))
      const rows = Math.max(1, R(h / 26))
      const long = 6 + R(speck(seed, 1, 5) * 6)
      const [cx, cy] = [3 + (w >> 1), y0 + middle]
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          const [x, y] = [3 + R(((c + 0.5) * w) / cols) - 2, y0 + 9 + r * 24]
          // Here and there one was walled up.
          if (y + long > y0 + h || speck(c, r, seed + 40) < 0.16) continue
          if (clock && Math.hypot(x + 2 - cx, y + 4 - cy) < 17) continue
          pane(b, lit && speck(c, r, seed) > 0.25 ? tones.lit : tones.dim, x, y, long)
        }
      if (clock) face(b, tones, cx, cy)
    })
  return [paint(false), paint(true)]
}

// Place, height, width, how many seconds behind this one it is, which way it falls, and what is on top.
/** @type {[number, number, number, number, number, any, string, boolean?][]} */
const rows = [
  [70, 150, 40, 1.5, 1, far, 'spire'],
  [250, 236, 58, -1, 1, near, 'dome', true],
  [410, 120, 34, 3, -1, far, 'frame'],
  [560, 190, 46, 0.5, -1, near, 'crown'],
  [720, 260, 62, 2, 1, near, 'spire', true],
  [900, 140, 38, -2, 1, far, 'dome'],
  [1050, 205, 50, 2.5, -1, near, 'crown'],
]
const last = (i) => i === plan.length - 1
const all = rows.map(([x, tall, w, late, way, tones, top, clock], n) => ({
  x,
  tall,
  late,
  way,
  parts: plan.map((one, i) => {
    const wide = R(w * (1 - one.thin))
    const h = R(tall * one.high)
    return {
      ...one,
      wide,
      h,
      clock: last(i) && clock,
      images: storey(wide, h, tones, n * 7 + i, !i, last(i) && top, last(i) && clock),
    }
  }),
}))

const ease = (u) => 1 - (1 - u) ** 2

function tower(ctx, s, one, t) {
  const own = Math.max(0, Math.min(40, t - one.late))
  const lit = own < 3 ? 1 : 0
  let above = 0
  for (const { wide, h, images, stays, out, start, land, clock } of one.parts) {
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
    if (!clock) continue
    const [c, v] = pointAt(own)
    ctx.fillStyle = '#5a3142'
    for (let i = -1; i < 7; i++)
      ctx.fillRect(x + (wide >> 1) + R(c * i), R(s.foot + y) + middle + R(v * i), 1, 1)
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
      const { kept, state } = s.w.lands.get('still')
      // For as long as somebody has set the small one upright all of them stand.
      const t = state.whole > 0 ? 0 : kept.t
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
