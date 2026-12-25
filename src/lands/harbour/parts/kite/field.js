import { ink } from '../../../../art/brush.js'
import { size } from '../../../kit/tiles.js'
import { cord, sail, tail } from '../../look/kites.js'

// The big kite of the Field. The crew sends it up over its peg, and there it stands with its tail almost in the
// grass. Whoever hangs on to that tail tips it into the high wind, and it goes where the wind goes: up to the lamp
// on its rock. Without anybody it comes back to its peg.
const R = Math.round
const tones = ['#ffcc87', '#c57351', '#ead9b4', '#7a3344']
/** From its cross down to where the tail begins, and how long that is. */
const [keel, long] = [22, 84]
const smooth = (k) => k * k * (3 - 2 * k)

// Pixels a second along its way: with somebody at the tail, and alone. For how long it waits before it turns back.
const [gone, back, patience] = [96, 130, 5]

/** Where its cross is after so many pixels of the way, whose corners it rounds a little. */
function along(it, far) {
  let rest = far
  for (const [n, leg] of it.legs.entries()) {
    const [from, to] = [it.way[n], it.way[n + 1]]
    if (rest > leg && n < it.legs.length - 1) {
      rest -= leg
      continue
    }
    const k = Math.min(1, rest / leg)
    return [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k]
  }
}

const held = (it, w) => w.hero.hold?.thing === it

const kind = {
  layer: 2,
  always: true,
  start(it) {
    it.wants = null
    it.up = it.far = it.speed = it.alone = 0
    it.way = it.over.map(([u, v]) => [it.homeX + u * size, it.homeY + v * size - keel - long])
    it.legs = it.way.slice(1).map(([x, y], n) => Math.hypot(x - it.way[n][0], y - it.way[n][1]))
    it.end = it.legs.reduce((sum, leg) => sum + leg, 0)
  },
  obey(it, w, { act, turned }) {
    if (act === null || act === 'where') return null
    if (act === 'hold') {
      if (turned || !it.up) return false
      it.wants = 'hold'
      return true
    }
    it.wants = (act === 'up') !== turned ? 'up' : null
    return true
  },
  unsaid(it) {
    it.wants = null
  },
  left(it) {
    it.wants = null
    it.up = it.far = it.speed = 0
  },
  /** Its tail is a rope like any other, as soon as it is up. */
  rope(it) {
    if (it.up < 1) return null
    const [x, y] = [R(it.x), R(it.y)]
    return [x, y + keel, y + keel + long]
  },
  step(it, w, dt) {
    const pulled = held(it, w)
    // Nobody is dropped because a flag came down: it waits until she has let go.
    it.alone = pulled ? 0 : it.alone + dt
    const goal =
      it.wants === 'hold'
        ? it.far
        : pulled
          ? it.end
          : it.alone > (it.wants ? patience : 0.6)
            ? 0
            : it.far
    const most = Math.min(pulled ? gone : back, 12 + Math.abs(goal - it.far) * 1.4)
    const speed = Math.sign(goal - it.far) * most
    it.speed += Math.max(-dt * 70, Math.min(dt * 70, speed - it.speed))
    if (goal === it.far) it.speed = 0
    const next = it.far + it.speed * dt
    if (Math.floor(it.far / 90) !== Math.floor(next / 90)) w.noise('rustle', it.x, it.y, { soft: true })
    it.far = Math.abs(goal - next) < 1 ? goal : Math.max(0, Math.min(it.end, next))
    const rises = it.wants || pulled || it.far > 0
    if (it.up === 0 && rises) w.call('gust', it.x, it.y, it, 260)
    it.up = Math.max(0, Math.min(1, it.up + (rises ? dt * 0.6 : -dt * 0.5)))
    const [x, y] = along(it, it.far)
    const k = smooth(it.up)
    it.x = it.homeX + (x - it.homeX) * k
    it.y = it.homeY - 12 + (y - it.homeY + 12) * k
  },
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    const peg = [R(it.homeX) - 22, R(it.homeY)]
    b.d(ink, peg[0] - 2, peg[1] - 11, 5, 12)
    b.d('#c57351', peg[0] - 1, peg[1] - 10, 3, 11)
    b.d('#ffcc87', peg[0] - 1, peg[1] - 10, 3, 2)
    const sway = w.reduced ? 0 : Math.sin(t * 1.1) * it.up
    cord(b, [peg[0], peg[1] - 7], [x, y + 4], 4 + it.up * 14, '#cfc6b4')
    const open = Math.min(1, it.up * 1.5)
    if (!it.up) {
      // It lies on its back with its tail around it.
      sail(b, x, y + 3, 26, 6, 7, 6, tones)
      tail(b, x + 24, y - 1, 12, 9, 0, [tones[1], tones[2]])
      return
    }
    sail(b, x, y, 24, 6 + 20 * open, 7 + 17 * open, 7 + sway * 3, tones)
    // Hanging straight where somebody holds it, and blown aside a little below.
    const hangs = held(it, w) || w.reduced
    tail(b, x, y + keel, R(18 + (long - 18) * open), hangs ? 0 : sway * 3, w.reduced ? 0 : t, [
      tones[1],
      tones[2],
    ])
  },
}

/** `over` its way in squares from its peg: the feet of whoever hangs on the very end of the tail are there. */
export const fieldKite = (options) => ({ kind, obeys: 'kite', w: 48, h: 14, ...options })
