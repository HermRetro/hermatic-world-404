import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { sling } from '../../kit/paint/fittings.js'
import { surfaceFrom } from '../../kit/parts/rides/path.js'
import { eighth, lengthOf } from '../../kit/tunes.js'
import { breathOf } from './breath.js'

const R = Math.round

const joint = still(84, 60, (b) => {
  b.disk(ink, 36, 32, 34, 27)
  b.disk(ink, 62, 30, 14, 11)
  b.disk('#9f514b', 36, 32, 33, 26)
  b.disk('#9f514b', 62, 30, 13, 10)
  b.disk('#c57351', 33, 27, 27, 19)
  b.disk('#ed965b', 28, 20, 16, 9)
  b.d('#ffcc87', 18, 13, 14, 2)
  // Its rind has been cut crosswise.
  for (const u of [10, 22, 34, 46]) {
    b.line('#7b4442', u, 14, u + 16, 50, 1)
    b.line('#7b4442', u + 16, 14, u, 50, 1)
  }
  b.d(ink, 70, 25, 14, 9)
  b.d('#fff3bb', 70, 26, 13, 7)
  b.d('#e8c79a', 70, 31, 13, 2)
  // Somebody has taken one bite, and the bite is as large as a door.
  b.disk(ink, 8, 42, 16, 16)
  b.ctx.save()
  b.ctx.beginPath()
  b.ctx.arc(6, 43, 15, 0, 7)
  b.ctx.clip()
  b.ctx.clearRect(0, 20, 24, 40)
  b.ctx.restore()
  for (const [u, v] of [
    [14, 29],
    [20, 35],
    [22, 43],
    [20, 51],
  ]) {
    // prettier-ignore
    b.disk(ink, u + 1, v, 3, 3)
    b.disk('#f39b9b', u + 2, v, 2, 2)
  }
})

const hamKind = {
  always: true,
  layer: -1,
  start(it, w) {
    it.roof = surfaceFrom(w, it.x, it.y - 60, 80, -1) ?? it.y - 80
  },
  paint(it, b, w) {
    // It swings by a hair with every breath of whoever is below.
    const sway = w.reduced ? 0 : R(2 * ((breathOf(w)?.level ?? 0) - 0.5))
    const x = R(it.x)
    sling(b, x, it.roof, R(it.y) - 56)
    joint(b.ctx, x + 6 + sway, R(it.y))
  },
}

/** A ham on a rope from the roof, with one bite in it. Its square is the one over the floor. */
export const ham = (more = {}) => ({ kind: hamKind, w: 80, h: 60, free: true, ...more })

const boards = still(56, 60, (b) => {
  for (const u of [0, 51]) {
    b.d(ink, u, 0, 5, 60)
    b.d('#7b4442', u + 1, 1, 3, 59)
  }
  for (const v of [17, 37, 56]) {
    b.d(ink, 0, v, 56, 4)
    b.d('#c57351', 1, v + 1, 54, 2)
    b.d('#ffcc87', 1, v + 1, 54, 1)
  }
  // Cheese, onions on a string, and three jars that say something else than what is in them.
  b.disk(ink, 15, 12, 9, 6)
  b.disk('#ffcf6d', 15, 12, 8, 5)
  b.d('#d08a5c', 8, 13, 15, 3)
  b.d(ink, 18, 7, 6, 6)
  for (const [u, v] of [
    [33, 13],
    [39, 11],
    [45, 13],
  ]) {
    // prettier-ignore
    b.disk(ink, u, v, 4, 4)
    b.disk('#c9a27a', u, v, 3, 3)
    b.d('#fff3bb', u - 1, v - 2, 2, 1)
  }
  for (const [n, [deep, light]] of [
    ['#be5152', '#d97a63'],
    ['#4d7a5e', '#84ad75'],
    ['#6b4a7c', '#9a6fa0'],
  ].entries()) {
    // prettier-ignore
    const u = 7 + 15 * n
    b.d(ink, u, 23, 12, 14)
    b.d(deep, u + 1, 27, 10, 9)
    b.d(light, u + 1, 27, 10, 2)
    b.d('#fff3bb', u + 3, 31, 6, 3)
    b.d('#8b534d', u + 1, 24, 10, 2)
  }
  // Sacks on the lowest one.
  for (const u of [8, 28]) {
    b.disk(ink, u + 8, 50, 10, 8)
    b.disk('#a5786a', u + 8, 50, 9, 7)
    b.d('#c9a27a', u + 2, 46, 9, 2)
    b.d(ink, u + 6, 41, 5, 3)
  }
})

/** Shelves with what moles call food. */
export const shelves = (more = {}) => ({
  kind: { layer: -2, paint: (it, b) => boards(b.ctx, it.x, it.y) },
  w: 56,
  h: 60,
  ...more,
})

const box = still(34, 46, (b) => {
  b.d(ink, 3, 28, 28, 18)
  b.d('#7b4442', 4, 29, 26, 16)
  b.d('#ffcc87', 4, 29, 26, 1)
  b.d('#54303f', 7, 34, 20, 8)
  b.d('#d08a5c', 16, 37, 2, 2)
  b.d(ink, 5, 26, 22, 3)
  // The horn is a flower of brass.
  b.line(ink, 25, 28, 24, 18, 5)
  b.line('#d08a5c', 25, 28, 24, 18, 3)
  b.disk(ink, 15, 11, 15, 11)
  b.disk('#d08a5c', 15, 11, 14, 10)
  b.disk('#ffcf6d', 13, 9, 11, 7)
  b.disk(ink, 14, 11, 7, 5)
  b.disk('#54303f', 14, 11, 6, 4)
})

const played = 'tune:evergreen'

const player = {
  always: true,
  layer: -1,
  reach: 14,
  start(it) {
    it.until = 0
    it.turn = 0
  },
  prompt: (it, w) => (w.found.has('item:key') && w.time > it.until ? 'Wind' : null),
  use(it, w) {
    w.noise('ratchet', it.x, it.y - 20)
    it.until = w.time + 4 * lengthOf(played)
    it.next = w.time + 0.6
    return 'operate'
  },
  step(it, w, dt) {
    const runs = w.time < it.until
    // Once somebody sends again it needs nobody to wind it. Until then it only crackles as he breathes out.
    if (runs || w.meets(it, 'deadair/carrier')) {
      it.turn += dt * 4
      if (w.time < (it.next ?? 0)) return
      it.next = w.time + lengthOf(played) + (runs ? eighth * 2 : 20)
      return void w.call(played, it.x, it.y - 34, it, 240)
    }
    const way = breathOf(w)?.way
    if (way === -1 && it.way === 1) w.noise('crackle', it.x, it.y - 34, { range: 160, soft: true })
    it.way = way
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    box(b.ctx, x, y)
    const arm = w.reduced ? 0 : R(2 * Math.sin(it.turn))
    b.d('#1a0f22', x - 11, y - 21, 19, 2)
    b.d('#d9655a', x - 3 + arm, y - 21, 3, 1)
    b.d(ink, x + 14, y - 12 + arm, 5, 3)
  },
}

/** A gramophone nobody has wound for years. `item:key` fits it. */
export const gramophone = (more = {}) => ({ kind: player, w: 34, h: 46, ...more })
