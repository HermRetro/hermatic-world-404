import { ink } from '../../../art/brush.js'
import { shiftY } from '../../kit/body.js'
import { still } from '../../kit/paint/decor.js'
import { clamp } from '@hermretro/hermatic-engine/core/math'
import { size } from '../../kit/tiles.js'
import { leadTo, lineAt, limits, takeIn } from './line.js'

// An iron stand with a wooden reel. Its thread runs up through the roof to the line, wherever that is, so the
// line can be wound from every storey. A tap moves it by exactly one square; held, it gathers speed.
const R = Math.round
const slow = 3 * size
const fast = 10 * size
const gather = 2
const stride = 4 * size
const sight = 18 * size

const stand = still(34, 44, ({ d, disk, line }) => {
  // Feet, post and the arms that hold the reel.
  line(ink, 4, 42, 15, 26, 4)
  line(ink, 27, 42, 17, 26, 4)
  line('#694459', 5, 42, 15, 27, 2)
  line('#694459', 28, 42, 18, 27, 2)
  d(ink, 2, 41, 9, 3)
  d(ink, 24, 41, 9, 3)
  d('#bf7161', 3, 41, 6, 1)
  d('#bf7161', 25, 41, 6, 1)
  // The reel, seen from the side: two discs and the thread between them.
  disk(ink, 17, 18, 14)
  disk('#73463f', 17, 18, 13)
  disk('#a8714f', 16, 17, 12)
  disk('#73463f', 17, 18, 11)
  disk(ink, 17, 18, 9)
  disk('#e8cf98', 17, 18, 8)
  disk('#d6a066', 18, 19, 7)
  for (let n = 0; n < 4; n++) d('#a8714f', 11 + n * 3, 13, 1, 11)
  disk(ink, 17, 18, 3)
})

function wind(it, w, h, input, dt) {
  const { land } = it
  const { state } = land
  const way = Number(!!input.right) - Number(!!input.left)
  if (input.jump || input.drop || Math.abs(h.x - it.x) > 30) return void (h.hold = null)
  h.dir = it.x < h.x ? -1 : 1
  h.vx = 0
  // She stands at it also where it is sea.
  h.vy = clamp(h.vy + 900 * dt, 0, 240)
  const support = shiftY(w, h, h.vy * dt)
  if (support) {
    h.ground = support
    h.vy = 0
  }
  if (way && way !== it.way) {
    it.run = 0
    it.owed = 0
    // One tap is one square, however short it was.
    it.goal = clamp(R((state.line - land.left) / size) + way, ...limits(w, land))
  }
  if (way !== it.way) it.snagged = 0
  it.way = way
  if (way) {
    it.run += dt
    const pace = slow + (fast - slow) * clamp((it.run - 0.33) / gather, 0, 1)
    it.owed += pace * dt
  } else if (it.goal === null) return
  else it.owed += slow * dt
  const goal = way && it.run > size / slow ? null : lineAt(land, it.goal)
  if (way && goal === null) it.goal = null
  // With reduced motion it goes in plain cuts of four squares.
  if (w.reduced && it.owed < stride && way && goal === null) return
  const px = Math.floor(it.owed)
  if (!px) return
  it.owed -= px
  const to = goal === null ? state.line + way * px : state.line + clamp(goal - state.line, -px, px)
  const before = state.line
  const went = leadTo(w, land, to)
  if (state.line === before && !went) {
    if (!it.snagged && it.told + 0.5 < w.time) {
      it.snagged = 1
      it.told = w.time
      w.noise('line-twang', it.x, it.y - 24)
    }
  } else if (Math.floor(before / size) !== Math.floor(state.line / size))
    w.noise('ratchet', it.x, it.y - 24)
  if (state.line !== before) {
    it.snagged = 0
    // Mostly the line is far away. Once for every time she takes hold, one sees what it is that moves.
    if (!it.looked && Math.abs(state.line - it.x) > sight) w.glance(state.line, it.y - 24, 1.5)
    it.looked = true
    const speed = Math.min(1, Math.abs(state.line - before) / dt / fast)
    w.hold('thread', { id: it.name, x: it.x, y: it.y - 24, pitch: -4 + 5 * speed, gain: 0.32 })
  }
  it.turn += (state.line - before) / 90
  h.hold.turn = it.turn
  if (goal !== null && state.line === goal) it.goal = way ? it.goal : null
}

const kind = {
  both: true,
  reach: 17,
  toolPoint: (it) => ({ x: it.x, y: it.y - 26 }),
  touchedBy: { bobbin: takeIn, key: takeIn },
  acceptsTool: (it, w) => !w.hero.hold,
  start(it) {
    it.turn = it.run = it.owed = 0
    it.way = 0
    it.told = -9
    it.snagged = 0
    it.goal = null
  },
  prompt: (it, w) => (w.hero.hold ? null : 'Wind'),
  use(it, w, h) {
    it.way = it.run = it.owed = 0
    it.goal = null
    it.looked = false
    h.vx = 0
    h.hold = {
      kind: 'spool',
      stance: 'crank',
      turn: it.turn,
      step: (her, input, dt) => wind(it, w, her, input, dt),
    }
    return 'operate'
  },
  paint(it, b, w) {
    const { d, line } = b
    const { x, y } = it
    // The thread to the roof, taut while it is wound.
    let top = y - 40
    while (top > y - 640 && !w.plane.filled(R(x), top - size, top)) top -= size
    // The rock rolls, so the last square is looked at line by line.
    for (let n = 0; n < size && !w.plane.filled(R(x), top - 1, top); n++) top--
    d('#8a6a62', x, top, 1, y - 38 - top)
    d(ink, x - 3, top, 7, 4)
    d('#d6a066', x - 2, top, 5, 2)
    stand(b.ctx, x, y)
    // The handle goes round with it.
    const a = it.turn * 2 * Math.PI
    const [u, v] = [R(9 * Math.cos(a)), R(9 * Math.sin(a))]
    line(ink, x - 1, y - 27, x - 1 + u, y - 27 + v, 3)
    line('#ffcc87', x, y - 26, x + u, y - 26 + v, 1)
    d('#ffcc87', x + u - 1, y - 27 + v, 3, 3)
    // A brass arrow says which way the line is.
    const way = Math.sign(it.land.state.line - x) || 1
    d(ink, x - 7, y - 50, 15, 5)
    d('#d6a066', x - 6, y - 49, 13, 3)
    for (let n = 0; n < 4; n++) d('#ffcc87', x + way * (7 - n), y - 48 - n, 1, 2 * n + 1)
  },
}

/** Its square is where it stands; a column beside it has to be free on both sides of the land. */
export const spool = (options) => ({ kind, w: 26, h: 44, ...options })
