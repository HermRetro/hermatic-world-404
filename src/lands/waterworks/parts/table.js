import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { brass, green } from '../pieces/metal.js'
import { controls, rows } from '../waters.js'
import { gesture, houseOf, markOf, work } from './house.js'
import { sign } from './signs.js'

// The whole works in brass and glass on one long table: four small vessels at the places of the real ones, with
// real water in them, and five wheels no larger than a finger. While its jar is dark they turn and turn nothing.
const R = Math.round
const [wide, tall] = [448, 58]
const top = 24
/** The vessels: left edge and width on the table, how high their foot stands above it, height of one mark. */
const glasses = {
  t: { x: 14, w: 78, up: 1, mark: 7 },
  b: { x: 104, w: 66, up: 13, mark: 7 },
  n: { x: 186, w: 122, up: 1, mark: 8 },
  w: { x: 324, w: 104, up: 1, mark: 7 },
}
const heightOf = (name) => (rows[name].length - 1) * glasses[name].mark + 4
/** In which order the wheels stand along the edge. */
const order = ['tap', 'screw', 'plug', 'sluice', 'pump']

const bench = still(wide, tall, ({ d }) => {
  const y = tall - top
  // Eight lion's feet.
  for (let n = 0; n < 8; n++) {
    const x = 8 + n * 61
    d(ink, x - 5, y + 8, 11, top - 8)
    d(brass.body, x - 4, y + 8, 9, top - 11)
    d(brass.light, x - 4, y + 8, 2, top - 11)
    d(ink, x - 7, tall - 5, 15, 5)
    d(brass.light, x - 6, tall - 4, 13, 4)
    for (const u of [-3, 1, 5]) d(ink, x + u, tall - 2, 1, 2)
  }
  d(ink, 0, y - 1, wide, 11)
  d('#5c2a3c', 1, y, wide - 2, 9)
  d('#a85c50', 1, y, wide - 2, 2)
  d('#ed965b', 1, y, wide - 2, 1)
  d('#3a1f33', 1, y + 7, wide - 2, 2)
  // The rock between the rooms is green cork.
  d(ink, 6, y - 6, wide - 12, 6)
  d(green.dark, 7, y - 5, wide - 14, 5)
  d(green.light, 7, y - 5, wide - 14, 1)
  const { b } = glasses
  d(ink, b.x + 4, y - b.up - 5, 4, b.up + 4)
  d(ink, b.x + b.w - 8, y - b.up - 5, 4, b.up + 4)
  d(brass.light, b.x + 5, y - b.up - 5, 2, b.up)
  d(brass.light, b.x + b.w - 7, y - b.up - 5, 2, b.up)
  // Thin tubes from one to the next.
  for (const [from, to, v] of [
    [92, 104, 15],
    [170, 186, 12],
    [308, 324, 8],
  ]) {
    // prettier-ignore
    d(ink, from, y - v - 1, to - from, 4)
    d('#7fb6c6', from, y - v, to - from, 2)
  }
})

function vessel(it, b, w, name, x, y) {
  const { d } = b
  const { x: left, w: across, up } = glasses[name]
  const [l, foot, high] = [x + left, y - up - 5, heightOf(name)]
  const { land } = it
  d('#0e2437', l, foot - high, across, high)
  // Small things in the right places: arches, the wheel, the round eye, a lit window as large as a crumb.
  if (name === 'n') {
    for (let n = 0; n < 4; n++) {
      d('#1f3f58', l + 6 + n * 30, foot - high + 6, 22, high - 6)
      d('#0e2437', l + 9 + n * 30, foot - high + 9, 16, high - 9)
    }
    d('#a85c50', l + 88, foot - 10, 9, 9)
    d('#0e2437', l + 90, foot - 8, 5, 5)
    d('#6d8799', l + 58, foot - 16, 2, 16)
    d('#ed965b', l + 54, foot - 21, 10, 6)
  }
  if (name === 'w') {
    d('#7a4348', l + 40, foot - 9, 14, 8)
    d('#ffcc87', l + 45, foot - 7, 3, 3)
    d('#ed965b', l + 86, foot - high, 1, high)
  }
  if (name === 't') for (const u of [12, 30, 47]) d('#163a48', l + u, foot - 7, 9, 7)
  if (name === 'b') d('#c57351', l + 8, foot - high - 3, 18, 1)
  const level = R(markOf(land, name) * glasses[name].mark)
  if (level > 0) {
    d('#1c5f80', l, foot - level, across, level)
    d('#2f7f97', l, foot - level, across, Math.min(3, level))
    d('#a5f3ee', l, foot - level, across, 1)
  }
  if (land.kept.newt === name) newt(b, w, l + 14, foot - 4, across - 40)
  d('#d8f4ff', l + 2, foot - high + 2, 1, high - 5)
  d('#7fb6c6', l - 1, foot - high, 1, high)
  d('#7fb6c6', l + across, foot - high, 1, high)
  d('#7a4348', l - 2, foot - 1, across + 4, 2)
  d('#ed965b', l - 2, foot - 1, across + 4, 1)
}

