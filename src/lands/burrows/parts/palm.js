import { ink } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { track } from '../../kit/parts/rides/path.js'

const R = Math.round
const wide = 104
// So long she sits in it before the fingers close, and so long the whole way takes.
const [patience, whole, closes] = [3, 9, 0.9]
// Where he is asked to wait, he waits so long.
const waits = 30
const [deep, skin, warm, light, rim] = ['#7a3f49', '#9f514b', '#c57351', '#ed965b', '#ffcc87']

const inIt = (it, h) => Math.abs(h.x - it.homeX) < wide / 2 - 14 && Math.abs(h.y - it.homeY) < 6

function set(it, h) {
  const { x, y } = it.line.at(it.s)
  it.x = x
  it.y = y
  Object.assign(h, { x, y: y - 4, vx: 0, vy: 0, lastFloor: y })
}

/** Out of the hand: onto the boards at the far end, onto the moss at this one, or down onto him. */
function leave(it, w, h, jump) {
  h.ride = null
  h.trail = []
  it.back = 0
  it.rests = w.time + 3
  if (jump) Object.assign(h, { vy: -250, flung: true })
}

function lift(it, w) {
  it.phase = 'ride'
  it.s = 0
  it.way = 1
  it.t = 0
  it.waited = 0
  w.noise('creak', it.x, it.y, { pitch: 0.4 })
  w.hero.ride = {
    land: it.land.id,
    stance: 'sit',
    prompt: () => (it.s > 30 ? 'Back' : null),
    down: false,
    step(h, input, dt) {
      it.t += dt
      h.ride.down = !!input.down
      if (it.t < closes) return set(it, h)
      if (input.use) it.way = -it.way
      if (input.jump) return leave(it, w, h, true)
      const { length } = it.line
      // Down asks him to stay for a while. Beside his face that may be wanted.
      if (input.down) it.asked = w.time
      const stays = it.asked && w.time - it.asked < 5 && it.waited < waits
      if (stays) it.waited += dt
      const ease = Math.max(0.25, Math.min(1, it.s / 70, (length - it.s) / 70))
      it.v += ((stays ? 0 : 1.12 * ease) - it.v) * Math.min(1, dt * 4)
      it.s = Math.max(0, Math.min(length, it.s + it.way * it.v * (length / whole) * dt))
      set(it, h)
      h.dir = it.line.at(it.s).tx * it.way > 0 ? 1 : -1
      if (it.way > 0 && it.s >= length) {
        done(w, it, { x: h.x, y: h.y - 30 })
        h.y = it.y
        leave(it, w, h)
      } else if (it.way < 0 && it.s <= 0) leave(it, w, h)
    },
  }
}

