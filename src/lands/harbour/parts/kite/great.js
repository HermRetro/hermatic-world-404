import { ink } from '../../../../art/brush.js'
import { toward } from '../../../kit/parts/machinery.js'
import { size } from '../../../kit/tiles.js'
import { cord, sail, tail } from '../../look/kites.js'

// The great kite of the Crown. It lies on its cradle until there is wind enough up here, and that is only since the
// windmill below has its square again. Its line ends at the winch, and somebody can take that end somewhere else.
const R = Math.round
const tones = ['#e17c50', '#ead9b4', '#ead9b4', '#2b5b86']
export const windmill = 'road/home-thumbnail'

/** Where it stands in the air, counted from its cradle in pixels. */
const aloft = [6, -150]

const kiteKind = {
  layer: -2,
  always: true,
  start(it, w) {
    it.up = 0
    it.wants = false
    it.nose = 0
    it.end = it.land.things.find((one) => one.id === it.land.id + '/line-end')
    it.windy = w.on(it.land, windmill)
  },
  obey(it, w, { act, turned }) {
    if (act === 'up' && !turned) {
      it.wants = true
      if (!it.windy) w.call('rustle', it.x, it.y, it, 200)
      return true
    }
    if ((act === 'up' && turned) || (act === 'come' && !turned)) {
      it.wants = false
      return true
    }
    // It holds still by itself, there is nothing else that it could do up there.
    return act === 'hold' && !turned && it.up > 0.9
      ? true
      : act === null || act === 'where'
        ? null
        : false
  },
  unsaid(it) {
    it.wants = false
  },
  left(it, w) {
    it.wants = false
    it.up = 0
    it.end.kind.free(it.end, w)
  },
  told: (it, { act, turned }) => (act === 'where' && turned ? 'folded' : null),
  step(it, w, dt) {
    it.windy = w.on(it.land, windmill)
    const goal = it.wants && it.windy ? 1 : 0
    if (!goal && it.up > 0.98) it.end.kind.free(it.end, w)
    const before = it.up
    it.up = toward(it.up, goal, dt * (goal ? 0.3 : 0.5))
    if (before === 0 && it.up > 0) w.call('gust', it.x, it.y, it, 320)
    if (Math.floor(before * 6) !== Math.floor(it.up * 6)) w.noise('ropes', it.x, it.y, { soft: true })
    // Without wind it lifts its nose, thinks better of it and lies down again.
    it.nose = toward(it.nose, it.wants && !it.windy ? 1 : 0, dt * 2)
  },
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    // Two forks carry it as long as it lies.
    for (const u of [-24, 20]) {
      b.d(ink, x + u - 1, y - 28, 7, 28)
      b.d('#6d3945', x + u, y - 28, 5, 28)
      b.d('#9f514b', x + u, y - 28, 2, 28)
      b.d(ink, x + u - 5, y - 32, 15, 6)
      b.d('#c57351', x + u - 4, y - 31, 13, 3)
    }
    if (it.up === 0) {
      const lift = R(it.nose * (w.reduced ? 7 : 6 + Math.sin(t * 7) * 3))
      sail(b, x - 2, y - 40 - lift, 36, 9 + lift, 9, 10 + lift, tones)
      tail(b, x + 33, y - 40, 36, 3, w.reduced ? 0 : t * 0.4)
      return
    }
    const [X, Y] = placeOf(it, w, t)
    const sway = w.reduced ? 0 : Math.sin(t * 0.9)
    const open = Math.min(1, it.up * 2)
    sail(b, X, Y, 26, 9 + 27 * open, 9 + 33 * open, 8 + sway * 5, tones)
    tail(b, X - 4, Y + 9 + R(33 * open), 64, 40 + sway * 12, w.reduced ? 0 : t)
  },
}

/**
 * Where its cross is at this moment.
 * @returns {[number, number]}
 */
export function placeOf(it, w, t = w.time) {
  const k = it.up * it.up * (3 - 2 * it.up)
  const drift = w.reduced ? 0 : it.up
  return [
    it.x + aloft[0] * k + Math.sin(t * 0.5) * 9 * drift,
    it.y - 40 + (aloft[1] + 40) * k + Math.sin(t * 0.8) * 5 * drift,
  ]
}
/** `by` the mast whose crew serves it. */
export const greatKite = (options) => ({ kind: kiteKind, obeys: 'kite', w: 76, h: 60, ...options })

