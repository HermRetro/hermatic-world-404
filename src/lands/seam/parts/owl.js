import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { entrust, release } from '../../kit/parts/loads/holders.js'
import { shove } from '../../kit/boxes.js'
import { size } from '../../kit/tiles.js'
import { ink, wood } from '../look/tones.js'
import { dry } from './line.js'

// The brass owl on the hanging bookcase: the box for books that are brought back late. It waits for one of them.
// What it takes goes down a pipe, and what one gets for it comes out at the lower end.
const R = Math.round
const tones = ['#562b3b', '#9b5a40', '#c98a4c', '#efb868', '#fff3bb']

const body = still(38, 40, ({ d, disk, line }, w, h) => {
  const x = 21
  // Feet on a plinth, a round breast with rows of feathers, two ears.
  d(ink, 7, h - 5, 28, 5)
  d(tones[2], 8, h - 4, 26, 3)
  d(tones[3], 8, h - 4, 26)
  disk(ink, x, h - 17, 13, 14)
  disk(tones[1], x, h - 17, 12, 13)
  disk(tones[2], x - 2, h - 18, 9, 12)
  for (let v = 0; v < 4; v++)
    for (let u = 0; u < 5 - (v % 2); u++) {
      d(tones[1], x - 9 + u * 4 + (v % 2) * 2, h - 16 + v * 3, 3)
      d(tones[3], x - 8 + u * 4 + (v % 2) * 2, h - 17 + v * 3, 1)
    }
  line(ink, x + 9, h - 24, x + 13, h - 8, 3)
  line(tones[1], x + 9, h - 23, x + 12, h - 9, 2)
  for (const [a, b] of [
    [x - 10, x - 6],
    [x + 9, x + 5],
  ]) {
    line(ink, a, 1, b, 9, 4)
    line(tones[2], a + 1, 3, b + 1, 9, 2)
  }
})

function face(it, { d, disk }, w) {
  const { x, y } = it
  const nod = w.reduced ? 0 : R(it.nod)
  // It looks at whatever is called BALLOONS, wherever that is.
  const [u, v] = it.eye ?? [0, 0]
  for (const a of [-6, 5]) {
    disk(ink, x + 2 + a, y - 26 + nod, 6)
    disk(tones[3], x + 2 + a, y - 26 + nod, 5)
    disk(tones[4], x + 2 + a, y - 26 + nod, 4)
    if (it.wink > 0) d(tones[2], x - 2 + a, y - 29 + nod, 9, 4)
    d(ink, x + 1 + a + u, y - 27 + v + nod, 3, 4)
  }
  // The beak is a slot, wide open to the left until it has what it wants.
  const gape = it.full ? 1 : 7
  d(ink, x - 15, y - 20 + nod - (gape >> 1), 16, gape + 5)
  d(tones[3], x - 14, y - 19 + nod - (gape >> 1), 14, 2)
  d(tones[2], x - 13, y - 17 + nod + gape - (gape >> 1), 13, 1)
}

const kind = {
  layer: 3,
  start(it, w) {
    it.full = w.kept(it)
    it.has = null
    it.nod = it.wink = 0
    it.eye = [0, 0]
    it.left = it.x - 4 * size - 4
  },
  seat: (it) => [it.x - 2, it.y - 6],
  step(it, w, dt) {
    it.nod *= Math.max(0, 1 - dt * 6)
    it.wink = Math.max(0, it.wink - dt)
    if (w.ticks % 700 === 0) it.wink = 0.16
    if (it.has) {
      // Meanwhile somebody has put it back where it belongs.
      const { homeX, homeY } = it.has
      if (Math.abs(w.hero.x - homeX) < 360 && Math.abs(w.hero.y - homeY) < 200) return
      const one = it.has
      release(w, one)
      w.begin(one)
      return
    }
    const mine = w.awake.find((one) => one.title === 'balloons')
    if (mine) {
      const [u, v] = [mine.x - it.x, mine.y - it.y + 24]
      const far = Math.hypot(u, v) || 1
      it.eye = [R((2 * u) / far), R((2 * v) / far)]
      // Right over it, it can hardly wait.
      const over = !it.full && mine.fish && Math.abs(u) < 5 * size && v < 0 && v > -9 * size
      if (over && !it.keen) w.noise('clack', it.x, it.y - 18)
      if (over && !it.keen) it.nod = -3
      it.keen = over
    }
    for (const one of w.awake) if (one.title && lies(it, w, one)) take(it, w, one, dt)
  },
  paint(it, b, w) {
    const { x, y } = it
    // A chute along the top of the bookcase, falling towards the beak.
    b.d(ink, it.left - 2, y - 5, x - 10 - it.left, 5)
    b.d(tones[2], it.left - 1, y - 4, x - 12 - it.left, 3)
    b.d(tones[3], it.left - 1, y - 4, x - 12 - it.left, 1)
    b.d(ink, it.left - 2, y - 9, 3, 9)
    b.d(tones[3], it.left - 1, y - 8, 1, 7)
    body(b.ctx, x, y + (w.reduced ? 0 : R(it.nod / 2)))
    face(it, b, w)
  },
}

