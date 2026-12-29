import { emit } from '../../../lighting/lights.js'
import { act } from '../../kit/stance.js'
import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { socket } from '../../kit/parts/sockets/socket.js'
import { jack } from '../../kit/parts/sockets/flow.js'
import { socketAt } from '../../kit/parts/sockets/looks.js'
import { brass } from '../pieces/metal.js'
import { pinned } from './house.js'

// Three pots of brass and glass are let into the walls beside three of the waters, and one eel goes from one to
// the other: awake it goes to where the water comes from, asleep along with it. It gives current while it
// sleeps and only then holds still enough for a plug. It sleeps when somebody sits beside it for a while, and
// wakes from whatever is loud.
const R = Math.round
const [wide, tall] = [46, 50]
const mouth = [0, -41]
const lulls = 1.5
const near = 74
const loud = 160
const waking = new Set([
  'thud',
  'crack',
  'roar',
  'pop',
  'land',
  'bell',
  'knock',
  'whistle',
  'splash',
  'clank',
])

const vat = still(wide, tall, (b) => {
  const { d, disk } = b
  const c = wide / 2
  // A niche of tiles, and in it a belly of glass between two rings of brass.
  d(ink, 1, 3, wide - 2, tall - 3)
  d('#0a1a26', 3, 5, wide - 6, tall - 7)
  disk(ink, c, 30, 20, 17)
  disk('#0e2c4a', c, 30, 18, 15)
  disk('#17486a', c, 26, 17, 10)
  d(ink, 3, tall - 7, wide - 6, 7)
  d(brass.body, 4, tall - 6, wide - 8, 6)
  d(brass.rim, 4, tall - 6, wide - 8, 1)
  d(ink, c - 13, 9, 26, 9)
  d(brass.light, c - 12, 10, 24, 7)
  d(brass.rim, c - 12, 10, 24, 2)
  d(brass.dark, c - 12, 15, 24, 2)
  d(ink, c - 9, 2, 18, 9)
  d(brass.body, c - 8, 3, 16, 8)
  d(brass.rim, c - 8, 3, 16, 1)
  // What it does is engraved on its foot: arrows one way, a small wavy line the other.
  for (const u of [8, 16, 24, 32]) {
    d('#ffcc87', u, tall - 3, 5, 1)
    d('#ffcc87', u + 3, tall - 4, 1, 3)
  }
})

/** The eel in the glass: `turn` is how far round it has swum, `rest` 1 when it lies on the bottom. */
function eel({ d }, x, y, turn, rest, glow) {
  const [back, belly] = glow > 0.5 ? ['#93cbb9', '#fff3bb'] : ['#3f8f86', '#d9f7c4']
  for (let n = 25; n >= 0; n--) {
    const a = turn - n * 0.17
    const swim = [Math.cos(a) * 13, Math.sin(a) * 8 + Math.sin(a * 2.3) * 1.6]
    const lie = [Math.cos(a * 0.9) * (12 - n * 0.12), 8 - n * 0.09 + Math.sin(a) * 1.4]
    const u = R(x + swim[0] * (1 - rest) + lie[0] * rest)
    const v = R(y + swim[1] * (1 - rest) + lie[1] * rest)
    const thick = n < 5 ? 4 : n < 18 ? 3 : 2
    d('#0b1f2c', u - 1, v - 1, thick + 1, thick + 1)
    d(back, u, v, thick - 1, thick - 1)
    if (n % 2 === 0) d(belly, u, v + thick - 2, 2, 1)
    if (n === 0) d(rest > 0.6 ? '#0b1f2c' : '#fff3bb', u + 1, v, rest > 0.6 ? 2 : 1, 1)
  }
}

const look = {
  w: wide,
  h: tall,
  mouth,
  word: 'Knock',
  tap: () => 'operate',
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    vat(b.ctx, x, y)
    // Two loose pins lie apart on the glass when the plug reaches an empty pot.
    if (it.here < 0.05 && w.gear.tools.cable.holds(it)) {
      for (const side of [-1,1]) {
        b.d('#ffcc87', x+(side < 0 ? -12:4), y-22,9,2)
        b.d('#fff3bb', x+side*4-1,y-23,3,4)
      }
    }
    if (it.here > 0.05) {
      const glow = it.charge === 'power' ? 0.65 + 0.35 * (w.reduced ? 1 : Math.sin(w.time * 1.7)) : 0
      eel(b, x - 1, y - 21, it.turn, it.rest, glow)
      if (it.rest > 0.5) emit(b.ctx, x, y - 18, 30, undefined, 0.35 + 0.4 * glow)
    } else if (it.stirred > 0)
      // It has just gone: only the water still turns.
      for (let n = 0; n < 5; n++)
        b.d('#5fb7c6', x - 10 + n * 5, y - 20 + R(4 * Math.sin(it.turn + n)), 3, 1)
    b.d('#7fb6c6', x - 13, y - 29, 1, 9)
    b.d('#d8f4ff', x - 14, y - 26, 1, 5)
    if (it.calm > 0.2 && it.rest < 0.6) breath(b, x + 14, y - 34, it.calm / lulls)
    if (it.rest > 0.6) doze(b, it, w, x, y)
    socketAt(b, it, w)
  },
}

