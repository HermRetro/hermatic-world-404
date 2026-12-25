import { ink, peach } from '../../../../art/brush.js'
import { speck } from '../../paint/raster.js'

const R = Math.round
const S = Math.sin

// Coat, its lit side, hat and hair of somebody from the old page.
const wardrobe = [
  ['#5a3348', '#a45658', '#241a33'],
  ['#2f4a5e', '#5f8f9c', '#8a5a3c'],
  ['#4b3a62', '#857d96', '#5a3348'],
  ['#6b4a35', '#c98a5b', '#22243f'],
]

/**
 * Somebody who lived here, for the window only. They walk up and down `walk`
 * pixels, stop at both ends and go about their day; nothing she does matters.
 *
 * - `does`     `stroll`, `sweep` or `carry`
 * - `coat`     0 to 3
 * - `notices`  one in a great many: if she stands still beside them for a while, they stop,
 *              and turn, and look at her. And when she looks again they have come closer
 */
export function bygone({ walk = 60, does = 'stroll', coat = 0, notices = false, ...rest } = {}) {
  return { kind: resident, era: 'then', walk, does, coat, notices, w: 16, h: 38, ...rest }
}

// A little along the ground as it lay then. False where it ends.
function stroll(it, w, far) {
  const x = it.x + it.way * far
  let y = R(it.y)
  const solid = (v) => w.plane.filled(R(x), v, v + 1, true) || w.plane.boards(R(x), v, true)
  while (solid(y - 1) && it.y - y < 4) y--
  while (!solid(y) && y - it.y < 4) y++
  if (solid(y - 1) || !solid(y)) return false
  it.x = x
  it.y = y
  it.steps += far
  return true
}

// The one who can tell that somebody is standing there.
function watch(it, w, dt) {
  const h = w.hero
  const level = Math.abs(h.y - it.y) < 30
  if (h.old) {
    const still = level && Math.abs(h.x - it.x) < 60 && Math.abs(h.vx) < 4
    it.near = still ? it.near + dt : Math.max(0, it.near - dt * 2)
    if (it.near < 2.2 && !it.stare) return
    if (it.near > 2.2) {
      if (!it.stare) w.noise('noticed', it.x, it.y - 30)
      it.stare = 1.5
      it.knows = true
    }
  } else {
    // Nobody sees them now, and they have not forgotten her.
    if (!it.knows || !level || Math.abs(h.x - it.homeX) > 240) return
    it.stare = 1.5
    it.near = 0
  }
  const far = h.x - it.x
  it.way = Math.sign(far) || 1
  if (!h.old && Math.abs(far) > 26) stroll(it, w, 70 * dt)
}

const resident = {
  layer: 2,
  start(it) {
    it.way = it.homeX % 2 ? 1 : -1
    it.pause = 1
    it.stare = 0
    it.steps = 0
    it.near = 0
    it.knows = false
  },
  step(it, w, dt) {
    if (it.notices) watch(it, w, dt)
    it.stare = Math.max(0, it.stare - dt)
    if (it.stare) return
    it.pause = Math.max(0, it.pause - dt)
    if (it.pause) return
    const goal = it.homeX + (it.way * it.walk) / 2
    if (stroll(it, w, 24 * dt) && (goal - it.x) * it.way > 0) return
    it.way = -it.way
    it.pause = 1.6 + 2 * speck(R(it.steps), R(it.homeX), 5)
  },
  paint(it, b, w, t) {
    const { d, disk } = b
    const [dark, lit, hat] = wardrobe[it.coat % wardrobe.length]
    const x = R(it.x)
    const walks = !it.pause && !it.stare
    const stride = walks ? [0, 1, 2, 1][Math.floor(it.steps / 5) % 4] : 0
    const y = R(it.y)
    const f = it.way
    const lift = stride === 1 ? 1 : 0
    // A shape in the local handwriting: ink around, light on the side that is turned to it.
    const part = (color, u, v, p, q = 1) => d(color, f > 0 ? x + u : x - u - p, y - v - lift, p, q)
    part(ink, -5 - stride, 8, 5, 8 + lift)
    part(ink, 1 + stride, 8, 6, 8 + lift)
    part('#857d96', -4 - stride, 7, 2, 5)
    part('#857d96', 2 + stride, 7, 2, 5)
    for (let j = 0; j < 18; j++) {
      const half = 5 + (j > 12 ? 2 : j > 5 ? 1 : 0)
      part(ink, -half - 1, 26 - j, 2 * half + 2)
      part(dark, -half, 26 - j, 2 * half)
      part(lit, 1, 26 - j, half - 1)
    }
    part(ink, 0, 24, 1, 12)
    const nod = it.does === 'sweep' && walks ? 1 : 0
    disk(ink, x + f * nod, y - 31 - lift, 6, 6)
    disk('#ffcc87', x + f * nod, y - 31 - lift, 5, 5)
    // Hair behind, a hat on top. Somebody who has seen her turns the whole face.
    part(hat, -5 + nod, 35, 4, 8)
    part(ink, -7 + nod, 35, 14, 2)
    part(hat, -5 + nod, 39, 10, 4)
    part(ink, -5 + nod, 40, 10, 1)
    part(ink, -6 + nod, 39, 1, 4)
    part(ink, 5 + nod, 39, 1, 4)
    if (it.stare) {
      part(ink, -2, 32, 2, 3)
      part(ink, 2, 32, 2, 3)
    } else part(ink, 3 + nod, 32, 1, 2)
    if (it.does === 'sweep') {
      const swing = walks || it.pause ? R(3 * S(t * 4 + it.homeX)) : 0
      b.line(ink, x + f * 5, y - 21, x + f * (13 + swing), y - 3, 2)
      b.line('#d48a59', x + f * 5, y - 21, x + f * (13 + swing), y - 3)
      part(ink, 9 + swing, 5, 9, 5)
      part('#efa855', 10 + swing, 4, 7, 3)
      part('#ffcc87', 2, 21, 5, 3)
    } else if (it.does === 'carry') {
      part(ink, 4, 22, 13, 11)
      part('#9f514b', 5, 21, 11, 9)
      part(peach, 5, 21, 11)
      part('#6d3945', 5, 17, 11)
      part('#ffcc87', 3, 15, 5, 3)
    } else {
      part(ink, it.stare ? 6 : 4, 23, 4, 11)
      part(lit, it.stare ? 7 : 5, 22, 2, 8)
      part('#ffcc87', it.stare ? 7 : 5, 14, 2, 2)
    }
  },
}
