import { emit } from '../../../lighting/lights.js'
import { hand } from '../../kit/parts/loads/holders.js'
import { ink, paper, plaster, wood } from '../look/tones.js'
import { wet } from './line.js'
import { across, floorOf, isDry, isWet } from './sides.js'

// The chimney of the plaster library that stands in the sea where the front desk stands in the hall. What the
// one is to the tank the other is to the house: whatever goes down here comes down the hearth of the hall. But
// only while that hearth is dry; then it also draws, and one sees the smoke.
const R = Math.round
const hearth = 46
const swallows = 0.7

/** Whether the hearth of the hall burns well: the whole of it has to lie on the dry side. */
export const draws = (w) => isDry(w, across(hearth) + 7, floorOf(37))
const wanted = (load) => load.what === 'weight'

function take(it, w, load) {
  it.has = load
  it.for = 0
  load.gone = true
  w.noise('stone', it.x, it.y - 16)
}

// It fits, but down there is only water, and that wants out.
function spit(it, w, load) {
  load.gone = false
  hand(w, load, it.x, it.y - it.h)
  load.loose = 0
  load.vy = -150
  load.vx = 60
  w.noise('bubble', it.x, it.y - 16, { size: 2 })
  const colors = ['#d5f2dc', '#5fb3ae']
  w.puff({
    x: it.x,
    y: it.y - 18,
    vy: -80,
    spread: 40,
    wide: 8,
    count: 14,
    gravity: -30,
    size: 2,
    colors,
  })
}

const kind = {
  always: true,
  layer: 1,
  reach: 22,
  // Lower a stone by its string across open water. From below, the lip
  // of the chimney and the roof shut out the hook.
  toolPoint: (it) => ({ x: it.x, y: it.y - it.h - 1 }),
  acceptsTool: (it, w) => !it.has && w.carried && wanted(w.carried) &&
    w.hero.y - 19 <= it.y - it.h && isWet(w, it.x, it.y - 4),
  touchedBy: { bobbin: (it, w) => kind.use(it, w) },
  sign: { x: 0, y: -14 },
  start(it) {
    it.has = null
    it.for = 0
  },
  step(it, w, dt) {
    const { state } = it.land
    if (it.has) {
      it.for += dt
      if (it.for < swallows) return
      const load = it.has
      it.has = null
      if (draws(w) && state.hearth && !state.hearth.act) state.hearth.comes(w, load)
      else spit(it, w, load)
      return
    }
    // What is let go above it finds its way in by itself.
    const load = w.awake.find(
      (one) =>
        wanted(one) &&
        one !== w.carried &&
        one.loose > 0.4 && one.vy >= 0 &&
        Math.abs(one.x - it.x) < 7 &&
        Math.abs(one.y - it.y + it.h) < 2,
    )
    if (load && isWet(w, it.x, it.y - 4)) take(it, w, load)
  },
  prompt: () => null,
  wants: (it, w, load) => (!it.has && wanted(load) ? 'Drop' : null),
  use(it, w) {
    const load = w.carried
    w.carried = null
    take(it, w, load)
    return 'drop'
  },
  paint(it, b, w, t) {
    if (!draws(w)) return
    const { ctx, disk } = b
    const [x, y] = [R(it.x), R(it.y - it.h)]
    // Its smoke is slow, as everything down here.
    for (let n = 11; n >= 0; n--) {
      const u = n + (w.reduced ? 0.5 : (t * 0.8) % 1)
      const away = 1 + u * 0.35
      const drift = R(u * u * 0.32 + (w.reduced ? 0 : 1.4 * Math.sin(u * 1.1 - t * 0.7)) * away)
      ctx.globalAlpha = Math.max(0, 0.62 - u * 0.05)
      disk(plaster[3], x + drift, R(y - 3 - u * 8), R(3 + u * 0.55))
    }
    ctx.globalAlpha = 1
  },
}

export const chimney = (options) => ({ kind, w: 18, h: 18, page: wet, free: true, ...options })

// One of its windows, and what somebody sees who swims up to it: a hall with a desk, a hearth with a fire beside
// it, and at the end of the hall a thread of light that is always where the real one is.
const window = {
  layer: 1,
  paint(it, b, w) {
    const { d, ctx } = b
    const [x, y] = [R(it.x - 12), R(it.y - 31)]
    d(paper.face, x, y, 24, 29)
    d(paper.light, x, y, 24, 3)
    d(wood.light, x, y + 5, 24, 17)
    // Shelves, the way one draws them if there is little room.
    for (let v = 6; v < 20; v += 4) {
      d(wood.shade, x, y + v + 3, 24)
      for (let u = 0; u < 24; u += 2) d((u * 7 + v) % 5 < 2 ? wood.face : wood.gold, x + u, y + v, 1, 3)
    }
    d(wood.shade, x, y + 22, 24, 7)
    d(wood.gold, x, y + 22, 24)
    // The hearth, and what burns beside it.
    d(paper.shade, x + 6, y + 13, 7, 9)
    d(ink, x + 8, y + 16, 3, 6)
    if (isDry(w, across(hearth), floorOf(37))) {
      d('#ffda56', x + 4, y + 20, 1, 2)
      d('#ed903c', x + 5, y + 21)
    } else d('#5fb3ae', x + 8, y + 16, 3, 6)
    d(wood.shade, x + 15, y + 19, 7, 3)
    d(wood.rim, x + 15, y + 18, 7)
    // The thread, and behind it the water.
    const line = x + R(Math.max(0, Math.min(23, ((it.land.state.line - across(38)) / 320) * 24)))
    ctx.globalAlpha = 0.6
    d('#2f7f97', line, y, x + 24 - line, 22)
    ctx.globalAlpha = 1
    d('#ffffff', line, y, 1, 22)
    d(ink, x - 1, y - 1, 26, 1)
    d(ink, x - 1, y, 1, 29)
    d(ink, x + 24, y, 1, 29)
    emit(ctx, it.x, it.y - 16, 40, 0xffcc87, 0.4)
  },
}
export const smallHall = (options) => ({ kind: window, w: 24, h: 32, page: wet, free: true, ...options })
