import { ink } from '../../../art/brush.js'
import { plot } from '../../kit/parts/loads/pictures.js'
import { upended } from '../../kit/parts/loads/side.js'
import { size } from '../../kit/tiles.js'

// Two ducks on one pond, one on either side of it. They quack in turns, and each believes it hears itself. Whoever
// dives past them sends both through at the same moment, so they have never met.
const R = Math.round
export const duckTones = { K: ink, W: '#fff3bb', w: '#ffcc87', s: '#dd9a70', B: '#e0706a', e: ink }
export const floating = [
  '........KKKK..',
  '.......KWWWWK.',
  '.......KWWeWBB',
  '.......KWWWWBK',
  'KK....KKwWWK..',
  'KWKKKKWWWWWK..',
  '.KWWswwwWWWWK.',
  '.KwWWsssWWWwK.',
  '..KwwwwwwwwK..',
]
const calling = [
  floating[0],
  floating[1],
  '.......KWWeWBB',
  '.......KWWWWK.',
  '....KKKKwWWBB.',
  ...floating.slice(5),
]

const drift = 9
const swap = 0.9

const swapping = (it) => it.change >= 0

const kind = {
  layer: 6,
  start(it, w) {
    Object.assign(it, { flipped: false, change: -1, clock: 0, spoke: [-9, -9], next: 3, turn: 0 })
    it.met = w.on(it.land, 'swimmer')
  },
  step(it, w, dt) {
    it.clock += dt
    const h = w.hero
    // Somebody has shown them the way through. Now they are on the same side, and that is where they stay.
    if (it.met) return chat(it, w)
    if (w.on(it.land, 'swimmer')) meet(it, w)
    const inside =
      h.swimming && Math.abs(h.x - it.x) < it.w / 2 + 8 && h.y > it.skins[0] && h.y - 34 < it.skins[1]
    // Something goes past under them, to the other side.
    if (inside && it.close && !!h.turned !== it.hers && !swapping(it)) {
      it.change = 0
      w.noise('quack', it.x, it.skins[0], { volume: 0.7 })
      w.noise('splash', it.x, it.skins[1], { volume: 0.4 })
    }
    it.close = inside
    it.hers = !!h.turned
    if (swapping(it) && (it.change += dt / swap) >= 1)
      Object.assign(it, { change: -1, flipped: !it.flipped })
    if (it.clock < it.next || swapping(it)) return
    it.spoke[it.turn] = it.clock
    const { x, y } = duckAt(it, it.turn)
    if (Math.abs(h.x - x) < 340 && Math.abs(h.y - y) < 260) w.call('quack', x, y, it, 150)
    // The answer comes soon, then both think about it.
    it.next = it.clock + (it.turn ? 7 : 1.1)
    it.turn = 1 - it.turn
  },
  paint(it, b, w, t) {
    for (const n of [0, 1]) {
      const { x, y, right, turned } = it.met ? pairAt(it, n) : duckAt(it, n)
      const bob = w.reduced || swapping(it) ? 0 : R(0.8 * Math.sin(t * 1.7 + n * 2))
      const rows = it.clock - it.spoke[n] < 0.35 ? calling : floating
      const foot = R(y) + (turned ? 6 - bob : 3 + bob)
      const draw = () => plot(b, rows, duckTones, R(x) - 7, foot - 9, !right)
      if (turned) upended({ y: foot, h: 9 }, b, draw)
      else draw()
    }
  },
}

// The lower one comes up through the water and is as surprised as the other.
function meet(it, w) {
  it.met = true
  it.came = it.clock
  w.call('quack', it.x, it.skins[0], it, 260)
  w.noise('splash', it.x, it.skins[0], { volume: 0.5 })
}

// Both at once, and none of them listens.
function chat(it, w) {
  if (it.clock < it.next) return
  it.spoke = [it.clock, it.clock]
  it.next = it.clock + 6
  if (Math.hypot(w.hero.x - it.x, w.hero.y - it.skins[0]) < 320)
    w.call('quack', it.x, it.skins[0], it, 150)
}

function pairAt(it, n) {
  const u = it.came === undefined ? 1 : Math.min(1, (it.clock - it.came) / swap)
  const from = n && u < 1 ? it.skins[1] : it.skins[0]
  const x = it.x + 14 * Math.sin(it.clock * 0.3) + (n ? 9 : -9)
  return { x, y: from + (it.skins[0] - from) * u * u, right: !n, turned: false }
}

// Where the one or the other is. One drifts left while the other drifts right.
function duckAt(it, n) {
  const far = it.w / 2 - 12
  const u = ((it.clock * drift) / far + 1) % 4
  const s = n ? -1 : 1
  const right = (u < 2 ? 1 : -1) * s > 0
  const x = it.x + s * (u < 2 ? u - 1 : 3 - u) * far
  const below = (n === 1) !== it.flipped
  if (!swapping(it)) return { x, y: it.skins[below ? 1 : 0], right, turned: below }
  const [from, to] = below ? [it.skins[1], it.skins[0]] : it.skins
  const part = it.change ** 2 * (3 - 2 * it.change)
  return { x, y: from + (to - from) * part, right, turned: below === part < 0.5 }
}

/** On a pond from column `from` to `to`; `rows` are its first row and the first below it. */
export const ducks = ({ land, from, to, rows, ...more }) => ({
  kind,
  x: land.at[0] + ((from + to + 1) / 2) * size,
  y: land.at[1] + rows[1] * size,
  w: (to + 1 - from) * size,
  h: (rows[1] - rows[0]) * size,
  skins: [land.at[1] + rows[0] * size + 3, land.at[1] + rows[1] * size - 3],
  free: true,
  ...more,
})
