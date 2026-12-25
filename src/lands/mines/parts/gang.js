import { emit } from '../../../lighting/lights.js'
import { tones as shades } from '../../kit/paint/oldpage.js'

// The song at the end of a shift, on the old page. Three miners stand at the first three voices, and the girl on
// the fourth. Every twelve seconds they work once: the farthest strikes, and each of the others when the ring
// comes by. That is how it is done, and nobody has ever said a word about it.
const R = Math.round
const [every, rests, lifts] = [12, 1, 0.45]
const [dark, dim, pale, light] = shades

const kind = {
  layer: 1,
  start(it) {
    it.round = 0
    it.places = null
    it.hits = []
  },
  step(it, w, dt) {
    it.places ??= it.voices.map((name) => it.land.things.find((one) => one.name === name))
    // They only work while somebody watches them, or who should go home on time?
    const { handheld } = w.gear.tools
    if (!it.places.some((one) => handheld.sees(one.x, one.y - 16))) return
    const before = it.round
    it.round += dt
    const [first] = it.places
    for (const [n, one] of it.places.entries()) {
      const at = rests + Math.abs(one.x - first.x) / it.speed
      if (before % every >= at || it.round % every < at) continue
      it.hits[n] = w.time
      const { note, pitch } = tone[one.voice]
      w.play(one, note, { name: 'work', sound: 'crystal', pitch, range: 420, up: 24, over: 66 })
      w.puff({
        x: one.x - 6,
        y: one.y - 28,
        count: 4,
        spread: 40,
        vy: -20,
        gravity: 160,
        colors: [light],
      })
    }
  },
  paint(it, b, w) {
    if (!it.places) return
    const [first] = it.places
    for (const [n, one] of it.places.entries()) {
      if (n === it.places.length - 1) {
        buffer(b, R(one.x) + 16, R(one.y))
        continue
      }
      const at = rests + Math.abs(one.x - first.x) / it.speed
      const left = at - (it.round % every)
      const up = left > 0 && left < lifts ? 1 - left / lifts : 0
      const past = w.time - (it.hits[n] ?? -99)
      miner(b, R(one.x) - 20, R(one.y), up, past, n)
      if (past < 1.4) emit(b.ctx, one.x, one.y - 20, 60, 0xd2dcae, 0.8 * (1 - past / 1.4))
    }
  },
}
const tone = {
  low: { note: 0, pitch: 0.5 },
  middle: { note: 2, pitch: 1 },
  high: { note: 4, pitch: 2 },
}

// What stops the carts at the end of the deck. The girl sits on it.
function buffer({ d }, x, y) {
  d(dark, x - 9, y - 9, 19, 9)
  d(dim, x - 8, y - 8, 17, 7)
  d(pale, x - 8, y - 8, 17, 2)
  for (const u of [-6, 5]) d(dark, x + u, y - 5, 2, 2)
}

function miner({ d, line }, x, y, up, past, n) {
  const low = past < 0.5 ? 2 : 0
  for (const [u, long] of [
    [-5, 12],
    [2, 12],
  ]) {
    d(dark, x + u - 1, y - long, 6, long)
    d(dim, x + u, y - long, 4, long - 2)
    d(dark, x + u, y - 2, 6, 2)
  }
  d(dark, x - 7, y - 28 + low, 15, 18 - low)
  d(n === 1 ? pale : dim, x - 6, y - 27 + low, 13, 16 - low)
  d(dark, x - 6, y - 18 + low, 13, 1)
  // A round head under a helmet with a lamp.
  d(dark, x - 5, y - 39 + low, 12, 12)
  d(pale, x - 4, y - 35 + low, 10, 7)
  d(dark, x + 3, y - 33 + low, 1, 2)
  if (n !== 2) d(dim, x, y - 30 + low, 6, 2)
  d(dark, x - 7, y - 40 + low, 16, 5)
  d(pale, x - 5, y - 41 + low, 11, 4)
  d(light, x + 5, y - 39 + low, 4, 3)
  // The hammer: over his shoulder, up, and down on the stone.
  const [hx, hy] = past < 0.35 ? [18, -22] : up ? [R(-4 + 6 * up), R(-34 - 14 * up)] : [-10, -30]
  const [sx, sy] = [x + 2, y - 23 + low]
  line(dark, sx - 1, sy - 1, x + (hx + 4) / 2, y + (hy - 20) / 2, 5)
  line(pale, sx, sy, x + (hx + 4) / 2, y + (hy - 20) / 2, 3)
  line(dark, sx + 3, sy, x + hx, y + hy, 3)
  line(dim, sx + 3, sy, x + hx, y + hy, 1)
  d(dark, x + hx - 4, y + hy - 4, 9, 7)
  d(light, x + hx - 3, y + hy - 3, 7, 4)
}

/** `voices` the ids of the stones, farthest first: a man at each but the last. `speed` that of sound here. */
export const gang = (options) => ({ kind, w: 330, h: 60, free: true, era: 'then', ...options })
