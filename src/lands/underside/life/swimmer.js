import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { keyhole } from '../../kit/parts/instruments/index.js'
import { upended } from '../../kit/parts/loads/side.js'
import { size } from '../../kit/tiles.js'
import { find } from '../parts/find.js'
import { brass, cream, glass, rose } from './tones.js'

// A swimmer of tin with a hole for a butterfly in her back. Wound up she swims across the pond, through it, across
// it again on its other side and home, for as long as the spring lasts. The ducks have never seen anything like it.
const R = Math.round
const seconds = 40
const round = 13
const land = { at: [1200, 2564] }

/** Where she is `u` of her round, from 0 to 1: how far across the pond, on which side of it, and going which way. */
function lap(u) {
  if (u < 0.42) return { across: u / 0.42, below: false, way: 1 }
  if (u < 0.5) return { across: 1, deep: (u - 0.42) / 0.08, below: false, way: 1 }
  if (u < 0.92) return { across: 1 - (u - 0.5) / 0.42, below: true, way: -1 }
  return { across: 0, deep: 1 - (u - 0.92) / 0.08, below: false, way: -1 }
}

const kind = {
  layer: 6,
  always: true,
  start: (it) => Object.assign(it, { clock: 0, swims: false, turned: false }),
  step(it, w, dt) {
    const hole = (it.hole ??= find(it, 'swimmer-key'))
    const runs = hole.runs
    // Whatever the spring says, she finishes her round.
    if (!runs && !it.swims) return
    if (!it.swims) {
      it.swims = true
      it.clock = 0
      w.noise('splash', it.x, it.skins[0], { volume: 0.5 })
    }
    const before = Math.floor(it.clock / round)
    const half = it.clock % round < round / 2
    it.clock += dt
    if (half && it.clock % round >= round / 2) {
      w.noise('splash', it.x, it.skins[1], { volume: 0.4 })
      // The ducks have seen how it is done.
      if (!w.on(it.land, 'swimmer')) w.set(it.land, 'swimmer', true, true)
    }
    if (Math.floor(it.clock / round) > before && !runs) {
      it.swims = false
      it.x = it.homeX
      it.y = it.homeY
      it.turned = false
      return
    }
    const at = lap((it.clock % round) / round)
    it.way = at.way
    it.x = it.bank[1] - (it.bank[1] - it.bank[0]) * at.across
    const skin =
      at.deep === undefined
        ? it.skins[at.below ? 1 : 0]
        : it.skins[0] + (it.skins[1] - it.skins[0]) * at.deep
    it.turned = at.below
    it.y = R(skin) + (at.below ? 10 : 2)
  },
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    if (!it.swims) return resting(b, x, y)
    const s = -it.way
    const stroke = w.reduced ? 1 : Math.floor(t * 4) % 4
    const draw = () => {
      b.d(ink, x - 10, y - 8, 19, 7)
      b.d(rose[1], x - 9, y - 7, 14, 5)
      b.d(brass[3], x - 9, y - 7, 14, 1)
      b.d(ink, x + s * 10 - 4, y - 11, 8, 8)
      b.d(cream, x + s * 10 - 3, y - 8, 6, 4)
      b.d(glass[2], x + s * 10 - 3, y - 10, 6, 2)
      // One arm after the other, as the spring lets them go.
      const [u, v] = [
        [13, -3],
        [6, -14],
        [-3, -12],
        [-8, -3],
      ][stroke]
      b.d(ink, x + s * u - 1, y + v - 1, 5, 4)
      b.d(brass[2], x + s * u, y + v, 3, 2)
    }
    if (it.turned) upended({ y, h: 12 }, b, draw)
    else draw()
    emit(b.ctx, x, y - 5, 16, 0xffcc87, 0.3)
  },
}

// On her stomach at the edge, arms ahead, as they put her down.
function resting(b, x, y) {
  b.d(ink, x - 12, y - 9, 24, 9)
  b.d(rose[1], x - 7, y - 8, 17, 6)
  b.d(brass[3], x - 7, y - 8, 17, 1)
  for (const u of [-3, 1, 5]) b.d(cream, x + u, y - 7, 1, 5)
  b.d(ink, x - 15, y - 13, 9, 10)
  b.d(cream, x - 14, y - 9, 7, 5)
  b.d(glass[2], x - 14, y - 12, 7, 3)
  b.d(ink, x - 12, y - 8, 1, 2)
  b.d(ink, x - 21, y - 4, 9, 4)
  b.d(brass[2], x - 20, y - 3, 8, 2)
  b.d(brass[2], x + 10, y - 3, 6, 2)
}

/** On the bank at column `col`, beside the pond from column `from` to `to`; `rows` its first and the first below. */
export const swimmer = ({ col, floor, from, to, rows }) => [
  {
    id: 'tin-swimmer',
    kind,
    x: land.at[0] + (col + 0.5) * size,
    y: land.at[1] + floor * size,
    bank: [land.at[0] + from * size + 14, land.at[0] + (to + 1) * size - 14],
    skins: rows.map((row) => land.at[1] + row * size),
    w: 30,
    h: 13,
  },
  {
    ...keyhole({ seconds, again: false }),
    id: 'swimmer-key',
    x: land.at[0] + (col + 0.5) * size + 3,
    y: land.at[1] + floor * size - 7,
  },
]
