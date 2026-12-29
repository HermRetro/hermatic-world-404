import { ink, peach, cream } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { lantern } from '../../kit/parts/loads/lantern.js'
import { entrust, holderOf, release } from '../../kit/parts/loads/load.js'

// No lantern of this land can be lost. Each has an iron crook to hang on, with a small bell under its foot
// plate: rung while the hook is empty, it brings the lantern back, burning, and whoever sits on it as well.
const R = Math.round
const hangs = 15
const calls = 0.5
const iron = ['#343c58', '#4f5a72', '#8da0c0']

const crook = still(40, 48, ({ d }) => {
  // The post on its foot.
  d(ink, 5, 44, 15, 4)
  d(iron[1], 6, 45, 13, 2)
  d(iron[2], 6, 45, 9, 1)
  d(ink, 10, 4, 5, 41)
  d(iron[1], 11, 5, 3, 40)
  d(iron[2], 11, 5, 1, 39)
  // Bent over to where the lantern hangs, and up again at its end.
  d(ink, 11, 1, 18, 5)
  d(iron[1], 12, 2, 16, 3)
  d(iron[2], 13, 2, 13, 1)
  d(ink, 24, 4, 5, 9)
  d(iron[1], 25, 4, 3, 7)
  d(iron[2], 25, 4, 1, 6)
  d(ink, 20, 10, 8, 5)
  d(iron[1], 21, 11, 6, 3)
  d(iron[2], 21, 10, 1, 3)
  // A stay, and the plate the bell hangs from.
  for (let n = 0; n < 6; n++) d(ink, 14 + n, 11 - n, 2, 2)
  d(ink, 1, 20, 11, 4)
  d(iron[1], 2, 21, 9, 2)
})

function bell(b, x, y, lean) {
  b.d(ink, x - 1, y - 1, 2, 3)
  for (const [v, half] of [
    [1, 2],
    [2, 2],
    [3, 3],
    [4, 3],
    [5, 4],
    [6, 5],
  ]) {
    const u = x + R((lean * v) / 6)
    b.d(ink, u - half - 1, y + v, 2 * half + 2)
    b.d('#c98446', u - half, y + v, 2 * half)
    b.d(peach, u - half, y + v, Math.max(1, half - 1))
  }
  b.d(ink, x + lean - 6, y + 7, 12)
  b.d(cream, x + lean * 2 - 1, y + 8, 2, 2)
}

const kind = {
  reach: 13,
  touchedBy: { fork: true, bobbin: true },
  acceptsTool: (it, w) => !w.carried && !it.has && w.time - it.rung >= 1,
  toolPoint: (it) => ({ x: it.x - 14, y: it.y - 23 }),
  layer: -1,
  sign: { x: 0, y: -12 },
  start(it, w) {
    it.has = null
    it.rung = -9
    it.due = false
    it.lamp = it.land.things.find((one) => one.name === it.hangs)
    if (it.lamp && !it.lamp.gone && !holderOf(it.lamp)) bring(it, w)
  },
  // It hangs at the end of the crook, clear of the ground.
  seat: (it) => [R(it.x) + 4, R(it.y) - hangs],
  step(it, w) {
    const { lamp } = it
    if (it.has || !lamp || lamp.gone) return
    // It was left somewhere and has gone home while nobody looked.
    if (lamp.home && w.carried !== lamp && !holderOf(lamp)) return bring(it, w)
    if (!it.due || w.time - it.rung < calls) return
    it.due = false
    if (w.carried === lamp) return
    glitter(w, lamp)
    release(w, lamp)
    lamp.lit = true
    lamp.pose = 0
    bring(it, w)
    glitter(w, lamp)
  },
  prompt: (it) => (it.has ? null : 'Ring'),
  wants: (it, w, load) => (!it.has && load === it.lamp ? 'Hang' : null),
  use(it, w) {
    if (w.carried) {
      w.carried = null
      bring(it, w)
      w.noise('iron', it.x, it.y - 30, { soft: true })
      return 'operate'
    }
    if (w.time - it.rung < 1) return null
    it.rung = w.time
    // What a puzzle holds on to stays there. The bell rings all the same.
    it.due = !holderOf(it.lamp)?.kind.keeps
    w.call('bell', it.x - 10, it.y - 20, it, 200, { sound: 'girl-bell' })
    return 'operate'
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    crook(b.ctx, x, y)
    const since = w.time - it.rung
    const swing = w.reduced || since > 1.4 ? 0 : R(Math.sin(since * 22) * 3 * (1 - since / 1.4))
    bell(b, x - 14, y - 25, swing)
  },
}

function bring(it, w) {
  const { lamp } = it
  lamp.home = false
  entrust(w, lamp, it)
  lamp.slipX = lamp.slipY = 0
}

const glitter = (w, { x, y }) =>
  w.puff({ x, y: y - 6, count: 7, spread: 24, vy: -20, colors: [cream, peach], glow: true })

/** The lantern a hook of this land belongs to, or null. */
export const hookOf = (it) => {
  const holder = holderOf(it)
  return holder?.kind === kind ? holder : null
}

/**
 * A lantern on its crook: two things for one square.
 *
 * - `windy` nobody can sit on the lantern while it hangs there: see `parts/moths.js`
 *
 * @param {{ id: string, windy?: boolean }} options
 */
export const hungLantern = ({ id, windy = false }) => [
  lantern({
    id,
    start(it) {
      it.lit = true
      it.pose = 0
      it.home = true
    },
  }),
  { kind, id: id + '-hook', hangs: id, windy, w: 22, h: 46 },
]
