import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { size } from '../../kit/tiles.js'
import { prompts } from '../../words.js'
import { cord, sail, tail } from '../look/kites.js'

// Nine small kites on their pegs. She can take one by its string and run: it follows her as far as the meadow goes,
// the faster the higher, and goes home when she lets go or leaves.
const R = Math.round
const papers = [
  ['#ffcc87', '#c57351', '#ead9b4', '#7a3344'],
  ['#6fa9bd', '#2f7f97', '#ead9b4', '#2b5b86'],
  ['#ead9b4', '#cfc6b4', '#e17c50', '#b5533f'],
  ['#63a68e', '#2f6f73', '#ffcc87', '#63a68e'],
  ['#fff3bb', '#ead9b4', '#2f7f97', '#fff3bb'],
]
/** Columns of the land between which they fly. */
const [west, east] = [203, 243]
const thread = 38

const taken = (w) => w.awake.find((it) => it.kind === kind && it.led)

const kind = {
  layer: 0,
  reach: 12,
  // Whatever else is in reach goes first.
  first: () => -8,
  start(it) {
    it.led = false
    it.up = 0
    it.u = it.homeX
    it.v = it.homeY - 20
  },
  prompt(it, w) {
    if (w.carried) return null
    if (it.led) return prompts.letGo
    return taken(w) ? null : prompts.take
  },
  use(it, w) {
    it.led = !it.led
    w.noise('rustle', it.x, it.y, { soft: true })
    return 'operate'
  },
  step(it, w, dt) {
    const h = w.hero
    const [from, to] = [it.land.left + west * size, it.land.left + east * size]
    if (it.led && (w.carried || h.x < from || h.x > to || Math.abs(h.y - it.homeY) > 160)) it.led = false
    // The hand that holds it, or the peg.
    const speed = Math.abs(h.vx)
    it.x = it.led ? h.x : it.homeX
    it.y = it.led ? h.y : it.homeY
    const goal = it.led ? Math.min(1, 0.25 + speed / 120) : 0.6
    it.up += Math.max(-dt * 0.5, Math.min(dt * 1.4, goal - it.up))
    // Behind her while she runs, before the wind while nobody does.
    const aside = it.led && speed > 20 ? -Math.sign(h.vx) * 26 : 13
    const k = 1 - Math.exp(-dt * (it.led ? 5 : 2.4))
    const lift = 12 + it.up * thread
    it.u += (it.x + aside - it.u) * k
    it.v += (it.y - (it.led ? 14 : 0) - lift - it.v) * k
  },
  paint(it, b, w, t) {
    const still = w.reduced
    const own = it.homeX * 0.7
    const [x, y] = [
      it.u + (still ? 0 : 2 * Math.sin(t * 1.3 + own)),
      it.v + (still ? 0 : 2 * Math.sin(t * 1.9 + own)),
    ]
    const [px, py] = [R(it.homeX), R(it.homeY)]
    b.d(ink, px - 2, py - 8, 4, 9)
    b.d('#c57351', px - 1, py - 7, 2, 8)
    b.d('#ffcc87', px - 1, py - 7, 2, 1)
    cord(b, it.led ? [it.x + 5 * w.hero.dir, it.y - 15] : [px, py - 6], [x, y + 2], 3, '#cfc6b488')
    tail(b, x, y + 9, 20, still ? -3 : -6 + 3 * Math.sin(t * 2 + own), still ? 0 : t + own, [
      it.paper[1],
      it.paper[0],
    ])
    sail(b, x, y, 8, 8, 10, 1 + (still ? 0 : Math.sin(t * 1.7 + own)), it.paper)
  },
}

/** Foot rows follow the meadow, which rises towards the platform. None stands before the board of the mast. */
const pegs = [
  [220, 34],
  [221, 34],
  [222, 33],
  [229, 33],
  [230, 33],
  [234, 32],
  [235, 32],
  [237, 32],
  [238, 32],
]

export const kites = pegs.map(([col, row], n) =>
  at(col, row, {
    kind,
    era: 'now',
    id: 'small-kite-' + (n + 1),
    w: 12,
    h: 22,
    paper: papers[n % papers.length],
  }),
)
