import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { figures, headless } from '../look/figures.js'

// Where the figures of the hours wait for their turn. The bear has taken his head off, the widow plays cards. There
// are twelve hooks, and beside the twelfth hangs a mirror.
const R = Math.round
const ink = '#17101c'
// Which figure stands how many pixels from the door.
const places = [
  [9, 9], [3, 28], [6, 50], [2, 74], [12, 93], [5, 109], [1, 124], [10, 139], [7, 153], [8, 168], [11, 182],
] // prettier-ignore

const room = still(208, 48, ({ d, disk }) => {
  // Boards with a rail of hooks, a number over each.
  for (let x = 0; x < 208; x += 16) {
    d('#2f2230', x, 0, 15, 48)
    d('#3a2a36', x, 0, 2, 48)
  }
  d(ink, 0, 11, 208, 4)
  d('#a8624a', 0, 12, 208, 2)
  d('#ffcc87', 0, 12, 208, 1)
  for (let n = 0; n < 12; n++) {
    const x = 14 + n * 14
    d(ink, x, 14, 2, 4)
    d('#ffcc87', x, 16, 3, 1)
    // On some of them hangs what is not worn at home.
    if (n % 3 === 1 && n !== 10) {
      d(ink, x - 4, 18, 9, 11)
      d(['#9f514b', '#2f6d63', '#35507c'][n % 4 % 3], x - 3, 18, 7, 10)
    }
  }
  // The mirror by the last hook.
  const x = 194
  disk(ink, x, 24, 8, 11)
  disk('#d98a52', x, 24, 7, 10)
  disk('#a9d3d8', x, 24, 5, 8)
  disk('#e4f1ea', x - 2, 21, 1, 3)
}) // prettier-ignore

// The table at which the widow plays; the twins look on, one from each side.
const table = still(24, 18, ({ d }) => {
  d(ink, 1, 3, 22, 3)
  d('#8a4a43', 2, 3, 20, 2)
  d('#dd9a62', 2, 3, 20, 1)
  for (const u of [4, 18]) d(ink, u, 6, 2, 12)
  for (const [u, v] of [
    [5, 1],
    [9, 1],
    [14, 1],
  ]) {
    d(ink, u, v, 4, 2)
    d('#fff3bb', u, v, 3, 1)
  }
})

const kind = {
  layer: -4,
  start(it) {
    it.disc = null
  },
  step(it) {
    it.disc ??= it.land.things.find((one) => one.name === it.of)
  },
  light: (it) => ({ x: it.x, y: it.y - 26, radius: 110 }),
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    room(b.ctx, x, y)
    const out = it.disc?.full ? it.disc.out : null
    const left = x - 104
    for (const [hour, u] of places)
      if (hour !== out) (hour === 2 ? headless : figures[hour])(b.ctx, left + u, y)
    table(b.ctx, left + 46, y)
    if (out !== 4 && w.on(it.land, 'four')) figures[4](b.ctx, left + 199, y)
    b.d(ink, x - 1, y - 48, 2, 6)
    b.disk('#fff3bb', x, y - 41, 2)
    emit(b.ctx, x, y - 38, 120, 0xffb35c, 0.85)
  },
}

/** `of` names the disc that takes them out. */
export const greenRoom = (more) => ({ kind, w: 208, h: 48, free: true, ...more })
