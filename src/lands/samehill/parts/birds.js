import { pose } from '../../kit/parts/creatures/art.js'

// Small birds that sit where somebody has given them a place, side by side and not quite. Whoever comes near
// in a hurry, shakes what they sit on or makes a noise sends them up; they go round in the air for a while and
// come back one after the other. What holds them may move: they are asked for their places at every look.
const R = Math.round
const S = Math.sin
const C = Math.cos

const dyes = {
  swallow: { K: '#1b2140', k: '#34405f', w: '#d8c3b4', r: '#a45658', b: '#11172f' },
  finch: { K: '#4b3a55', k: '#694459', w: '#bccbd6', r: '#c57351', b: '#11172f' },
}
const sitting = [
  ['..KK...', '.KKbKb.', '.Krrr..', 'KkKww..', 'KkKww..', 'Kkkw...', 'K.b....'],
  ['.......', '..KK...', '.KKbKb.', 'KkKrr..', 'KkKww..', 'Kkkw...', 'K.b....'],
]
const flying = [
  ['K.......', '.KK.....', '..KKKKb.', 'KKkkww..', '........'],
  ['........', '........', 'K.KKKKb.', '.KKkww..', '..KK....'],
  ['........', '........', 'KKKKKKb.', '..kkww..', '........'],
]
const drawings = Object.fromEntries(
  Object.entries(dyes).map(([name, colors]) => [
    name,
    {
      sits: sitting.map((rows) => pose(rows, { foot: 3, colors })),
      flies: flying.map((rows) => pose(rows, { foot: 4, colors })),
    },
  ]),
)
const alarming = /thud|crack|roar|creak|bell|flap|clap/
const ease = (u) => u * u * (3 - 2 * u)

/** Where in the air bird `n` is after so many seconds. */
function aloft(it, n, age) {
  const { round } = it
  const a = n * 1.7 + age * (0.75 + 0.09 * n)
  return {
    x: it.x + round.dx + round.wide * C(a) + 14 * S(a * 2.3 + n),
    y: it.y + round.dy + round.tall * S(a * 1.3 + n) + 6 * S(a * 3.1),
    dir: S(a) < 0 ? 1 : -1,
  }
}

const kind = {
  layer: 1,
  start(it) {
    it.up = null
    it.home = 0
  },
  hear(it, w, { name, x, y, by }) {
    if (by !== it && alarming.test(name) && Math.hypot(it.x - x, it.y - y) < it.ears) scatter(it, w)
  },
  step(it, w) {
    if (it.up !== null) {
      if (w.time - it.up > it.away + 1.2) it.up = null
      return
    }
    if (!w.meets(it) || w.ticks % 6) return
    const h = w.hero
    for (const [x, y] of it.seats(it, w)) {
      if (Math.hypot(h.x - x, h.y - 16 - y) > it.shy) continue
      // Whoever comes quietly may come nearer.
      if (Math.abs(h.vx) > 70 || Math.abs(h.vy) > 60 || Math.hypot(h.x - x, h.y - 16 - y) < it.shy * 0.4)
        return scatter(it, w)
    }
  },
  paint(it, b, w, t) {
    if (!w.meets(it)) return
    const { sits, flies } = drawings[it.look]
    const age = it.up === null ? Infinity : w.time - it.up
    for (const [n, [x, y]] of it.seats(it, w).entries()) {
      const mine = age - n * 0.11
      if (it.up === null || mine < 0) {
        const own = t * 0.4 + n * 2.3
        sits[own % 3 < 0.5 ? 1 : 0](b, R(x), R(y), own % 7 < 4 ? it.face : -it.face)
        continue
      }
      // Without motion they are up there, or they are not here.
      const back = it.away - 1.4 + n * 0.3
      const u = w.reduced ? 1 : Math.min(1, mine / 1.5, Math.max(0, (back + 1.5 - mine) / 1.5))
      if (u <= 0) {
        sits[0](b, R(x), R(y), it.face)
        continue
      }
      const air = aloft(it, n, w.reduced ? n : mine)
      const e = ease(u)
      const dir = u < 1 ? Math.sign(mine < 1.5 ? air.x - x : x - air.x) || 1 : air.dir
      const beat = w.reduced
        ? 2
        : u < 1
          ? Math.floor(mine * 9 + n) % 3
          : [2, 2, 0, 1][Math.floor(mine * 4 + n) % 4]
      flies[beat](b, R(x + (air.x - x) * e), R(y + (air.y - y) * e), dir)
    }
  },
}

export function scatter(it, w) {
  if (it.up !== null) return
  it.up = w.time
  w.noise('wings', it.x, it.y, { range: 500 })
  if (it.voice) w.noise(it.voice, it.x, it.y, { volume: 0.6, range: 400 })
}

/**
 * - `seats(it, w)` where they sit, a list of `[x, y]`
 * - `round` the middle of their round in the air from here, and how wide and tall it is
 * - `away` how many seconds they stay up, `shy` how near she may come, `ears` how far off they hear a bang
 */
export const birds = ({
  look = 'finch',
  seats,
  round = { dx: 0, dy: -90, wide: 90, tall: 40 },
  away = 11,
  shy = 60,
  ears = 150,
  face = 1,
  voice = 'bird',
  ...own
}) => ({
  kind,
  // As large as the air they need, so that they are painted while they are up in it.
  w: 2 * round.wide + 60,
  h: round.tall - round.dy,
  free: true,
  look,
  seats,
  round,
  away,
  shy,
  ears,
  face,
  voice,
  ...own,
})
