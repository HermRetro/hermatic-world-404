import { ink, cream, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { slide } from '../../kit/parts/rides/slide.js'
import { lamp, wood } from '../../kit/parts/rides/art.js'
import { done } from '../../kit/parts/finds/done.js'
import { still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'
import { greats } from '../../squares/list.js'
import { prompts } from '../../words.js'
import { afterwards, birds, foremost, ground, landmark } from './landmark.js'

// The sequoia. Where the piece was taken out of its cut face there is a door in it now, and behind the door a slide
// down one of its roots. It leads past a room in which the tree has kept its years, and what has been mended this year.
const R = Math.round
const S = Math.sin
const middle = -1947
const foot = ground(middle)
const opened = 'road/sequoia'
/** The room in the root. */
const room = { x: -1640, y: 372 }

// ---- the door in the bark

const radius = 27
const doorway = still(120, 80, (b) => {
  const { d, disk } = b
  const [x, y] = [60, 78 - radius]
  disk(ink, x, y, radius + 5)
  disk(wood.light, x, y, radius + 4)
  disk(wood.face, x + 1, y + 1, radius + 3)
  disk(ink, x, y, radius + 1)
  disk('#3b2036', x, y, radius)
  disk('#7a3f42', x, y + 3, radius - 5)
  disk('#c86d5d', x, y + 8, radius - 11)
  disk('#ffc571', x, y + 12, radius - 17)
  // Its floor is level, and the rest of the ring is a step.
  d(ink, x - 24, y + radius - 5, 48, 9)
  d(wood.dark, x - 23, y + radius - 4, 46, 7)
  d(wood.light, x - 23, y + radius - 4, 46, 1)
  // The door itself stands open to the west, seen from its edge, with a handle that was left over.
  for (let j = -radius; j <= radius; j++) {
    const half = R(Math.sqrt(radius * radius - j * j) * 0.36)
    d(ink, x - 41 - half, y + j, 2 * half + 2)
    if (Math.abs(j) < radius - 1) {
      d('#6d3746', x - 40 - half, y + j, 2 * half)
      d(speck(j >> 2, 3) > 0.5 ? '#8f4d50' : '#b06a5c', x - 40 - half, y + j, half)
    }
  }
  d(ink, x - 34, y - 3, 5, 9)
  d('#c8434f', x - 33, y - 2, 3, 7)
  d(peach, x - 33, y - 2, 1, 3)
})
const door = landmark('samehill', {
  id: 'bark-door',
  mend: (it, w) => w.noise('door', middle, foot - 28, { size: 2 }),
  x: middle,
  y: foot,
  w: 130,
  h: 90,
  layer: 1,
  whole: {
    atop(it, b, w) {
      if (!w.found.has(opened)) return
      doorway(b.ctx, middle, foot + 1)
      emit(b.ctx, middle, foot - 20, 48, undefined, 0.7)
    },
  },
})

const way = slide({
  id: 'root-slide',
  x: middle,
  y: foot,
  free: true,
  to: [
    { x: -1884, y: 280, bend: 60 },
    { x: -1730, y: 356, bend: 60 },
    { x: -1580, y: 390, bend: 60 },
    { x: -1500, y: 484, bend: 40 },
    { trail: 'Root Hollow', x: -1405 },
  ],
  halfway: { x: -1648, y: room.y },
})

// ---- the year room

const lands = Object.keys(greats)
const [cx, cy] = [48, 36]
/** Where on the rings the mark of each landmark is. */
const marks = lands.map((_, n) => {
  const a = -2.5 + n * 0.79
  const r = 13 + (n % 3) * 7
  return { x: R(cx + r * Math.cos(a)), y: R(cy + r * Math.sin(a) * 0.96) }
})
const tones = ['#8a5146', '#dba06c', '#efbd84']
const rings = still(100, 78, (b) => {
  const { d } = b
  const size = 36
  for (let v = -size; v <= size; v++)
    for (let u = -size; u <= size; u++) {
      const turn = Math.atan2(v, u)
      // One year somebody leaned against it, and all the years after that go round the place.
      const dent = Math.abs(turn - 0.5) < 0.42 ? 5 * Math.cos(((turn - 0.5) / 0.42) * 1.57) : 0
      const r = Math.hypot(u, v) + dent * Math.min(1, Math.hypot(u, v) / 26)
      if (r > size) continue
      const ring = (r + S(turn * 3) * 0.8) % 4
      d(
        r > size - 1 ? ink : r > size - 4 ? '#6d3746' : ring < 1 ? tones[0] : tones[u + v < 0 ? 2 : 1],
        cx + u,
        cy + v,
      )
    }
})

const homes = (w) => lands.map((land) => w.on(null, 'road/home-' + land))
const yearring = {
  layer: -2,
  reach: 26,
  sign: { x: 0, y: -22 },
  prompt: () => prompts.touch,
  use(it, w) {
    it.warm = w.time
    w.noise('chime', it.x, it.y - 40, { soft: true })
    done(w, it)
    return 'operate'
  },
  paint(it, b, w, t) {
    const { x, y } = it
    const [left, top] = [x - 50, y - 78]
    rings(b.ctx, x, y)
    const mended = homes(w)
    const next = mended.indexOf(false)
    const age = w.time - (it.warm ?? -9)
    for (const [n, at] of marks.entries()) {
      const [u, v] = [left + at.x, top + at.y]
      if (mended[n]) {
        const warm = age < 4 ? 1 - age / 4 : 0
        b.d(ink, u - 3, v - 3, 7, 7)
        b.d('#ed965b', u - 2, v - 2, 5, 5)
        b.d(cream, u - 1, v - 1, 3, 3)
        emit(b.ctx, u, v, 14 + R(26 * warm), undefined, 0.5 + 0.5 * warm)
      } else if (n === next) {
        // The one that would come next is only scratched in.
        const faint = w.reduced || Math.floor(t * 1.2) % 3
        if (!faint) continue
        for (const k of [-3, 3]) {
          b.d('#8a5146', u + k, v - 3, 1, 7)
          b.d('#8a5146', u - 3, v + k, 7, 1)
        }
      }
    }
    lamp(b, x + 44, y - 60)
    emit(b.ctx, x + 44, y - 52, 60, undefined, 0.8)
    // Something to sit on while one counts.
    b.d(ink, x - 42, y - 11, 20, 11)
    b.d('#8f4d50', x - 41, y - 8, 18, 8)
    b.d('#e3b080', x - 41, y - 10, 18, 3)
    b.d('#8a5146', x - 36, y - 9, 8, 1)
  },
}

export const samehill = [
  foremost('samehill', { after: opened, tones: ['#84444a', '#ffd091'] }),
  door,
  birds('samehill', middle, 60),
  { kind: yearring, id: 'yearroom', x: room.x + 18, y: room.y, w: 72, h: 76, free: true },
  afterwards('samehill', [way], opened),
]
