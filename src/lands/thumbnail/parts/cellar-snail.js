import { blockAt, corner } from '../lattice.js'
import { fine } from '../rooms/index.js'
import { ask } from './focus.js'
import { ink } from '../../../art/brush.js'
import { cast } from '../../kit/parts/creatures/art.js'

// A snail as large as a suitcase goes to and fro between the hall and the cellar, where the moss on the lowest
// shelf is. It carries no light. It feels for the little door with both eyes until that is there, and as long
// as somebody is in it a door stays a door.
const size = 16
const pace = 15
const thinks = 1.4
const glass = ['#173a5c', '#24607f', '#2f7f97', '#6fb6bd', '#d6f0e0']

const shell = (d, u, v) => {
  // Four turns, all corners: it was drawn very small, like everything here.
  const ring = (n, tone, light) => {
    d(tone, u + n, v + n, 24 - 2 * n, 20 - 2 * n)
    d(light, u + n, v + n, 24 - 2 * n, 1)
    d(light, u + n, v + n, 1, 20 - 2 * n)
  }
  d(ink, u + 2, v - 1, 20, 22)
  d(ink, u, v + 1, 24, 18)
  d(ink, u - 1, v + 3, 26, 14)
  d(glass[1], u + 2, v, 20, 20)
  d(glass[1], u, v + 3, 24, 14)
  ring(3, glass[2], glass[4])
  ring(5, glass[0], ink)
  ring(7, glass[2], glass[3])
  ring(9, glass[0], ink)
  d(glass[4], u + 11, v + 9, 2, 2)
  d(glass[3], u + 3, v + 1, 12, 1)
  d(glass[4], u + 4, v, 6, 1)
}
const foot = (d, u, wide) => {
  d(ink, u, -6, wide, 6)
  d('#c5b6b1', u + 1, -5, wide - 2, 2)
  d('#857d96', u + 1, -3, wide - 2, 2)
}
const eye = (d, u, v, tall) => {
  d(ink, u - 1, v - 1, 4, tall + 1)
  d('#c5b6b1', u, v, 2, tall)
  d(ink, u - 2, v - 4, 6, 5)
  d('#fff5d9', u - 1, v - 3, 4, 3)
  d(ink, u + 1, v - 2, 2, 2)
}
const shapes = {
  out: (d) => {
    foot(d, -21, 42)
    d(ink, 12, -14, 10, 10)
    d('#c5b6b1', 13, -13, 8, 8)
    d('#857d96', 13, -7, 8, 2)
    eye(d, 14, -21, 8)
    eye(d, 20, -19, 7)
    shell(d, -15, -26)
  },
  long: (d) => {
    foot(d, -20, 43)
    d(ink, 12, -13, 12, 9)
    d('#c5b6b1', 13, -12, 10, 7)
    d('#857d96', 13, -7, 10, 2)
    eye(d, 16, -20, 8)
    eye(d, 22, -17, 6)
    shell(d, -15, -25)
  },
  // Feeling along the rock with both eyes.
  feels: (d) => {
    foot(d, -21, 42)
    d(ink, 12, -14, 10, 10)
    d('#c5b6b1', 13, -13, 8, 8)
    for (const v of [-15, -9]) {
      d(ink, 20, v - 1, 9, 4)
      d('#c5b6b1', 20, v, 7, 2)
      d(ink, 26, v - 2, 5, 6)
      d('#fff5d9', 27, v - 1, 3, 4)
    }
    shell(d, -15, -26)
  },
  tucked: (d) => {
    foot(d, -14, 27)
    shell(d, -13, -24)
  },
}
const poses = Object.fromEntries(
  Object.entries(shapes).map(([name, paint]) => [name, cast(64, 30, 30, (d) => paint(d))]),
)

const colAt = (x) => Math.floor((x - corner[0]) / size)
/** The floor it creeps on: always the drawn one, in the dark as well. */
function floorAt(it, x) {
  let row = it.floor
  while ('#&@=%+'.includes(fine[row - 1][colAt(x)])) row--
  return corner[1] + row * size
}