const winchKind = {
  layer: 0,
  start(it) {
    it.turn = 0
  },
  step(it, w, dt) {
    const { up } = (it.kite ??= it.land.things.find((one) => one.id === it.land.id + '/great-kite'))
    if (up !== it.was) it.turn += dt * 9
    it.was = up
  },
  paint(it, b) {
    const [x, y] = [R(it.x), R(it.y)]
    for (const u of [-11, 8]) {
      b.d(ink, x + u - 1, y - 20, 6, 20)
      b.d('#6b7ba6', x + u, y - 19, 4, 19)
      b.d('#a9b6cf', x + u, y - 19, 1, 19)
    }
    b.d(ink, x - 9, y - 19, 18, 13)
    b.d('#8a5a4c', x - 8, y - 18, 16, 11)
    for (let u = 0; u < 16; u += 2) b.d(u % 4 ? '#ead9b4' : '#cfc6b4', x - 8 + u, y - 18, 1, 11)
    b.d(ink, x - 8, y - 18 + (R(it.turn) % 5) * 2, 16, 1)
    // Its handle.
    const [u, v] = [R(Math.cos(it.turn) * 6), R(Math.sin(it.turn) * 6)]
    b.line('#a9b6cf', x + 12, y - 12, x + 12 + u, y - 12 + v, 2)
    b.d('#ffcc87', x + 11 + u, y - 14 + v, 4, 4)
    b.d(ink, x + 11, y - 13, 3, 3)
  },
}
export const winch = (options) => ({ kind: winchKind, w: 28, h: 22, ...options })

// The end of the line. At the winch it hangs on a hook; in her hand it lets her only walk; at a ring it stays.
const far = 24 * size

function letGo(it, w) {
  if (it.at === 'winch') return
  it.at = 'back'
  w.call('ropes', it.x, it.y, it, 200)
}
const near = (it) => Math.abs(it.x - it.goal[0]) < 18 && Math.abs(it.y - it.goal[1]) < 40

const endKind = {
  layer: 2,
  always: true,
  reach: 12,
  start(it) {
    it.at = 'winch'
    it.x = it.homeX
    it.y = it.homeY
    it.goal = [it.homeX + it.to * size, it.homeY - 2]
    it.kite = it.land.things.find((one) => one.id === it.land.id + '/great-kite')
    it.charge = 0
  },
  /** The kite comes down, so nobody needs the end any more. */
  free: letGo,
  first: (it) => (it.at === 'hand' ? 400 : 8),
  prompt(it, w) {
    if (it.at === 'hand') return near(it) && !w.on(it.land, it.until) ? 'Tie' : 'Let go'
    if (it.at === 'winch') return it.kite.up === 1 ? 'Untie' : null
    return it.at === 'ring' ? 'Untie' : null
  },
  use(it, w) {
    if (it.at === 'hand' && near(it) && !w.on(it.land, it.until)) {
      it.at = 'ring'
      ;[it.x, it.y] = it.goal
      w.call('clank', it.x, it.y, it, 260)
      return 'operate'
    }
    if (it.at === 'hand') {
      letGo(it, w)
      return 'operate'
    }
    if (it.at === 'winch') w.call('bell', it.x, it.y, it, 260)
    it.at = 'hand'
    return 'operate'
  },
  step(it, w, dt) {
    const h = w.hero
    if (it.at === 'hand') {
      it.x = h.x + h.dir * 5
      it.y = h.y - 10
      if (Math.abs(h.x - it.homeX) > far || h.y > it.homeY + 30 || h.hold || h.ride) letGo(it, w)
    }
    if (it.at !== 'back') return
    const [dx, dy] = [it.homeX - it.x, it.homeY - it.y]
    const way = Math.hypot(dx, dy)
    const step = Math.min(way, 260 * dt)
    if (way > 0) [it.x, it.y] = [it.x + (dx / way) * step, it.y + (dy / way) * step]
    if (way > step) return
    it.at = 'winch'
    w.call('clank', it.x, it.y, it, 160)
  },
  // It pulls: she can walk with it and take small steps into the air, no more.
  push(it, w, h) {
    if (it.at !== 'hand') return
    h.vx = Math.max(-74, Math.min(74, h.vx))
    if (h.vy < -170) h.vy = -170
    if (h.vy > 90) h.vy = 90
  },
  paint(it, b, w) {
    if (it.at === 'winch' && it.kite.up === 0) return
    const kite = placeOf(it.kite, w)
    /** @type {[number, number]} */
    const hand = [it.x, it.y - (it.at === 'winch' ? 6 : 8)]
    cord(
      b,
      hand,
      [kite[0], kite[1] + 6],
      it.at === 'back' ? 30 : 9,
      it.charge > 0 ? '#fff3bb' : '#cfc6b4',
    )
    if (it.charge > 0)
      for (const v of [-2, 2]) cord(b, [hand[0], hand[1] + v], [kite[0], kite[1] + 6 + v], 9, '#ffcc87')
    b.d(ink, hand[0] - 3, hand[1] - 1, 7, 7)
    b.d('#a9b6cf', hand[0] - 2, hand[1], 5, 5)
    b.d(ink, hand[0], hand[1] + 2, 1, 1)
  },
}
/** `to` is the ring it can be tied to, in squares from its winch, and `until` the signal after which nobody needs it. */
export const lineEnd = ({ to, ...options }) => ({
  kind: endKind,
  w: 18,
  h: 26,
  free: true,
  to,
  ...options,
})
