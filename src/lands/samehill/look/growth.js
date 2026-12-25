import { growth } from '../../kit/paint/fittings.js'
import { grass } from './colours.js'
import { plantAt } from './plants.js'
import { oldHill } from './strata.js'

const [col0, row0] = [-12240 / 16, -20]
const R = Math.round
const natural = 1
// The hill, and not what lies under it.
const under = 28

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

// Beside the ring there are other things in the ground, and only one of each.
const strays = {
  // The wheel of a coach.
  208: ({ d }, x, y, tone) => {
    for (let a = 0; a < 6.28; a += 0.07) d(tone, x + 13 * Math.cos(a), y - 13 + 13 * Math.sin(a), 2, 2)
    for (let n = 0; n < 4; n++)
      for (let i = -12; i < 13; i++)
        d(tone, x + i * Math.cos(n * 0.785), y - 13 + i * Math.sin(n * 0.785))
  },
  // An umbrella, put up.
  216: ({ d }, x, y, tone, ground) => {
    for (let v = 0; v < 9; v++) d(tone, x - 2 - v * 1.7, y - 24 + v, 5 + v * 3.4)
    for (const u of [-10, 0, 10]) d(ground, x + u, y - 16, 5, 1)
    d(tone, x, y - 16, 2, 15)
    d(tone, x - 4, y - 2, 5, 2)
  },
  // Somebody's shell.
  227: ({ d }, x, y, tone) => {
    for (let a = 0; a < 17; a += 0.04)
      d(tone, x + (19 - a * 1.1) * Math.cos(a), y - 19 + (19 - a * 1.1) * Math.sin(a), 2, 2)
  },
  // One boot.
  6: ({ d }, x, y, tone, ground) => {
    d(tone, x - 8, y - 22, 10, 19)
    d(tone, x - 8, y - 7, 21, 7)
    d(ground, x - 8, y - 2, 21, 1)
    d(ground, x - 6, y - 19, 6, 1)
  },
  // A pot with a lid.
  17: ({ d, disk }, x, y, tone, ground) => {
    disk(tone, x, y - 8, 11, 8)
    d(ground, x - 9, y - 13, 18, 1)
    d(tone, x - 2, y - 19, 4, 3)
    for (let v = 0; v < 6; v++) d(tone, x + 10 + v, y - 7 - v, 4, 3)
    d(tone, x - 17, y - 13, 3, 9)
    d(tone, x - 17, y - 13, 7, 2)
    d(tone, x - 17, y - 5, 7, 2)
  },
}

const layers = [[1, 4], [2], [3], [1, 5], [2, 4]]

function buried(b, s) {
  const col = s.col - col0
  const paint =
    col < 44 || col > 204 ? strays[col] : relics[col < 100 ? col + 80 : col > 180 ? col - 80 : col]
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
buried.across = 3

function planted(b, s) {
  const col = s.col - col0
  // Only the hollow in the west lies deeper than the road.
  if (s.stuff !== natural || (s.row - row0 > under && col > 44) || !s.open(0, -1) || s.open(0, 0)) return
  plantAt(col)?.(b, s.x, Math.round(s.floor(8)) + 1)
}
planted.along = 5
planted.across = 3

const hanging = growth({ floor: turf, spikes: 0, roots: 0.1, stones: 0 })
/** Nothing hangs from what is alive, and nothing grows on what is wet. */
function grown(b, s, k, scene) {
  if (s.stuff === natural) hanging(b, s, k, scene)
}
grown.along = hanging.along
grown.across = hanging.across

export { buried, grown, planted }
