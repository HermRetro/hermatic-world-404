import { emit } from '../../../lighting/lights.js'
import { poses } from '../../kit/behind/marks.js'
import { still } from '../../kit/paint/decor.js'
import { toward } from '../../kit/parts/machinery.js'

// A tin woman in a glass case, wound up long ago. She does what she sees, half a second late: she walks as far as
// her case goes, she hops, and when somebody sits down before it she lets herself down into the floor and sits as
// well. After a while she has run down, and goes on once somebody sits with her.
const R = Math.round
const ink = '#17101c'
const [deep, dark, face, light, rim, cream] = ['#3a2030', '#5c344a', '#a8624a', '#d98a52', '#ffcc87', '#fff3bb'] // prettier-ignore
const [wide, tall] = [104, 50]
const span = 34
const late = 60
// So deep is the hole she sits in, and so long she goes.
const hole = 9
const runs = 26

// Where her two feet are, by pose.
const feet = [
  [-4, 1],
  [-6, 4],
  [-2, -1],
  [-6, 3],
]
const show = poses(
  26,
  34,
  ({ d, disk }, n) => {
    // 0 stands, 1 and 2 walks, 3 hops, 4 sits, 5 has run down.
    const low = n === 4 ? 6 : 0
    const nod = n === 5 ? 2 : 0
    if (n === 4) {
      d(ink, -5, -5, 15, 5)
      d('#605878', -4, -4, 13, 3)
      d(ink, 8, -6, 4, 6)
    } else
      for (const [k, u] of (feet[n] ?? feet[0]).entries()) {
        const up = n === 3 ? 3 + 2 * k : 0
        d(ink, u, -9, 4, 9 - up)
        d('#605878', u + 1, -9, 2, 8 - up)
        d(ink, u, -2 - up, 5, 2)
      }
    // Her skirt is a bell of tin with a seam.
    for (let v = 0; v < 8; v++) {
      const w = 4 + v * 0.5
      d(ink, -w - 1, -17 + v + low, 2 * w + 2, 1)
      d('#9f514b', -w, -17 + v + low, 2 * w, 1)
      d('#cf7a5a', -w, -17 + v + low, 2, 1)
    }
    d(rim, -7, -10 + low, 14, 1)
    // The key in her back.
    d(ink, -12, -17 + low, 7, 2)
    d(ink, -14, -20 + low, 4, 8)
    d(light, -13, -19 + low, 2, 6)
    // Arms: tin, bent once and for all.
    d(ink, 3, -16 + low + nod, 7, 3)
    d('#a9a2c0', 4, -15 + low + nod, 5, 1)
    disk(ink, nod, -23 + low + nod, 7)
    disk('#e8c9a0', nod, -23 + low + nod, 5)
    d('#6d3a40', nod - 5, -29 + low + nod, 11, 4)
    d('#6d3a40', nod - 6, -27 + low + nod, 3, 6)
    d(ink, nod + 1, -24 + low + nod, 1, n === 5 ? 1 : 2)
    d(ink, nod + 4, -24 + low + nod, 1, n === 5 ? 1 : 2)
    d('#cf7a5a', nod + 2, -21 + low + nod, 2, 1)
  },
  32,
)

const back = still(wide, tall + 16, ({ d }) => {
  // Rods to the boards overhead.
  for (const u of [8, wide - 11]) {
    d(ink, u, 0, 4, 10)
    d(light, u + 1, 0, 1, 10)
  }
  d(ink, 0, 8, wide, tall + 8)
  d('#22393c', 2, 14, wide - 4, tall - 12)
  d('#294546', 2, 14, wide - 4, 8)
  for (let u = 8; u < wide - 6; u += 12) d('#3d5a52', u, 20 + (u % 24 ? 0 : 6), 2, 2)
  // Her floor is a box, and there is a hole in it.
  const y = 8 + tall - 10
  d(dark, 2, y, wide - 4, 14)
  d(light, 2, y, wide - 4, 2)
  d(cream, 2, y, wide - 4, 1)
  d('#120c18', wide / 2 - 9, y, 20, hole + 1)
  d(face, wide / 2 - 9, y + hole, 20, 2)
})
const front = still(wide, tall + 16, ({ d }) => {
  d(face, 0, 8, wide, 5)
  d(rim, 0, 8, wide, 1)
  d(face, 0, tall + 11, wide, 4)
  d(rim, 0, tall + 11, wide, 1)
  for (const u of [0, wide - 3]) d(light, u, 8, 3, tall + 7)
  // A glint across the glass, thin enough to see her through.
  for (let v = 0; v < 26; v += 1) d('#a9d3d830', 20 - (v >> 1), 16 + v, 5, 1)
  for (let v = 0; v < 18; v += 1) d('#a9d3d830', 90 - (v >> 1), 18 + v, 2, 1)
  d(ink, wide / 2 - 16, tall + 7, 32, 7)
  d(deep, wide / 2 - 15, tall + 8, 30, 5)
  for (const u of [-9, -2, 5]) d(rim, wide / 2 + u, tall + 10, 5, 1)
})

