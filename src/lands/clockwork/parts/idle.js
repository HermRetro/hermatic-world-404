import { at } from '../../kit/place.js'
import { small } from './small.js'

// The Long Quiet. Time stands there, so nothing answers in it: things only give way. Whatever is pushed goes on a
// little and then hangs where it is, and makes no sound at all.
const ink = '#1c2140'
const R = Math.round

/** A thing in the air. Each push takes it a little farther, and there it stays for as long as she is about. */
const adrift = (id, w, h, draw) =>
  small({
    id,
    layer: 1,
    w,
    h,
    free: true,
    word: 'Push',
    begins: (it) => (it.goes = 0),
    does(it, world) {
      it.goes = 14 * (Math.sign(it.x - world.hero.x) || 1)
    },
    lives(it, world, dt) {
      it.goes *= Math.exp(-dt * 0.9)
      // Never into a wall, and never so far that somebody has to go and look for it.
      it.x = Math.max(it.homeX - 60, Math.min(it.homeX + 60, it.x + it.goes * dt))
    },
    draw,
  })

const feather = adrift('still-feather', 20, 14, (b, x, y) => {
  b.line('#8fa3c4', x - 9, y - 2, x + 8, y - 10, 3)
  b.line('#dfeaf0', x - 7, y - 4, x + 8, y - 11, 2)
  b.line(ink, x - 9, y - 2, x + 9, y - 11, 1)
})
const match = adrift('still-match', 14, 18, (b, x, y) => {
  // Struck once, and it has been burning since.
  b.line('#a8744a', x - 5, y - 2, x + 2, y - 10, 2)
  b.d('#8fa3c4', x + 1, y - 15, 4, 5)
  b.d('#dfeaf0', x + 2, y - 14, 2, 3)
})
const bun = adrift('still-bun', 18, 14, (b, x, y) => {
  b.disk(ink, x, y - 7, 8, 6)
  b.disk('#6f86a8', x, y - 7, 7, 5)
  b.disk('#a9bdd0', x - 1, y - 9, 5, 2)
  // Bitten into. The crumbs have not come down yet.
  b.disk('#26304b', x + 7, y - 9, 3)
  for (const [u, v] of [[10, -4], [13, -8], [11, 1]]) b.d('#a9bdd0', x + u, y + v, 1, 1) // prettier-ignore
})
const button = adrift('still-button', 14, 14, (b, x, y) => {
  b.disk(ink, x, y - 7, 6)
  b.disk('#8fa3c4', x, y - 7, 5)
  for (const [u, v] of [[-2, -9], [1, -9], [-2, -6], [1, -6]]) b.d(ink, x + u, y + v, 2, 2) // prettier-ignore
})

/** A clock that somebody has laid on its face, on a chair. Lifted, it goes on: for one second. */
const facedown = small({
  id: 'face-down',
  w: 24,
  h: 34,
  word: 'Lift',
  lasts: 2.2,
  sounds: [[0.9, 'tick', { volume: 0.5 }]],
  draw(b, x, y, age) {
    b.d(ink, x - 9, y - 16, 18, 4)
    b.d('#5a6c90', x - 8, y - 15, 16, 2)
    for (const u of [-8, 5]) {
      b.d(ink, x + u, y - 12, 3, 12)
      b.d('#3d4b6b', x + u + 1, y - 12, 1, 12)
    }
    b.d(ink, x - 9, y - 38, 3, 22)
    b.d('#5a6c90', x - 8, y - 37, 1, 21)
    b.d(ink, x - 9, y - 32, 6, 3)
    const up = age < 2.2 ? Math.min(1, age * 3, (2.2 - age) * 3) : 0
    if (up < 0.5) {
      b.d(ink, x - 6, y - 21 - R(up * 6), 14, 5)
      return b.d('#8fa3c4', x - 5, y - 20 - R(up * 6), 12, 2)
    }
    b.disk(ink, x + 1, y - 26, 8)
    b.disk('#dfeaf0', x + 1, y - 26, 6)
    b.d(ink, x + 1, y - 31, 1, 6)
    if (age < 0.9) b.d(ink, x + 1, y - 26, 4, 1)
    else b.line(ink, x + 1, y - 26, x + 4, y - 23, 1)
  },
})

export const idle = [
  at(150, 94, facedown),
  at(130, 93, feather),
  at(155, 93, { ...bun, dy: -4 }),
  at(166, 94, { ...button, dy: -4 }),
  at(193, 95, match),
  at(207, 92, { ...feather, id: 'still-feather-2', dy: 2 }),
]