/** Something is in the little water, too. */
function newt(b, w, x, y, room) {
  const u = w.reduced ? 0.4 : 0.5 + 0.5 * Math.sin(w.time * 0.23)
  const at = x + R(u * room)
  const dir = Math.cos(w.time * 0.23) > 0 ? 1 : -1
  for (let n = 0; n < 16; n++) {
    const v = R(1.2 * Math.sin(n * 0.7 + (w.reduced ? 0 : w.time * 3)))
    b.d(n < 9 ? '#0b1f2c' : '#143140', at - dir * n, y + v, 1, n < 9 ? 3 : 2)
  }
}

const kind = {
  layer: -2,
  paint(it, b, w) {
    const [x, y] = [R(it.x - wide / 2), R(it.y) - top]
    bench(b.ctx, it.x, it.y)
    for (const name of ['t', 'b', 'n', 'w']) vessel(it, b, w, name, x, y)
    // One long pane over all of it.
    b.d('#4f7f92', x + 4, y - 37, wide - 8, 1)
    for (const u of [4, wide - 5]) b.d('#4f7f92', x + u, y - 37, 1, 32)
    for (const u of [40, 214, 350]) b.d('#9fd3dc', x + u, y - 37, 22, 1)
  },
}

const small = {
  touchedBy: {key:true,bobbin:true},
  layer: -1,
  reach: 12,
  start(it) {
    it.turned = 0
    it.at = -9
  },
  prompt: () => 'Turn',
  use(it, w) {
    it.at = w.time
    if (!w.on(it.land, 'jar-table')) {
      // It turns, and nothing turns with it.
      it.idle = true
      w.noise('ratchet', it.x, it.y - 14, { soft: true })
      return 'locked'
    }
    it.idle = false
    const how = work(w, it.land, it.moves)
    w.noise(how === 'turns' ? 'key-ratchet' : 'key-knock', it.x, it.y - 14)
    // The large one answers from far away.
    if (how === 'turns') w.noise('gears', it.x - 180, it.y + 120, { soft: true })
    return how === 'turns' ? 'operate' : 'locked'
  },
  step(it, w) {
    const { busy } = houseOf(it.land)
    const age = w.time - it.at
    if (busy?.control === it.moves && busy.flows === null) it.turned = (w.time - busy.at) / gesture
    else if (it.idle && age < 0.8) it.turned = Math.sin(age * 4) * 0.5
    else it.turned = age < 0.3 && !it.idle ? 0.2 * Math.sin((age / 0.3) * Math.PI) : 0
  },
  paint(it, b, w) {
    const { d, disk } = b
    const [x, y] = [R(it.x), R(it.y) - 13]
    const live = w.on(it.land, 'jar-table')
    const [from, to] = controls[it.moves]
    // A spindle joins the handle to the underside of the model.
    d(ink,x-4,y-14,9,10)
    d(brass.dark,x-3,y-13,7,9)
    d(brass.light,x-2,y-13,2,8)
    // Its plate says from where to where.
    d(ink, x - 20, y - 6, 41, 13)
    d('#163a48', x - 19, y - 5, 39, 11)
    d(brass.light, x - 19, y - 5, 39, 1)
    const tone = live ? '#ffcc87' : '#a85c50'
    sign(b, from, x - 18, y - 3, tone)
    sign(b, to, x + 10, y - 3, tone)
    disk(ink, x, y, 7)
    disk(live ? brass.rim : brass.light, x, y, 6)
    disk('#163a48', x, y, 4)
    const a = it.turned * 2 * Math.PI
    for (const n of [0, 1, 2]) {
      const [u, v] = [Math.cos(a + (n * Math.PI) / 3) * 4, Math.sin(a + (n * Math.PI) / 3) * 4]
      b.line(live ? brass.rim : brass.light, x - u, y - v, x + u, y + v, 1)
    }
    disk(live ? '#fff3bb' : '#ed965b', x, y, 1)
  },
}

/** The long table, its square under its middle. */
export const table = (more = {}) => ({ kind, id: 'table', w: wide, h: tall, ...more })
/** Its five wheels from left to right. */
export const wheels = order.map((moves) => ({ kind: small, id: 'small-' + moves, moves, w: 20, h: 26 }))