const kind = {
  layer: -3,
  start(it) {
    it.past = Array.from({ length: late }, () => ({ dx: 0, up: 0, sits: false, dir: 1 }))
    it.at = it.u = it.up = it.down = it.walks = it.ran = 0
    it.dir = 1
    it.sits = false
  },
  step(it, w, dt) {
    const h = w.hero
    const now = it.past[it.at]
    const { dx, up, sits, dir } = now
    now.dx = h.vx * dt
    now.up = h.ground || h.hold || h.ride ? 0 : Math.max(0, h.lastFloor - h.y)
    now.sits = h.sit > 0.2
    now.dir = h.dir
    it.at = (it.at + 1) % late
    if (it.ran > runs) {
      if (sits && w.quiet >= 1) {
        it.ran = 0
        w.noise('key-ratchet', it.x, it.y - 30, { volume: 0.5 })
      }
      return
    }
    if (dx || up || sits) it.ran += dt
    if (it.ran > runs) w.noise('key-tock', it.x, it.y - 30, { volume: 0.5 })
    const was = it.sits
    it.sits = sits
    if (sits) {
      // First to the hole, then down, and only then she sits.
      it.up = 0
      const left = it.u
      it.u = toward(it.u, 0, dt * 60)
      it.walks = left ? it.walks + dt * 60 : 0
      if (left) it.dir = -Math.sign(left)
      else {
        const before = it.down
        it.down = toward(it.down, hole, dt * 14)
        if (before < hole && it.down === hole) w.noise('settle', it.x, it.y - 20, { volume: 0.5 })
      }
      return
    }
    if (was) w.noise('tick', it.x, it.y - 30, { volume: 0.6 })
    it.down = toward(it.down, 0, dt * 30)
    if (it.down) return
    it.dir = dir
    const x = Math.max(-span, Math.min(span, it.u + dx * 0.4))
    it.walks = x === it.u ? 0 : it.walks + Math.abs(dx) * 0.4
    it.u = x
    it.up = Math.min(12, up * 0.3)
  },
  light: (it) => ({ x: it.x, y: it.y - 40, radius: 56 }),
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    back(b.ctx, x, y)
    // As long as she stands there is a lid on it.
    if (!it.down) {
      b.d(dark, x - 9, y - 18, 20, 12)
      b.d(cream, x - 9, y - 18, 20, 1)
      b.d(light, x - 9, y - 17, 20, 1)
    }
    const slow = it.ran > runs
    const pose = slow ? 5 : it.down === hole ? 4 : it.up > 1 ? 3 : it.walks && !w.reduced ? 1 + (Math.floor(it.walks / 5) % 2) : 0 // prettier-ignore
    b.ctx.save()
    b.ctx.beginPath()
    b.ctx.rect(x - wide / 2 + 3, y - tall - 5, wide - 6, tall - 9 + hole)
    b.ctx.clip()
    show(b.ctx, x + it.u, y - 18 + it.down - it.up, pose, it.dir < 0)
    b.ctx.restore()
    front(b.ctx, x, y)
    emit(b.ctx, x, y - 34, 62, 0xffc98a, 0.75)
  },
}

/** Its foot is the lower edge of the case, `tall` pixels and two rods under the boards that carry it. */
export const tinCopy = (more) => ({ kind, w: wide, h: tall + 16, free: true, ...more })
export const caseTall = tall + 16
