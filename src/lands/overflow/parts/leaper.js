// The fish of the standing sea has noticed that the sea has a side. It jumps out of it, has a look at the dry, and
// jumps in again. When somebody sits there it stays out a little longer.
const R = Math.round
const ink = '#0e1530'
const pause = 9
const long = 1.3
const looks = 1.6
const waits = 4

const kind = {
  layer: 5,
  start(it) {
    it.age = 0
    it.stays = looks
  },
  step(it, w, dt) {
    const h = w.hero
    const near = Math.abs(h.x - it.x) < 260 && Math.abs(h.y - it.y) < 200
    if (!near) return
    const was = it.age
    it.age += dt
    const [out, back] = [pause + long, pause + long + it.stays]
    if (was < pause && it.age >= pause) {
      it.stays = w.quiet > 0.5 ? waits : looks
      w.call('splash', it.x, it.y - it.rise, it, 130)
    }
    if (was < out && it.age >= out) w.noise('flap', it.x + it.leap, it.y)
    if (was < back + long && it.age >= back + long) {
      w.noise('splash', it.x, it.y - it.rise)
      it.age = 0
    }
  },
  paint(it, b, w, t) {
    const a = it.age - pause
    if (a < 0) return
    const [x, y] = [R(it.x), R(it.y)]
    const back = a - long - it.stays
    if (a < long && !w.reduced) return leaping(b, x, y, it, a / long, 1)
    if (back > 0) return w.reduced ? undefined : leaping(b, x, y, it, 1 - back / long, -1)
    // On the dry it stands on its tail and looks about.
    const [u, turn] = [x + it.leap, Math.sin(t * 1.7) > 0 ? 1 : -1]
    b.d(ink, u - 4, y - 15, 8, 13)
    b.d('#ff8a66', u - 3, y - 14, 6, 11)
    b.d('#ffcc87', u - 3, y - 14, 2, 10)
    b.d('#fff3d6', u + (turn > 0 ? 0 : -3), y - 13, 3, 3)
    b.d(ink, u + (turn > 0 ? 1 : -2), y - 12, 1, 1)
    b.d(ink, u - 5, y - 3, 10, 3)
    b.d('#ff8a66', u - 4, y - 2, 8, 1)
    const fin = Math.sin(t * 6) > 0 ? 1 : 0
    b.d('#9f514b', u - 6, y - 9 + fin, 2, 3)
    b.d('#9f514b', u + 4, y - 9 + fin, 2, 3)
  },
}

function leaping(b, x, y, it, u, way) {
  const px = R(x + it.leap * u)
  const py = R(y - it.rise * (1 - u) - 34 * Math.sin(Math.PI * u) - 6)
  b.d(ink, px - 8, py - 4, 15, 8)
  b.d('#ff8a66', px - 7, py - 3, 12, 6)
  b.d('#ffcc87', px - 6, py - 3, 9, 2)
  b.d(ink, px + (way > 0 ? 3 : -5), py - 2, 1, 2)
  b.d(ink, px + (way > 0 ? -11 : 6), py - 5, 4, 9)
  b.d('#9f514b', px + (way > 0 ? -10 : 7), py - 4, 2, 7)
  for (const n of [0, 1, 2]) b.d('#a5f3ee', px - way * (12 + n * 5), py + 3 + n * 3, 2, 2)
}

/** `leap` pixels to the side of its square, which is the foot of the wall of water; `rise` where it comes out. */
export const leaper = ({ leap = -30, rise = 60, ...more } = {}) => ({
  kind,
  leap,
  rise,
  w: 40,
  h: 90,
  ...more,
})
