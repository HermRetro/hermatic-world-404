import { size } from '../../kit/tiles.js'
import { pose } from '../../kit/parts/creatures/art.js'
import { hasty, startling } from '../../kit/parts/creatures/being.js'
import { upended } from '../../kit/parts/loads/side.js'

// Small birds that sit on whatever is the ground, on a ceiling with their heads down. Frightened they fall out of
// their row, fly a round, and land again one after the other, as if that were the usual way to land.
const colors = { a: '#2a3a63', b: '#4f6f95', c: '#ffb29a', y: '#ffcc87' }
const sit = pose(
  ['..KKK...', '.KabbK..', '.KaKbyy.', '.KabbK..', 'KaaabK..', 'KabccK..', '.KKKK...', '..K.K...'],
  {
    foot: 3,
    colors,
  },
)
const peck = pose(
  ['........', '........', '.KKKK...', 'KaaabKK.', 'KabcaabK', '.KKKabKy', '..K.KKKy', '..K.K...'],
  {
    foot: 3,
    colors,
  },
)
const wing = [
  ['K......', 'KKKK...', '.KbbKK.', '..KabbK', '...Kccy', '....K..'],
  ['.......', '....KK.', '..KKbbK', '.KbbccK', 'KaaKK..', 'KKK....'],
].map((rows) => pose(rows, { foot: 3, colors }))
const away = 5.5

const kind = {
  layer: 4,
  start: (it) => void (it.flown = 99),
  hear(it, w, { name, x, y }) {
    if ((startling.has(name) || name === 'bell') && Math.hypot(x - it.x, y - it.y) < 260) scare(it, w)
  },
  step(it, w, dt) {
    it.flown += dt
    const h = w.hero
    if (hasty(h) && Math.hypot(h.x - it.x, h.y - it.y) < 84) scare(it, w)
  },
  paint(it, b, w, t) {
    const s = it.over ? 1 : -1
    for (let n = 0; n < it.many; n++) {
      const x = it.x + (n - (it.many - 1) / 2) * 13 + ((n * 5) % 7) - 3
      const y = it.foot
      // Each has a round of its own and needs a little longer than the one before it.
      const u = Math.max(0, Math.min(1, (it.flown - n * 0.13) / (away - 1.5 + n * 0.2)))
      if (u < 1 && u > 0 && !w.reduced) {
        const a = u * Math.PI * 2
        const [dx, dy] = [
          (70 + n * 6) * Math.sin(a) * (n % 2 ? 1 : -1),
          (46 + n * 4) * (1 - Math.cos(a)),
        ]
        wing[Math.floor(t * 9 + n) % 2](
          b,
          x + dx,
          y + s * dy + 3,
          Math.cos(a) * (n % 2 ? 1 : -1) < 0 ? -1 : 1,
        )
        continue
      }
      if (u < 1 && u > 0) continue
      const pecks = !w.reduced && (t * 0.6 + n * 1.37) % 4 < 0.5
      // Head down it hangs by its feet, and its drawing is turned over in its place.
      const low = it.over ? y + 8 : y
      const draw = () => (pecks ? peck : sit)(b, x, low, n % 3 ? 1 : -1)
      if (it.over) upended({ y: low, h: 8 }, b, draw)
      else draw()
    }
  },
}

function scare(it, w) {
  if (it.flown < away) return
  it.flown = 0
  w.noise('wings', it.x, it.y, { volume: 0.6 })
}

/**
 * A row of them about column `col`, on the floor `floor` or under the lower face of row `face`.
 * @param {any} options
 */
export const perchers = ({ land, col, floor, face, many = 4, ...more }) => {
  const over = face !== undefined
  const y = land.at[1] + (over ? face + 1 : floor) * size
  return {
    id: 'perchers-' + col,
    kind,
    over,
    foot: y,
    x: land.at[0] + (col + 0.5) * size,
    y: over ? y + 10 : y,
    many,
    w: many * 13,
    h: 10,
    ...more,
  }
}
