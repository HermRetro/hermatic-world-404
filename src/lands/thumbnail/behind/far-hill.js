import { alongOf, frontOf, groundAt } from '../../kit/behind/stage.js'
import { still } from '../../kit/paint/decor.js'
import { block, corner } from '../lattice.js'
import { dotAt, dotted, seenIn } from '../look/figure.js'
import { lit } from '../look/window.js'
import { airAt, mix } from '../look/tones.js'

// On the far hill somebody of nine squares stands, black and white, and does what she does, half a second later.
// Sitting down it sits in the place that is still missing in the album: on a bench, on a large square, in a
// basket on a line. A lamp that is carried up to it shows a scarecrow, and that never moves.

const size = 4
const late = 60
const poses = {
  stand: [' KKK ', 'KKWW ', ' KWW ', ' KKK ', ' KKK ', ' K K '],
  walk: [' KKK ', 'KKWW ', ' KWW ', ' KKK ', ' KKK ', 'K  K '],
  pass: [' KKK ', 'KKWW ', ' KWW ', ' KKK ', ' KKK ', ' K  K'],
  leap: [' KKK ', 'KKWW ', ' KWW ', 'KKKKK', ' KKK ', 'K   K'],
  sit: [' KKK ', 'KKWW ', ' KWW ', ' KKK ', ' KKKK'],
}
const strides = ['walk', 'stand', 'pass', 'stand']

// The five places by their letters in the save, the square each is at, how high up it sits there, and what
// belongs to it: `[dots beside its foot, dots over the ground, sign]`.
const row = (from, to, up, sign) =>
  Array.from({ length: Math.floor(to - from) + 1 }, (_, n) => [from + n, up, sign])
const places = [
  { letter: 'j', at: [224, 52], up: 1, with: [...row(-1, 1, 1, 'b'), [-6, 1, 'o']] },
  {
    letter: 'l',
    at: [43, 54],
    up: 1,
    with: [[0, 1, 'b'], [-1, 1, 'b'], [-1, 2, 'b'], [5, 1, 'g'], [6, 1, 'g'], [6, 2, 'g'], [7, 1, 'g'], [7, 2, 'g'], [7, 3, 'g']], // prettier-ignore
  },
  { letter: 'h', at: [99, 69], up: 3, with: [1, 2, 3].flatMap((up) => row(-1, 1, up, 'p')) },
  {
    letter: 'c',
    at: [136, 74],
    up: 0,
    with: [...[-5, -3, 1, 3, 5].map((col) => [col, 1, 'g']), ...row(-6, 6, 5, 'd')],
  },
  { letter: 's', at: [275, 25], up: 3, with: [...row(-7, 7, 6, 'd'), ...row(-1, 1, 3, 'b')] },
]

function missing({ land }, h) {
  let best = null
  let near = Infinity
  for (const one of places) {
    if (land.kept.stamps.includes(one.letter)) continue
    const far = Math.hypot(corner[0] + one.at[0] * 16 - h.x, corner[1] + one.at[1] * 16 - h.y)
    if (far < near) [best, near] = [one, far]
  }
  return best
}

const straw = ['#e9cf8a', '#c79a4e', '#7a5a3a']
// Half as large again as she is, on a pole, with its arms out. Somebody has given it hair like hers.
const scarecrow = still(56, 60, ({ d }) => {
  const ink = '#11172f'
  d(ink, 26, 24, 4, 36)
  d('#84614f', 27, 24, 2, 36)
  d(ink, 5, 27, 46, 4)
  d('#84614f', 6, 28, 44, 2)
  for (const [x, way] of [[5, -1], [50, 1]]) for (let n = 0; n < 5; n++) d(straw[n % 2], x + way * (n % 3), 26 + n, 2, 1) // prettier-ignore
  // The dress, washed thin.
  d(ink, 19, 26, 18, 7)
  d(ink, 17, 33, 22, 14)
  d('#2a2f4a', 20, 27, 16, 6)
  d('#2a2f4a', 18, 33, 20, 12)
  d('#454c6d', 20, 27, 2, 18)
  for (let x = 17; x < 39; x += 4) d(ink, x, 46, 2, 3)
  d(straw[1], 22, 46, 2, 5)
  d(straw[0], 33, 46, 1, 6)
  // A head of sacking, two crosses, and a pair of cups on a wire.
  d(ink, 19, 6, 18, 19)
  d('#d9c7a0', 21, 11, 14, 12)
  d('#b8a27a', 21, 20, 14, 3)
  d(ink, 18, 4, 20, 8)
  d(ink, 17, 9, 5, 14)
  d('#46527e', 21, 5, 9, 2)
  for (const x of [25, 31]) {
    d(ink, x - 1, 14, 1, 1)
    d(ink, x + 1, 14, 1, 1)
    d(ink, x, 15, 1, 1)
    d(ink, x - 1, 16, 1, 1)
    d(ink, x + 1, 16, 1, 1)
  }
  for (let x = 25; x < 33; x += 2) d(ink, x, 20, 1, 1)
  d('#c57351', 16, 12, 4, 8)
  d('#ffcc87', 16, 12, 1, 8)
})

