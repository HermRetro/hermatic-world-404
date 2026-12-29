import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { decor } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { loanOf } from '../../kit/parts/loads/lent.js'
import { rest } from '../../kit/parts/loads/rest.js'
import { spring } from '../../kit/parts/movers/machinery.js'
import { channelOf, tune } from '../channels.js'
import { programmes } from '../rooms/programmed.js'

// Four holes in brass that want a valve each. A valve stays on the programme it was put in on, like everything else
// here, so there are sixteen places behind the four holes. The four small windows under a hole say on which programme
// something is in it.
const R = Math.round
const [wide, tall] = [114, 74]
/** Middle of a hole, counted from the middle of the panel. */
const across = (n) => -43 + n * 24
// Between the set and the door of the mast.
const aside = -2
const waist = 26
const lingers = 1.2

const sent = (w, it) => w.on(it.land, 'carrier')

// The lid over a hole trembles while the reception slips: nothing goes in.
function shiver(it, w) {
  it.shiver = 0.5
  w.noise('clack', it.x, it.y)
  return 'locked'
}

/** One hole on one channel, `hole` 0 to 3 and `channel` 1 to 4. */
export function socket({ hole, channel, ...more }) {
  const base = rest({ takes: 'valve', sets: undefined, keep: true, back: true })
  const { kind } = base
  return {
    ...base,
    id: `socket-${hole}-${channel}`,
    hole,
    channel,
    page: programmes[channel - 1],
    dx: aside + across(hole),
    free: true,
    w: 14,
    h: 44,
    ...more,
    kind: {
      ...kind,
      layer: 0,
      reach: 11,
      start(it, w) {
        kind.start(it)
        it.shiver = 0
      },
      step(it, w, dt) {
        it.shiver = Math.max(0, it.shiver - dt)
        // Once the mast sends they belong to it, and the panel paints them on every channel.
        if (sent(w, it)) return void (it.has && w.remove(it.has))
        kind.step(it, w)
      },
      seat: (it) => [R(it.x), R(it.y) - waist],
      prompt: (it, w) => (sent(w, it) ? null : kind.prompt(it)),
      wants: (it, w, one) => (sent(w, it) ? null : kind.wants(it, w, one)),
      use(it, w) {
        if (it.land.state.slip) return shiver(it, w)
        const puts = !!w.carried
        kind.use(it, w)
        if (puts) w.noise('plug', it.x, it.y - waist)
        // The first one is enough to wake the cage of the mast.
        if (puts && !w.on(it.land, 'cage')) {
          w.set(it.land, 'cage', true, true)
          // Only a sound: the starlings would mind a real bell.
          w.noise('bell', it.x + 150, it.y - 40)
        }
        return 'operate'
      },
      paint() {},
    },
  }
}

const socketsOf = (land) => land.things.filter((it) => it.hole !== undefined && it.channel !== undefined)

const board = decor({
  w: wide,
  h: tall,
  paint({ d, disk, line }) {
    for (const x of [6, wide - 12]) {
      d(ink, x, 40, 7, tall - 40)
      d('#605878', x + 1, 40, 5, tall - 41)
      d('#a9a2c0', x + 1, 40, 1, tall - 41)
      d(ink, x - 3, tall - 5, 13, 5)
      d('#7d7497', x - 2, tall - 4, 11, 3)
    }
    line(ink, 12, tall - 6, 40, 56, 3)
    line('#605878', 12, tall - 6, 40, 56)
    d(ink, 0, 0, wide, 58)
    d('#4a3f55', 1, 1, wide - 2, 56)
    d('#7d6a78', 1, 1, wide - 2, 1)
    d('#352c42', 1, 54, wide - 2, 3)
    // A plate of brass with the four holes in it.
    d(ink, 3, 8, 98, 44)
    d('#a86a4a', 4, 9, 96, 42)
    d('#e0a06c', 4, 9, 96, 1)
    d('#7f4a40', 4, 49, 96, 2)
    for (const x of [5, 97]) for (const y of [12, 46]) d('#ffdc92', x, y, 2, 2)
    for (let n = 0; n < 4; n++) {
      const x = wide / 2 + across(n)
      disk('#7f4a40', x, 27, 10)
      disk('#ffcc87', x, 26, 10)
      disk(ink, x, 27, 9)
      disk('#1c1a30', x, 27, 8)
      d('#41234b', x - 4, 32, 9, 2)
      d('#e0a06c', x - 6, 35, 13, 2)
      d(ink, x - 10, 41, 21, 6)
    }
  },
}).paint

// Glass sings back on the frequency where it was fitted. A probe finds
// the next occupied channel, never moves a valve between holes.
function listen(it, w) {
  const { land } = it
  const now = channelOf(land.state)
  const occupied = socketsOf(land).filter((one) => loanOf(w, one))
  for (let i = 0; i < 4; i++) {
    const channel = ((now + i) % 4) + 1
    const one = occupied.find((other) => other.channel === channel)
    if (!one) continue
    if (channel !== now && !tune(land, w, channel)) return 'locked'
    w.play(one, channel - 1, { name: 'fork-hum', up: 44, range: 120 })
    it.shown = land.state.shown
    it.ghosts = occupied.filter((o) => o.channel === channel).map((o) => ({ hole: o.hole, at: w.time }))
    return 'operate'
  }
  return shiver(it, w)
}

