import { growth } from '../../kit/paint/fittings.js'
import { grass } from './colours.js'
import { oldHill } from './strata.js'

const [col0, row0] = [-12240 / 16, -20]
const R = Math.round
const natural = 1

// Low grass that all leans one way, as if something had just gone by.
function turf(b, s) {
  if (s.stuff !== natural || (s.row - row0 > 28 && s.col - col0 > 44)) return
  const reedy = s.col - col0 >= 229 && s.col - col0 <= 234
  const many = reedy ? 5 : s.chance() < 0.62 ? 1 + R(s.chance() * 3) : 0
  for (let n = 0; n < many; n++) {
    const u = s.chance() * 15
    const high = reedy ? 9 + s.chance() * 15 : 3 + s.chance() * 5
    const foot = s.floor(u) + 1
    const lean = 1 + s.chance() * 2.4
    const tone = s.chance() < 0.3 ? grass[5] : s.chance() < 0.5 ? grass[4] : grass[3]
    for (let v = 0; v < high; v++)
      b.d(v < 2 ? grass[3] : tone, s.x - 8 + u - lean * (v / high) ** 2 * 3, foot - v)
    if (reedy && s.chance() < 0.4) b.d(grass[2], s.x - 9 + u - lean * 3, foot - high - 3, 3, 5)
  }
}

// A milestone, a gate post, a sign: what stood beside the road on the hills that lie below this one.
const relics = {
  177: ({ d }, x, y, tone, ground) => {
    d(tone, x - 5, y - 13, 10, 13)
    d(tone, x - 3, y - 15, 6, 2)
    d(ground, x - 1, y - 11, 2, 7)
  },
  170: ({ d }, x, y, tone) => {
    for (const u of [-9, 7]) d(tone, x + u, y - 18, 3, 18)
    for (const v of [15, 9, 4]) d(tone, x - 9, y - v, 18, 2)
  },
  112: ({ d }, x, y, tone) => {
    d(tone, x, y - 20, 2, 20)
    d(tone, x - 11, y - 19, 14, 5)
  },
  158: ({ d }, x, y, tone) => {
    d(tone, x - 9, y - 7, 18, 2)
    d(tone, x - 9, y - 12, 18, 2)
    for (const u of [-7, 5]) d(tone, x + u, y - 7, 2, 7)
  },
  122: ({ d }, x, y, tone, ground) => {
    d(tone, x - 1, y - 26, 2, 26)
    d(tone, x - 4, y - 32, 8, 7)
    d(ground, x - 2, y - 30, 4, 3)
  },
}

const layers = [[1, 4], [2], [3], [1, 5], [2, 4]]

function buried(b, s) {
  const col = s.col - col0
  const paint = relics[col < 100 ? col + 80 : col > 180 ? col - 80 : col]
  if (!paint) return
  // Not every one of them still lies in every hill.
  for (const n of layers[col % layers.length]) {
    const y = R(oldHill(s.x, n))
    if (Math.floor((y + 316) / 16) !== s.row - row0) continue
    for (let v = -3; v < 2; v++) for (let u = -1; u < 2; u++) if (s.open(u, v)) return
    paint(b, s.x, y + 1, n % 2 ? '#29335a' : '#222b4d', '#11172f')
  }
}
buried.along = 3
buried.across = 2

const hanging = growth({ floor: turf, spikes: 0, roots: 0.1, stones: 0 })
/** Nothing hangs from what is alive, and nothing grows on what is wet. */
function grown(b, s, k, scene) {
  if (s.stuff === natural) hanging(b, s, k, scene)
}
grown.along = hanging.along
grown.across = hanging.across

export { buried, grown }