// Two blocks high and as long as the way, with a doorstep on either side: that is all there is to a door.
const doorway = ([left, right], y) => {
  const [c0, r1] = blockAt(corner[0] + left * size, y - 4)
  const c1 = blockAt(corner[0] + right * size, y)[0]
  const blocks = [
    [c0 - 1, r1],
    [c1 + 1, r1],
  ]
  for (let c = c0; c <= c1; c++) for (const r of [r1 - 1, r1]) blocks.push([c, r])
  return blocks
}

const R = Math.round
const kind = {
  always: true,
  layer: 2,
  sign: { x: 0, y: -14 },
  start(it) {
    it.dir = 1
    it.x = it.homeX
    it.y = floorAt(it, it.x)
    it.still = it.shut = 0
    it.open = false
    it.felt = false
    it.moved = 0
    it.listens = 0
  },
  touchedBy: {
    flag(it, w, h) {
      // Come out of the shell and turn towards the caller, even
      // if she is already across the door.
      if (!it.open && !it.felt) it.dir = Math.sign(h.x - it.x) || it.dir
      it.still = it.felt ? it.still : 0
      it.shut = 0
      it.listens = w.time + 0.2
      w.noise('snail', it.x, it.y - 12)
    },
    fork(it, w) {
      it.listens = w.time + 3.5
      w.noise('glass-note', it.x, it.y - 15)
    },
  },
  // It likes to hear what it cleans.
  hear(it, w, { name, x, y }) {
    if (name === 'glass-note' && Math.hypot(x - it.x, y - it.y) < 260)
      it.listens = Math.max(it.listens, w.time + 1.6)
  },
  prompt: (it) => (it.shut > 0 ? null : 'Stroke'),
  use(it, w) {
    it.shut = 3
    w.noise('snail', it.x, it.y - 10)
    return 'operate'
  },
  step(it, w, dt) {
    const h = w.hero
    const [left, right] = it.door.map((col) => corner[0] + col * size)
    const inside = it.x + 20 > left && it.x - 20 < right + size
    it.shut = Math.max(0, it.shut - dt)
    // Nobody in the room: it naps, but never in the door.
    const alone = Math.abs(h.x - it.x) > 640 || Math.abs(h.y - it.y) > 400
    if (it.shut > 0 || (alone && !inside) || w.time < it.listens) return
    if (it.still > 0) {
      it.still -= dt
      if (it.still <= 0 && it.felt) {
        it.open = true
        ask(it.land, it, doorway(it.door, floorAt(it, left)))
      }
      return
    }
    const nose = it.x + it.dir * 24
    if (!it.open && nose > left && nose < right + size) {
      it.felt = true
      it.still = thinks
      w.noise('snail', it.x, it.y - 10)
      return
    }
    it.x += it.dir * pace * dt
    it.moved += pace * dt
    if (it.open && (it.dir > 0 ? it.x - 20 > right + size : it.x + 20 < left)) {
      it.open = it.felt = false
      ask(it.land, it, [])
    }
    const col = colAt(it.x)
    if (col <= it.walks[0] || col >= it.walks[1]) {
      it.dir = col <= it.walks[0] ? 1 : -1
      it.still = 2
    }
    // Up a step and down again without hurry.
    const y = floorAt(it, it.x)
    it.y += Math.max(-30 * dt, Math.min(30 * dt, y - it.y))
  },
  paint(it, b, w, t) {
    const resting = it.shut > 0
    const feels = (it.still > 0 && it.felt && !it.open) || w.time < it.listens
    const long = !w.reduced && !it.still && Math.floor(it.moved / 5) % 2
    const pose = resting ? 'tucked' : feels ? 'feels' : long ? 'long' : 'out'
    if (w.time < it.listens) {
      const height = w.reduced ? 11 : 7 + R(4 * Math.sin(t * 4))
      for (let i = 0; i < 3; i++)
        b.d('#b5e1df', R(it.x) + it.dir * (13 + i * 4), R(it.y) - 22 - height - i * 2, 2, 2)
    }
    poses[pose](b, it.x, it.y + 1, it.dir)
  },
}

/**
 * - `walks` the columns between which it goes, `floor` the lowest row it creeps on
 * - `door` first and last column of the way that opens for it
 */
export const cellarSnail = (options) => ({ kind, w: 40, h: 26, free: true, ...options })
