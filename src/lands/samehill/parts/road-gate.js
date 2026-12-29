import { grass, wood } from '../look/colours.js'
import { still } from '../../kit/paint/decor.js'
import { touched } from '../puzzles/answer.js'
import { asked, isRight, righted, unrighted } from '../puzzles/as-it-was.js'
import { deed, thrice } from './thrice.js'

// A gate across the road, with no fence on either side of it. Open, its leaf stands along the road; shut, one
// sees it from its end, and it is two squares high.
const ink = '#11172f'
const R = Math.round
const [long, high] = [29, 30]
const swing = 0.5

const post = still(16, 44, (b, w, h) => {
  b.d(ink, 4, 2, 8, h)
  b.d(wood[2], 5, 3, 6, h)
  b.d(wood[3], 5, 3, 2, h)
  b.d(ink, 3, 1, 10, 4)
  b.d(wood[4], 4, 2, 8, 2)
  for (const v of [14, 30]) b.d(ink, 3, v, 4, 3)
  for (let n = 0; n < 7; n++) b.d(wood[1], 7 + b.rnd() * 3, 7 + b.rnd() * 34, 1, 4)
  b.d(grass[4], 2, h - 3, 3, 3)
  b.d(grass[3], 11, h - 5, 2, 5)
})

/** Shut, it comes towards us: the near end with its latch, and behind it, foreshortened, the bars. */
function shutLeaf(b, x, top, way) {
  const put = (tone, from, v, wide, tall) =>
    b.d(tone, way > 0 ? x + from : x - from - wide, top + v, wide, tall)
  for (const v of [1, 9, 17, 24]) {
    put(ink, -10, v - 1, 13, 5)
    put(wood[2], -9, v, 12, 3)
    put(v > 1 ? wood[3] : wood[4], -9, v, 12, 1)
  }
  put(ink, 1, -3, 9, high + 2)
  put(wood[3], 2, -2, 7, high)
  put(wood[2], 7, -2, 2, high)
  put(wood[4], 2, -2, 7, 1)
  for (const v of [2, 10, 18, 25]) put(wood[1], 3, v, 3, 1)
  put(ink, 1, 12, 9, 4)
  put(grass[5], 2, 13, 5, 1)
}

/** The leaf, `part` of it open: along the road one sees its bars, across it only its end. */
function leaf(b, x, y, part, way) {
  const wide = R(long * Math.sin((part * Math.PI) / 2))
  const top = y - high
  if (wide < 13) return shutLeaf(b, x, top, way)
  const left = way < 0 ? x - wide : x
  for (const v of [1, 9, 17, 24]) {
    b.d(ink, left, top + v - 1, wide, 5)
    b.d(wood[2], left, top + v, wide, 3)
    b.d(v > 1 ? wood[3] : wood[4], left, top + v, wide, 1)
  }
  // The brace, from the lower hinge to the far corner.
  for (let u = 3; u < wide - 3; u++) {
    const v = R(((high - 9) * (way < 0 ? wide - u : u)) / wide)
    b.d(ink, left + u, top + high - 7 - v, 2, 4)
    b.d(wood[3], left + u, top + high - 6 - v, 2, 2)
  }
  const end = way < 0 ? left - 2 : left + wide - 3
  b.d(ink, end - 1, top - 3, 7, high + 2)
  b.d(wood[2], end, top - 2, 5, high)
  b.d(wood[4], end, top - 2, 5, 1)
  b.d(wood[3], end, top - 2, 1, high)
}

const closed = (it) => it.open < 0.5
const inWay = (it, h) => Math.abs(h.x - it.x) < 15 && h.y > it.y - high && h.y < it.y + 20

export const isOpen = (it) => {
  if (asked(it)) return isRight(it.land, 'gate')
  return deed(it, 'open') ?? (it.shown !== 8 || isRight(it.land, 'gate'))
}

const kind = {
  layer: -2,
  reach: 16,
  touchedBy: { bobbin: true, key: true },
  start: (it) => (it.open = null),
  step(it, w, dt) {
    if (it.hill === null) return
    const goal = isOpen(it) ? 1 : 0
    if (it.open === null || it.was !== it.shown) it.open = goal
    it.was = it.shown
    if (it.open === goal) return
    // Never against her.
    if (!goal && it.open < 0.65 && inWay(it, w.hero)) return
    it.open = w.reduced
      ? goal
      : Math.max(0, Math.min(1, it.open + (Math.sign(goal - it.open) * dt) / swing))
    if (it.open === goal) w.call(goal ? 'knock' : 'clank', it.x, it.y - 20, it, 150)
  },
  box: (it) =>
    it.hill !== null && it.open !== null && closed(it)
      ? { left: R(it.x) - 4, right: R(it.x) + 4, top: it.y - high, bottom: it.y }
      : null,
  prompt: (it) => (it.hill === null ? null : isOpen(it) ? 'Shut' : 'Open'),
  use(it, w) {
    const open = !isOpen(it)
    if (!asked(it)) deed(it, 'open', open)
    else (open ? righted : unrighted)(it.land, w, 'gate', it)
    w.call('creak', it.x, it.y - 20, it, 180)
    touched(it.land, w, it)
    return 'operate'
  },
  paint(it, b) {
    if (it.hill === null || it.open === null) return
    const [x, y] = [R(it.x), R(it.y) + 1]
    // It opens towards the hill she has come from, in the fifth to the other side.
    const way = it.hill === 5 ? -1 : 1
    const ajar = it.open > 0.12
    if (ajar) leaf(b, x + way * 3, y - 2, it.open, way)
    post(b.ctx, x, y)
    if (!ajar) leaf(b, x, y - 2, 0, way)
  },
}

export const roadGate = thrice('gate', 170, 27, { kind, era: 'now', w: 14, h: high })
