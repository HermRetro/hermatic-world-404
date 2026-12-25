import { poses } from '../../kit/behind/marks.js'
import { ink, paper, spines } from '../look/tones.js'
import { across, floorOf, isWet, onSide } from './sides.js'
import { dry, wet } from './line.js'

// Under the vault there are books that have never been put on a shelf. They fly in loose rounds, a gull each, and
// where the sea begins they are rays, and go on in the same rounds. Whoever leads the line past them can watch the
// one becoming the other. They want nothing, and nobody can catch them.
const R = Math.round

// An open book from behind, its two halves for wings: high, level, low, level.
const wings = [-7, -1, 5, 0]
const book = (tone) =>
  poses(
    36,
    30,
    ({ d }, n) => {
      for (const side of [-1, 1])
        for (let u = 0; u < 15; u++) {
          const rise = R(wings[n] * (u / 14) ** 1.4 - 2 * Math.sin((u / 14) * Math.PI))
          const x = side < 0 ? -u - 1 : u
          d(ink, x, -12 + rise, 1, 9)
          d(paper.light, x, -11 + rise, 1, 2)
          d(u % 4 === 3 ? paper.shade : paper.face, x, -9 + rise, 1, 3)
          d(tone, x, -6 + rise, 1, 2)
          if (u === 14) d(ink, x + side, -11 + rise, 1, 7)
        }
      d(ink, -1, -13, 2, 10)
      // Its ribbon hangs out behind, and that is how one tells which way it goes.
      for (let v = 0; v < 6; v++) d('#c57351', v % 4 < 2 ? 0 : 1, -4 + v, 1, 1)
    },
    18,
  )

const ray = poses(
  48,
  30,
  ({ d }, n) => {
    const [back, face, light] = ['#24405a', '#4a7486', '#8fc0c4']
    // Nose to the right, its wings beat up and down in one long wave.
    for (let u = -14; u <= 14; u++) {
      const part = 1 - Math.abs(u) / 15
      const lift = R(wings[n] * 0.8 * (1 - part))
      const deep = R(2 + 7 * part)
      d(ink, u, -10 + lift - 1, 1, deep + 2)
      d(back, u, -10 + lift, 1, deep)
      d(face, u, -10 + lift, 1, Math.max(1, deep - 3))
      d(light, u, -10 + lift, 1, 1)
    }
    for (let v = 0; v < 13; v++) d(v % 3 ? back : face, -9 - v, -5 + R(Math.sin(v * 0.6 + n)), 1, 1)
    for (const u of [-6, 1, -2]) d(light, u, -7, 2, 1)
    d(ink, 9, -8, 2, 2)
    d('#e8fff0', 9, -8, 1, 1)
  },
  18,
)
const books = [spines[0], spines[3], spines[2], spines[4]].map(book)

/** Where one of them is at a time, and which way it looks. A round is a long loop with a smaller one on it. */
function on(it, t) {
  const a = t * it.pace + it.turn
  const far = it.far * Math.sin(a) + it.far * 0.22 * Math.sin(a * 2.7 + 1)
  const goes = Math.cos(a) + 0.22 * 2.7 * Math.cos(a * 2.7 + 1)
  return {
    x: it.x + far,
    y: it.y + 20 * Math.sin(a * 1.9 + it.turn) + 5 * Math.sin(a * 5),
    way: (goes < 0 ? -1 : 1) * Math.sign(it.pace),
    n: Math.floor(t * 5 + it.turn * 3) % 4,
  }
}

const kind = {
  layer: -3,
  step(it, w) {
    // It is only heard while she is near: a flap in the dry, a breath in the sea, once at the change.
    if (w.ticks % 6 !== it.which) return
    const { x, y } = on(it, w.time)
    const now = isWet(w, x, y)
    if (it.now === undefined || it.now === now) return void (it.now = now)
    it.now = now
    w.noise(now ? 'bubbles' : 'flutter', x, y, { volume: 0.35, range: 260 })
  },
  paint(it, b, w, t) {
    const { x, y, way, n } = on(it, w.reduced ? 0 : t)
    const pose = w.reduced ? 1 : n
    onSide(b, it, dry, [x - 24, x + 24], () => books[it.which % 4](b.ctx, x, y, pose, way < 0))
    onSide(b, it, wet, [x - 26, x + 26], () => ray(b.ctx, x, y, pose, way < 0))
  },
}

/** A handful of them, each on its own round between the two galleries. */
export const gulls = [
  [62, 8.5, 230, 0.11, 0],
  [70, 11, 330, -0.08, 2.1],
  [88, 9.5, 300, 0.09, 4],
  [98, 12, 210, -0.13, 1],
  [80, 13.5, 420, 0.06, 5.2],
].map(([col, row, far, pace, turn], which) => ({
  kind,
  x: across(col),
  y: floorOf(row),
  w: 2 * (far * 1.25 + 26),
  h: 90,
  far,
  pace,
  turn,
  which,
}))