// While she sits with it, a ring round the glass closes.
function breath(b, x, y, part) {
  for (let n = 0; n < 3; n++) if (part > n / 3) b.d('#d9f7c4', x + n * 4, y - n * 3, 2 + n, 2)
}
function doze(b, it, w, x, y) {
  const u = w.reduced ? 0.4 : (w.time * 0.35) % 1
  b.d('#d9f7c4', x + 9 + R(2 * Math.sin(u * 6)), y - 24 - R(u * 9), 2, 2)
}

const isIn = (it) => it.land.kept.eel === it.of

const kind = {
  ...jack,
  touchedBy: { ...jack.touchedBy,
    // The fork can settle it at a distance. A loud sound still wakes it.
    fork(it,w) {
      it.hums=w.time+2
      return 'operate'
    },
    bobbin(it,w) {
      w.call('knock',it.x,it.y-20,it,120)
      return 'operate'
    },
  },
  acceptsTool: (it,w,tool) => tool === 'cable' || isIn(it),
  always: true,
  layer: -2,
  start(it, w) {
    jack.start(it)
    it.here = isIn(it) ? 1 : 0
    it.rest = it.here && it.land.kept.asleep ? 1 : 0
    it.calm = it.stirred = 0
  },
  prompt(it, w) {
    const { cable } = w.gear.tools
    return cable.offer(it, w.hero) ?? (isIn(it) ? 'Knock' : null)
  },
  use(it, w, h) {
    const { cable } = w.gear.tools
    const { kept } = it.land
    if (cable.offer(it, h) && (!isIn(it) || kept.asleep || cable.holds(it))) return cable.plug(it, h)
    if (!isIn(it)) return 'locked'
    if (!cable.offer(it, h)) {
      w.noise('glass-tap', it.x, it.y - 24)
      wake(it, w)
      return 'operate'
    }
    // Awake it does not hold still for that.
    w.noise('spark', it.x, it.y - 40)
    w.puff({ x: it.x, y: it.y - 40, count: 9, spread: 90, life: 0.35, colors: ['#fff3bb', '#d9f7c4'] })
    act(h, 'startle')
    it.dart = 1
    return 'locked'
  },
  hear(it, w, call) {
    if (!waking.has(call.name) || !isIn(it)) return
    if (Math.hypot(call.x - it.x, call.y - it.y) < loud) {
      it.hums=0
      wake(it,w)
    }
  },
  step(it, w, dt) {
    jack.step(it, w, dt)
    const { kept } = it.land
    const h = w.hero
    const inside = isIn(it) && !(it.land.state.moving && it.land.state.late?.marks.eel !== kept.eel)
    if (inside && it.here < 0.05) {
      w.noise('splash', it.x, it.y - 20, { soft: true })
      it.stirred = 0
    } else if (!inside && it.here > 0.95) {
      w.noise('slither', it.x, it.y - 20)
      it.stirred = 2
    }
    it.here += (Number(inside) - it.here) * Math.min(1, dt * 9)
    it.stirred = Math.max(0, it.stirred - dt)
    const beside = Math.abs(h.x - it.x) < near && Math.abs(h.y - it.y) < 40
    if (inside && !kept.asleep) {
      it.calm = (beside && h.sit > 0.05) || it.hums>w.time ? it.calm + dt : Math.max(0, it.calm - 2 * dt)
      if (it.calm >= lulls) {
        kept.asleep = true
        it.calm = 0
        w.noise('sigh', it.x, it.y - 20)
      }
    } else it.calm = 0
    const goal = inside && kept.asleep ? 1 : 0
    it.rest += (goal - it.rest) * Math.min(1, dt * 3)
    it.dart = Math.max(0, (it.dart ?? 0) - dt)
    const pace = goal ? 0.15 : beside && h.sit > 0 ? 1.2 : 2 + it.dart * 9
    if (!w.reduced || !goal) it.turn += dt * pace * (w.reduced ? 0.4 : 1)
  },
}

function wake(it, w) {
  const { kept } = it.land
  // With a plug in its collar it dreams on.
  if (!kept.asleep || pinned(w, it.land)) {
    it.dart = 1
    return
  }
  w.noise('slither', it.x, it.y - 20, { duration: 0.48, volume: 0.7 })
  kept.asleep = false
  it.dart = 1
  w.puff({
    x: it.x,
    y: it.y - 30,
    count: 5,
    spread: 30,
    vy: -30,
    life: 0.4,
    colors: ['#d9f7c4', '#a5f3ee'],
  })
}

/** A pot beside one of the waters, `of` b, n or w. */
export const pot = (of, more = {}) => ({
  ...socket({ gives: 'power', when: (w, it) => isIn(it) && it.land.kept.asleep, ...more }),
  kind,
  look,
  mouth,
  w: 24,
  h: tall,
  of,
})