const lies = (it, w, one) =>
  one !== w.carried &&
  !one.fish &&
  !one.gone &&
  Math.abs(one.y - it.y) < 3 &&
  one.x > it.left - 4 &&
  one.x < it.x + 2 * size

function take(it, w, one, dt) {
  const mouth = it.x - 12
  const far = mouth - one.x
  // It slides down to the beak by itself.
  if (Math.abs(far) > 3) return void shove(w, one, Math.sign(far) * Math.min(46 * dt, Math.abs(far)), 0)
  it.nod = 5
  if (one.title !== 'balloons' || it.full) {
    // Not late, so none of its business.
    one.vx = -150
    one.vy = -170
    it.wink = 0.3
    w.call('pop', mouth, it.y - 16, it, 160)
    return
  }
  entrust(w, one, it)
  it.full = true
  w.call('clank', it.x, it.y - 16, it, 260)
  done(w, it)
  if (Math.abs(it.x - w.hero.x) > 300) w.glance(it.x, it.y + 40, 2.6)
}

/** Its square is the one it stands in, on the right end of a bookcase six squares wide. */
export const owl = (options) => ({ kind, w: 38, h: 40, page: dry, ...options })

// ---- the card

const pipe = {
  layer: 1,
  paint(it, b) {
    // Down the side of the bookcase and out below it.
    const { x, y } = it
    const top = y - it.h
    b.d(ink, x - 4, top, 8, it.h)
    b.d(tones[2], x - 3, top, 6, it.h)
    b.d(tones[3], x - 3, top, 2, it.h)
    for (let v = top + 10; v < y - 8; v += 26) {
      b.d(ink, x - 5, v, 10, 4)
      b.d(tones[3], x - 4, v + 1, 8, 1)
      b.d(tones[1], x - 4, v + 2, 8, 1)
    }
    b.d(ink, x - 6, y - 6, 12, 8)
    b.d(tones[2], x - 5, y - 5, 10, 5)
    b.d(tones[3], x - 5, y - 5, 10, 1)
    b.d(ink, x - 3, y - 1, 6, 3)
  },
}
/** What the owl swallows goes this way. Its square is the last one beside the bookcase. */
export const pipeOf = (options) => ({
  kind: pipe,
  w: 12,
  h: 6 * size + 4,
  page: dry,
  free: true,
  ...options,
})

const slip = {
  layer: 4,
  start(it, w) {
    // In a game that is loaded it has come down long ago.
    it.at = it.out(w) ? 1 : null
  },
  step(it, w, dt) {
    if (!it.out(w) || w.on(it.land, it.sets)) return
    it.at ??= 0
    it.at = Math.min(1, it.at + dt / 1.9)
    it.y = it.homeY - (1 - it.at) * it.fall
    if (it.at === 1 && w.touching(it, w.hero, 6) && !w.hero.ride) {
      w.set(it.land, it.sets, true, true)
      w.event = 'found'
      w.say('LIBRARY CARD', w.hero, { murmur: true })
    }
  },
  paint(it, b, w, t) {
    if (it.at === null || w.on(it.land, it.sets)) return
    const sway = it.at < 1 && !w.reduced ? R(9 * Math.sin(it.at * 15) * (1 - it.at)) : 0
    const x = R(it.x) + sway
    const y = R(it.y) - (it.at === 1 && !w.reduced ? R(1 + Math.sin(t * 2)) : 0)
    b.d(ink, x - 8, y - 9, 16, 9)
    b.d('#fff3bb', x - 7, y - 8, 14, 7)
    b.d('#9f514b', x - 7, y - 8, 14, 2)
    b.d(wood.light, x - 5, y - 4, 7, 1)
    b.d(wood.light, x - 5, y - 2, 4, 1)
  },
}
/** Comes down from the pipe once `out(w)`, and opens the gate over the stair when she has it. */
export const libraryCard = ({ out, fall, ...more }) => ({ kind: slip, w: 16, h: 10, out, fall, ...more })
