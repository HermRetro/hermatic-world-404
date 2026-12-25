import { label } from '../../kit/parts/notes/label.js'
import { note } from '../../kit/parts/notes/note.js'
import { hole } from '../../kit/parts/squares/hole.js'
import { at } from '../../kit/place.js'
import { still } from '../../kit/paint/decor.js'
import { cupboard } from '../parts/cupboard.js'
import { doilyMole } from '../parts/doilymole.js'
import { small, sway } from '../parts/small.js'
import { labels, signs } from '../texts.js'

// Between the shelves: a piece of wallpaper that is missing, a hill where no hill belongs, and toys that would like
// to be asked.
const ink = '#17101c'
const R = Math.round

/** A humming top. It takes its time to fall over. */
const top = small({
  id: 'top',
  w: 18,
  h: 20,
  word: 'Turn',
  lasts: 6,
  sounds: [
    [0, 'key-spring'],
    [0.3, 'fork-hum'],
    [2.6, 'fork-hum', { volume: 0.5 }],
    [5.6, 'wood'],
  ],
  draw(b, x, y, age) {
    const goes = age < 5.6
    const lean = goes ? R(Math.max(0, age - 3) * 1.6 * Math.sin(age * 9)) : 6
    const bands = ['#9f514b', '#ffcc87', '#2f6d63', '#ffcc87', '#35507c']
    for (let v = 0; v < 13; v++) {
      const half = v < 6 ? 2 + v : 14 - v
      const u = R((lean * (13 - v)) / 13)
      b.d(ink, x - half - 1 + u, y - 14 + v, 2 * half + 2, 1)
      b.d(bands[Math.min(4, v >> 1)], x - half + u, y - 14 + v, 2 * half, 1)
      if (goes) b.d('#fff3bb', x - half + u + R((age * 40 + v * 3) % Math.max(1, 2 * half - 2)), y - 14 + v, 2, 1)
      else b.d('#fff3bb', x - half + u + 2, y - 14 + v, 2, 1)
    }
    b.d(ink, x + lean - 1, y - 18, 3, 4)
    b.d(ink, x - 1, y - 2, 2, 2)
  },
}) // prettier-ignore

const globe = still(22, 26, ({ d, disk }) => {
  disk(ink, 11, 11, 10)
  disk('#35507c', 11, 11, 9)
  disk('#1f3154', 11, 12, 7)
  // The mountain, and a light in it.
  for (let v = 0; v < 8; v++) d('#8fb0d8', 11 - v, 10 + v, 2 * v + 1, 1)
  d('#ffcc87', 10, 14, 2, 2)
  d('#fff3dc', 10, 10, 3, 2)
  d('#d5e4f0', 5, 5, 3, 1)
  d('#d5e4f0', 4, 6, 1, 3)
  d(ink, 3, 19, 16, 7)
  d('#9f514b', 4, 20, 14, 5)
  d('#ed965b', 4, 20, 14, 1)
})
/** Somebody has a very small mountain, and it is snowing on it whenever anybody asks. */
const snowGlobe = small({
  id: 'snow-globe',
  w: 22,
  h: 26,
  word: 'Turn',
  lasts: 5,
  sounds: [
    [0, 'glass-tap'],
    [0.4, 'glass-chime'],
  ],
  draw(b, x, y, age) {
    const up = age < 0.4 ? R(6 * Math.sin((age / 0.4) * Math.PI)) : 0
    globe(b.ctx, x, y - up)
    if (age >= 5) return
    for (let n = 0; n < 11; n++) {
      const v = Math.min(12, ((n * 5) % 9) + age * (1.6 + (n % 3)))
      const u = ((n * 7) % 13) - 6
      if (Math.hypot(u, v - 6) < 8) b.d('#fff6dc', x + u + R(Math.sin(age * 2 + n)), y - 21 - up + R(v), 1, 1)
    }
  },
}) // prettier-ignore

/** A duck on wheels. It rolls as far as its string, and somebody has been pulling it back for years. */
const pullDuck = small({
  id: 'pull-duck',
  w: 24,
  h: 20,
  word: 'Push',
  lasts: 2.6,
  sounds: [
    [0, 'duck'],
    [0.2, 'wheels'],
    [1.6, 'ratchet'],
  ],
  draw(b, x, y, age) {
    const u = age < 2.6 ? R(26 * Math.sin((age / 2.6) * Math.PI)) : 0
    b.line(ink, x - 16, y - 2, x + u - 8, y - 5, 1)
    b.d('#9f514b', x - 18, y - 4, 3, 4)
    const at = x + u
    b.d(ink, at - 9, y - 6, 18, 4)
    b.d('#c57351', at - 8, y - 5, 16, 2)
    b.disk(ink, at - 1, y - 10, 8, 5)
    b.disk('#ffcc87', at - 1, y - 10, 7, 4)
    b.d('#efa855', at - 5, y - 10, 6, 3)
    b.disk(ink, at + 6, y - 16, 4)
    b.disk('#ffcc87', at + 6, y - 16, 3)
    b.d(ink, at + 6, y - 17, 1, 2)
    b.d('#9f514b', at + 10, y - 16, 4, 2)
    for (const k of [-5, 5]) {
      b.disk(ink, at + k, y - 2, 3)
      b.d('#d98a52', at + k + R(Math.cos(u * 0.4)), y - 2 + R(Math.sin(u * 0.4)), 1, 1)
    }
  },
})

/** A doll that shuts her eyes when she is touched, as if that was the arrangement. */
const doll = small({
  id: 'doll',
  w: 18,
  h: 30,
  word: 'Tap',
  lasts: 1.6,
  sounds: [
    [0, 'porcelain'],
    [1.2, 'music-box'],
  ],
  draw(b, x, y, age) {
    const u = R(sway(age, 1.6, 2, 8))
    for (let v = 0; v < 14; v++) b.d(v % 13 ? '#35507c' : ink, x - 3 - (v >> 1), y - 14 + v, 7 + 2 * (v >> 1), 1)
    b.d('#fff3dc', x - 8, y - 3, 17, 1)
    b.d('#d9a273', x - 7, y - 12, 3, 5)
    b.d('#d9a273', x + 5, y - 12, 3, 5)
    b.disk(ink, x + u, y - 20, 8)
    b.disk('#f3d3a8', x + u, y - 20, 7)
    b.disk('#9f514b', x + u, y - 25, 7, 3)
    b.d('#9f514b', x + u - 8, y - 25, 3, 9)
    b.d('#9f514b', x + u + 6, y - 25, 3, 9)
    for (const k of [-3, 3]) b.d(ink, x + u + k, age < 1.2 ? y - 18 : y - 20, 2, age < 1.2 ? 1 : 3)
    b.d('#c4552f', x + u, y - 15, 2, 1)
  },
}) // prettier-ignore

export const shop = [
  at(177, 35, cupboard({ id: 'paints' })),
  at(177, 35, hole({ art: 'mines-3', keep: 'cupboard', view: 'page' })),
  at(176, 35, note({ id: 'clockwork-paints', leaves: signs.paintCupboard, look: 'notice', lies: 'pinned', stays: true, when: 'cupboard', dx: -8 })), // prettier-ignore
  at(180, 26, doilyMole({ id: 'doily-mole' })),
  at(174, 23, top),
  at(181, 23, pullDuck),
  at(172, 26, snowGlobe),
  at(189, 20, doll),
  at(185, 26, label({ text: labels.emptyShelf, look: 'tag', width: 60, up: 8, free: true })),
] // prettier-ignore