const kind = {
  layer: -2,
  touchedBy: { fork: listen },
  acceptsTool: (it, w) => !it.land.state.slip && !sent(w, it),
  start(it, w) {
    it.lean = sent(w, it) ? 1 : -1
    it.leanV = it.tried = 0
    it.shown = null
    it.shiver = 0
    it.ghosts = []
  },
  step(it, w, dt) {
    const { land } = it
    spring(it, 'lean', sent(w, it) || it.tried > 0 ? 1 : -1, dt, 210, 13)
    it.tried = Math.max(0, it.tried - dt)
    it.shiver = Math.max(0, it.shiver - dt)
    const { shown } = land.state
    // What was just there goes on glowing for a moment after the channel has turned away from it.
    if (it.shown && shown !== it.shown)
      it.ghosts = socketsOf(land)
        .filter((one) => one.page === it.shown && one.has)
        .map((one) => ({ hole: one.hole, at: w.time }))
    it.shown = shown
  },
  paint(it, b, w, t) {
    board(it, b, w, t)
    const [x, y] = [R(it.x), R(it.y)]
    const now = channelOf(it.land.state)
    const lit = sent(w, it)
    for (const one of socketsOf(it.land)) {
      const u = x + across(one.hole) - 9 + (one.channel - 1) * 5
      const has = lit || !!loanOf(w, one)
      b.d(has ? '#ffcc87' : '#3a3656', u, y - 32, 4, 4)
      if (has) b.d('#fff8e0', u, y - 32, 4, 1)
      if (one.channel === now) b.d(has ? '#fff8e0' : '#7d7497', u, y - 27, 4, 1)
      if (one.channel === now && one.shiver > 0) lid(b, x + across(one.hole), y, w, one)
    }
    for (const { hole, at } of it.ghosts) {
      const left = 1 - (w.time - at) / lingers
      if (left > 0) emit(b.ctx, x + across(hole), y - 47, 26, '#ffcc87', 0.7 * left)
      if (left > 0.3) b.d('#ffcc87', x + across(hole) - 1, y - 52, 3, 7)
    }
    if (it.shiver) for (let n = 0; n < 4; n++) b.d('#ed965b', x + across(n) - 5, y - 32, 10, 3)
    if (lit) for (let n = 0; n < 4; n++) burning(b, x + across(n), y - waist, w, t, n)
    lever(b, it, x + 50, y - 20)
  },
}

function lid({ d }, x, y, w, one) {
  const u = w.reduced ? 0 : Math.round(Math.sin(one.shiver * 18))
  d(ink, x - 9 + u, y - 57, 19, 19)
  d('#c98462', x - 8 + u, y - 56, 17, 17)
  d('#ffdc92', x - 8 + u, y - 56, 17, 1)
}

function burning(b, x, foot, w, t, n) {
  b.disk(ink, x, foot - 12, 6)
  b.disk('#ffb765', x, foot - 12, 5)
  b.disk('#fff3bb', x, foot - 12, 3)
  b.d(ink, x - 6, foot - 7, 13, 6)
  b.d('#c98462', x - 5, foot - 6, 11, 4)
  const breath = w.reduced ? 0.9 : 0.85 + 0.15 * Math.sin(t * 0.9 + n * 1.6)
  emit(b.ctx, x, foot - 12, 60, '#ffcc87', 0.8 * breath)
}

function lever({ line, disk, d }, { lean }, x, y) {
  const v = y - 18 + R(Math.max(-1.2, Math.min(1.2, lean)) * 11)
  d(ink, x - 4, y - 32, 9, 28)
  d('#605878', x - 3, y - 31, 7, 26)
  line(ink, x, y - 18, x + 5, v, 5)
  line('#d9d3e6', x, y - 18, x + 5, v, 3)
  disk(ink, x + 6, v, 5)
  disk('#c4503c', x + 6, v, 4)
  d('#ff8a66', x + 4, v - 2, 3, 1)
}

/** The panel itself. Its big switch at the right sets `carrier` once four valves burn on the channel that shows. */
export const panel = (options) => ({ kind, dx: aside, w: wide, h: tall, clears: 78, ...options })

/** The switch as something to press: `dx` from the middle of the panel. */
export const mastSwitch = (options) => ({
  kind: {
    reach: 8,
    first: () => 4,
    touchedBy: { bobbin: true, key: true },
    prompt: (it, w) => (sent(w, it) ? null : 'Switch'),
    use(it, w) {
      const { land } = it
      const ready = socketsOf(land).filter((one) => one.has && one.page === land.state.shown)
      const board = land.things.find((one) => one.kind === kind)
      w.noise('lever', it.x, it.y - 30)
      board.tried = 0.35
      if (ready.length < 4 || land.state.slip) return shiver(it, w)
      done(w, it, { sets: 'carrier' })
      return 'operate'
    },
    paint() {},
  },
  dx: aside + 50,
  w: 12,
  h: 44,
  free: true,
  ...options,
})