const kind = {
  always: true,
  layer: 1,
  start(it) {
    const at = ([c, r, bend = 0]) => ({ x: it.homeX + 16 * c, y: it.homeY + 16 * r, bend: 16 * bend })
    it.line = track([[0, 0], ...it.to].map(at))
    Object.assign(it, { phase: 'open', s: 0, t: 0, v: 0, sat: 0, rests: 0, back: 0, asked: 0 })
  },
  step(it, w, dt) {
    const h = w.hero
    if (!w.meets(it)) return
    if (it.phase === 'ride') {
      if (h.ride?.land === it.land.id && !it.back) return
      // Without her it goes home the way it came, and lies down open.
      it.back += dt
      it.s = Math.max(0, it.s - 1.4 * (it.line.length / whole) * dt)
      const { x, y } = it.line.at(it.s)
      it.x = x
      it.y = y
      if (it.s <= 0) Object.assign(it, { phase: 'open', x: it.homeX, y: it.homeY, sat: 0, back: 0 })
      return
    }
    it.sat = inIt(it, h) && h.sit > 0 && w.time > it.rests && !w.carried ? it.sat + dt : 0
    if (it.sat > patience) lift(it, w)
  },
  paint(it, b, w) {
    if (!w.meets(it)) return
    const [x, y] = [R(it.x), R(it.y)]
    if (it.phase === 'open') return hollow(b, x, y)
    // The cuff goes down into the blanket wherever the hand is just now.
    for (let v = 8; v < 72; v++) {
      const u = R(3 * Math.sin(v * 0.12 + x * 0.02))
      const tone = v % 9 < 3 ? '#fff3bb' : v % 9 < 5 ? '#c57351' : '#694459'
      b.d(ink, x - 17 + u, y + v, 36, 1)
      b.d(tone, x - 16 + u, y + v, 34, 1)
      if (v % 2) b.d('#472a3c', x - 16 + u + ((v * 5) % 34), y + v, 2, 1)
    }
    b.disk(ink, x, y + 6, 44, 12)
    b.disk(skin, x, y + 6, 43, 11)
    b.disk(warm, x - 3, y + 3, 38, 7)
  },
  near(it, b, w) {
    if (!w.meets(it)) return
    const [x, y] = [R(it.x), R(it.y)]
    const riding = it.phase === 'ride'
    const shut =
      riding && !it.back
        ? Math.min(1, it.t / closes)
        : riding
          ? 0.2
          : Math.max(0, (it.sat - patience + 0.5) * 0.4)
    // Four fingers on the left and a thumb on the right, lying open until somebody sits in between.
    const to = (from, goal) => from + (goal - from) * shut
    for (let n = 0; n < 4; n++)
      finger(b, x - 29 + 2 * n, y - 6 + 3 * n, to(x - 62 + 4 * n, x - 32 + 4 * n), to(y - 17 + 6 * n, y - 30 + 2 * n), 5) // prettier-ignore
    finger(b, x + 31, y + 1, to(x + 53, x + 41), to(y - 12, y - 24), 6)
    if (!riding) return ball(b, x, y)
    b.disk(ink, x + 2, y + 9, 40, 7)
    b.disk(warm, x + 2, y + 9, 39, 6)
    b.d(light, x - 22, y + 4, 40, 1)
    b.line(deep, x - 14, y + 7, x + 16, y + 10, 1)
  },
}

/** The far edge of the palm, higher towards both sides, and the hollow before it. */
function hollow(b, x, y) {
  for (let u = -36; u <= 38; u++) {
    const top = y - 5 - R(5 * (u / 38) ** 2)
    b.d(ink, x + u, top - 1, 1, y + 5 - top)
    b.d(rim, x + u, top, 1, 1)
    b.d(warm, x + u, top + 1, 1, 2)
    b.d(skin, x + u, top + 3, 1, y + 2 - top)
  }
  b.line(deep, x - 20, y - 1, x + 6, y - 3, 1)
  b.line(deep, x + 10, y - 4, x + 26, y, 1)
}

/** The edge that is towards her, with the ball of the thumb. It lies on the moss. */
function ball(b, x, y) {
  for (let u = -32; u <= 40; u++) {
    const top = y + 1 - R(4 * Math.max(0, (u - 8) / 32) * Math.max(0, (46 - u) / 20))
    b.d(ink, x + u, top - 1, 1, y + 6 - top)
    b.d(light, x + u, top, 1, 1)
    b.d(warm, x + u, top + 1, 1, 2)
    b.d(skin, x + u, top + 3, 1, Math.max(1, y + 1 - top))
  }
}

function finger(b, x, y, u, v, thick) {
  const steps = 12
  const joints = Array.from({ length: steps + 1 }, (_, n) => {
    const s = n / steps
    // Each of them bends once on the way.
    const bow = 5 * Math.sin(s * Math.PI)
    return [R(x + (u - x) * s - bow * 0.2), R(y + (v - y) * s + bow * 0.5), thick - R(1.6 * s)]
  })
  for (const [a, c, r] of joints) b.disk(ink, a, c, r + 1)
  for (const [a, c, r] of joints) b.disk(skin, a, c, r)
  for (const [a, c, r] of joints) b.disk(warm, a, c - 1, r - 1)
  for (const [a, c, r] of joints) b.d(light, a - 1, c - r, 3, 1)
  // Two joints, and a nail.
  for (const n of [4, 8]) b.d(deep, joints[n][0], joints[n][1] - 1, 1, 3)
  b.d(rim, R(u) - 2, R(v) - 2, 3, 2)
}

/**
 * His open hand, once he lies on his side. Whoever sits in it for three seconds is carried along `to`, squares from
 * here, over the whole of him. E turns it round, a jump lets go, and Down asks him to wait a little. Nothing of it is
 * hurried.
 */
export const palm = ({ to, ...more }) => ({ kind, to, id: 'palm', w: wide, h: 30, free: true, ...more })
