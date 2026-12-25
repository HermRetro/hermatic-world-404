import { cream, ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { pattern } from '../../kit/parts/folk/figure.js'
import { ring } from '../../kit/ring.js'
import { pieceAt } from '../line.js'
import { about } from './leaves.js'

// The wall Miss Marten has been keeping free for a crime. Five frames, and in each of them a drawing as soon as
// somebody has done something worth writing down. She draws only what she can prove.
const R = Math.round
const places = [
  [4, 4],
  [17, 4],
  [30, 4],
  [10, 19],
  [24, 19],
]
const wall = still(44, 36, ({ d }, w, h) => {
  // A cord over the picture rail.
  d('#c9b8a0', 8, 0, 1, 3)
  d('#c9b8a0', w - 9, 0, 1, 3)
  d(ink, 0, 2, w, h - 2)
  d('#7c4650', 1, 3, w - 2, h - 4)
  d('#d4825f', 1, 3, w - 2, 1)
  for (const [x, y] of places) {
    d(ink, x - 1, y, 12, 13)
    d('#ffcc87', x, y + 1, 10, 11)
    d('#efe0c8', x + 1, y + 2, 8, 9)
  }
})

const draw = (rows) => pattern(0, 0, rows)
const pictures = [
  // A cow in a hat.
  draw(['..KKK...', '..KKK...', '.KKKKK..', '.KCCCK..', '..CKC...', '..CCCKKK', '..K..K.K', '..K..K.K']),
  // Tea that did not spill.
  draw(['..K.K...', '...K....', '........', 'KKKKKK..', 'KCCCCKK.', 'KCCCCK.K', '.KCCKKK.', 'KKKKKK..']),
  // A tap and one drop.
  draw(['..KKKK..', '...KK...', 'KKKKKKK.', 'KKKKKKKK', '......KK', '........', '......K.', '......K.']),
  // A turnip.
  draw(['..K.K...', '...KK...', '..KKKK..', '.KCCCCK.', '.KCCCCK.', '..KCCK..', '...KK...', '....K...']),
  // Somebody's back, quite large.
  draw(['........', '..KKKK..', '.KCCCCK.', 'KCCCCCCK', 'KCCCCCCK', 'KCCCCCCK', 'KCCCCCCK', 'KCCCCCCK']),
]

const frames = {
  layer: -2,
  start(it, w) {
    it.known = pictures.map((_, n) => !!w.on(it.land, 'clue-' + (n + 1)))
    it.since = pictures.map(() => 9)
  },
  step(it, w, dt) {
    for (let n = 0; n < 5; n++) {
      it.since[n] += dt
      if (it.known[n] || !w.on(it.land, 'clue-' + (n + 1))) continue
      it.known[n] = true
      it.since[n] = 0
      const [x, y] = [it.x - 22 + places[n][0] + 5, it.y - 30 + places[n][1]]
      ring(w, it.land, x, y, { to: 24, lasts: 0.8 })
      w.noise('pencil', x, y, { soft: true })
    }
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    wall(b.ctx, x, y)
    for (let n = 0; n < 5; n++) {
      if (!it.known[n]) continue
      const [u, v] = [x - 22 + places[n][0] + 1, y - 36 + places[n][1] + 2]
      pictures[n](b, u, v)
      // The pencil has only got so far.
      const left = w.reduced ? 0 : 9 - R(Math.min(1, it.since[n] / 1.2) * 9)
      if (left > 0) b.d(cream, u, v + 9 - left, 8, left)
    }
  },
}

/** Her five frames. What they wait for are the signals `clue-1` to `clue-5`. */
export const clueWall = (more = {}) => ({
  kind: frames,
  id: 'clue-wall',
  era: 'now',
  w: 44,
  h: 36,
  free: true,
  ...more,
})

const long = 1.5
const watching = {
  always: true,
  paint() {},
  start: (it) => (it.seen = 0),
  step(it, w, dt) {
    const { land } = it
    const h = w.hero
    // Whoever likes to look at the moon from the ridge of the yellow house knows when to go up.
    const over = about(land, 'm', 4, 1, 4)
    if (over !== !!w.on(land, 'ridge-moon')) w.set(land, 'ridge-moon', over)
    // A cord in the Dining Car, and the tea stands still.
    if (!w.on(land, 'clue-2') && land.state.stop?.carriage === 5) w.set(land, 'clue-2', true, true)
    if (!w.on(land, 'clue-3') && land.kept.dry) w.set(land, 'clue-3', true, true)
    if (w.on(land, 'clue-5')) return
    // Through the gap in the country one sees somebody's back, for whoever stands still and looks.
    const inside = h.y > land.top + 20 * 16 && h.y < land.top + 37 * 16
    const gap = inside && h.x > land.left && h.x < land.right && pieceAt(land, h.x)?.letter === 'x'
    it.seen = gap && Math.abs(h.vx) < 12 ? it.seen + dt : 0
    if (it.seen > long) w.set(land, 'clue-5', true, true)
  },
}
export const watcher = () => ({
  kind: watching,
  id: 'clues',
  era: 'now',
  w: 16,
  h: 16,
  free: true,
})