const act = {
  name: 'far-hill',
  start(it) {
    it.past = Array.from({ length: late }, () => ({ x: 0, pose: 'stand', dir: 1 }))
    it.n = it.hop = it.set = 0
    it.pose = 'stand'
    it.dir = 1
    it.place = null
  },
  hold(it, w, dt) {
    act.step(it, w, dt)
    if (it.pose !== 'sit') it.pose = 'stand'
  },
  step(it, w, dt) {
    const h = w.hero
    // Light on it, and it is only a scarecrow.
    const front = frontOf(it, w)
    const [col, line] = [front.x - corner[0], front.y - 20 - corner[1]].map((n) => Math.floor(n / block))
    it.caught = lit(col, line, it.land)
    const own = it.past[it.n]
    const { x, pose, dir } = own
    own.x = alongOf(it, w)
    own.dir = h.dir
    const stride = strides[Math.floor(w.time * 5) % 4]
    own.pose =
      h.sit > 0.2
        ? 'sit'
        : !h.ground && !w.reduced && !h.ride && !h.hold
          ? 'leap'
          : Math.abs(h.vx) > 12
            ? stride
            : 'stand'
    it.n = (it.n + 1) % late
    if (it.caught) return
    it.dir = dir
    // It walks as far as its hill goes, and there on the spot.
    const goal = it.homeX + Math.max(-it.span, Math.min(it.span, (x - it.from) * 0.5))
    if (Math.abs(goal - it.x) < 200) it.x = goal
    it.pose = pose
    it.place = pose === 'sit' ? missing(it, h) : it.place
    it.set = Math.max(0, Math.min(it.set + dt * (pose === 'sit' ? 9 : -40), 40))
  },
  paint(it, b, s) {
    const land = it.land
    const foot = groundAt(it, it.x)
    const air = airAt(s.w.hour())
    const [body, edge] = air.mid
    const inks = {
      K: mix(body, '#0b0f22', 0.65),
      W: mix(edge, '#fffdf2', 0.87),
      b: '#84614f',
      p: '#c57351',
      o: '#ffdf85',
      g: mix('#6fb6bd', body, 0.25),
      d: mix(body, '#11172f', 0.5),
    }
    const [col, line] = dotAt(s, it.x, foot + 2, size)
    const sits = it.set > 0 && it.place
    if (sits)
      for (const [n, [c, up, sign]] of it.place.with.entries())
        if (n < it.set)
          dotted(b, s, land, { at: [col + c, line - up + 1], size, rows: [sign], inks, whole: true })
    const up = it.pose === 'leap' ? 2 : it.pose === 'sit' && sits ? it.place.up : 0
    dotted(b, s, land, {
      at: [col, line - up],
      size,
      rows: poses[it.pose],
      inks,
      flip: it.dir < 0,
      whole: true,
    })
    seenIn(s, land, { left: it.x - 28, right: it.x + 28, top: foot - 62, bottom: foot + 2 }, () => {
      scarecrow(b.ctx, it.x, foot + 2)
      b.d(edge, it.x - 9, foot - 56, 9, 1)
    })
  },
}

/** `x` where it stands, `from` where she is when it stands there, `span` how far it goes. */
export const farHill = (options) => ({ act, span: 84, ...options })
