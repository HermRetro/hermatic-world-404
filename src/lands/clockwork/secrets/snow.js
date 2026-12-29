import { owl } from '../../kit/parts/creatures/index.js'
import { snowy } from '../../kit/parts/creatures/coats.js'
import { skySquare } from '../../kit/parts/finds/skysquare.js'
import { label } from '../../kit/parts/notes/label.js'
import { note } from '../../kit/parts/notes/note.js'
import { square } from '../../kit/parts/squares/square.js'
import { at } from '../../kit/place.js'
import { still } from '../../kit/paint/decor.js'
import { drawn } from '../../kit/text/pages.js'
import drawings from '../drawings.js'
import { rocker } from '../parts/rocker.js'
import { small, sway } from '../parts/small.js'
import { labels, papers } from '../texts.js'

// The Snow Window. A scale weighs what falls on the mountain; when there is enough of it, it pulls a cord, and the
// shutter with the carved heads opens on whoever makes the snow.
const ink = '#17101c'
const R = Math.round
const leaves = drawn(papers, drawings)
// So long it has to fall before the pan is heavy, in seconds.
const heavy = 5
// Up here everything that falls is snow.
const falls = new Set(['snow', 'rain', 'storm'])

const post = still(70, 72, ({ d, line }) => {
  d(ink, 32, 10, 6, 62)
  d('#8a4a43', 33, 11, 4, 60)
  d('#ed965b', 33, 11, 1, 60)
  line(ink, 35, 40, 48, 70, 3)
  d(ink, 24, 68, 22, 4)
  d('#a8624a', 25, 69, 20, 2)
})

const scale = small({
  id: 'scale',
  layer: -2,
  w: 60,
  h: 70,
  word: null,
  begins(it, w) {
    it.full = w.on(it.land, 'snow-door') ? 1 : 0
  },
  lives(it, w, dt) {
    if (it.full === 1) return
    // The same white dust caps the sill when it is clear. A gust
    // blowing from the drift at the left shakes it into the pan.
    const flurry = w.gear.tools.pocket.wind(it.x-24,it.y-24)>0
    if (flurry && w.ticks % 20 === 0)
      w.puff({x:it.x-50,y:it.y-64, vx:46,vy:-24,spread:12, count:3,gravity:100,life:0.65,colors:['#eafff6','#a9d3d8']})
    const rate = flurry ? 2 : falls.has(w.weather()) ? 1 : 0
    it.full = rate ? Math.min(1, it.full + dt*rate / heavy) : Math.max(0, it.full - dt / 20)
    if (it.full < 1) return
    w.noise('settle', it.x, it.y - 40)
    w.noise('rope', it.x + 30, it.y - 60)
    w.set(it.land, 'snow-door', true, true)
  },
  draw(b, x, y, age, it, w) {
    post(b.ctx, x, y)
    const lean = R(9 * (it.full ** 2 * 2 - 1))
    // The beam, the pan that catches and the weight that says how much is enough.
    b.line(ink, x - 26, y - 58 + lean, x + 26, y - 58 - lean, 4)
    b.line('#d98a52', x - 25, y - 58 + lean, x + 26, y - 58 - lean, 2)
    b.disk(ink, x, y - 58, 4)
    b.disk('#ffcc87', x, y - 58, 2)
    const pan = y - 38 + lean
    for (const u of [-9, 9]) b.line(ink, x - 26, y - 56 + lean, x - 26 + u, pan, 1)
    b.d(ink, x - 38, pan, 24, 5)
    b.d('#a9a2c0', x - 37, pan + 1, 22, 2)
    const high = R(7 * it.full)
    for (let n = 0; n < high; n++) b.d(n ? '#fff3dc' : '#cfe2f4', x - 36 + n, pan - n, 20 - 2 * n, 1)
    const low = y - 40 - lean
    b.d(ink, x + 26, y - 56 - lean, 1, low - y + 58 + lean)
    b.d(ink, x + 20, low, 13, 13)
    b.d('#6d3945', x + 21, low + 1, 11, 11)
    b.d('#d98a52', x + 21, low + 1, 11, 2)
    // A snowflake cut into it.
    for (const [u, v, a, c] of [[0, -3, 1, 7], [-3, 0, 7, 1], [-2, -2, 1, 1], [2, -2, 1, 1], [-2, 2, 1, 1], [2, 2, 1, 1]]) b.d('#fff3dc', x + 26 + u, low + 6 + v, a, c) // prettier-ignore
  },
}) // prettier-ignore

/** Half a house of ice, built by somebody who only wanted to sit out of the wind. */
const hut = still(136, 70, ({ d }, w, h) => {
  const tones = ['#5f86a8', '#8fb0d8', '#cfe2f4', '#fff3dc']
  const inside = (u, v) => (u / 58) ** 2 + ((h - v) / 60) ** 2
  for (let v = 0; v < h; v++)
    for (let u = -67; u < 67; u++) {
      const outer = (u / 67) ** 2 + ((h - v) / 69) ** 2
      if (outer > 1) continue
      const hollow = inside(u, v) < 1
      if (hollow) {
        const deep = inside(u, v) + (((u + v) & 1) ? 0.05 : 0)
        d(deep > 0.8 ? '#2f4a72' : deep > 0.45 ? '#263c62' : '#1f3154', w / 2 + u, v)
        continue
      }
      const a = Math.atan2(h - v, u)
      const brick = Math.floor(a * 9)
      const joint = Math.abs((a * 9) % 1) < 0.1
      d(outer > 0.96 ? ink : joint ? tones[0] : tones[1 + ((brick * 7) % 2)], w / 2 + u, v)
      if (outer < 0.96 && outer > 0.92 && u < 20) d(tones[3], w / 2 + u, v)
    }
  // Bricks of the wall behind, and a bench of the same.
  for (let r = 0; r < 4; r++)
    for (let u = -40 + (r % 2) * 9; u < 44; u += 18) {
      d('#3a5a86', w / 2 + u, h - 12 - r * 11, 14, 1)
      d('#3a5a86', w / 2 + u, h - 12 - r * 11, 1, 6)
    }
  d(ink, w / 2 - 48, h - 11, 34, 11)
  d('#8fb0d8', w / 2 - 47, h - 10, 32, 10)
  d('#fff3dc', w / 2 - 47, h - 10, 32, 2)
  d('#9f514b', w / 2 - 44, h - 12, 24, 3)
  d('#ffcc87', w / 2 - 44, h - 12, 24, 1)
}) // prettier-ignore
const iceHut = small({
  id: 'ice-hut',
  layer: -3,
  w: 134,
  h: 70,
  draw: (b, x, y) => hut(b.ctx, x, y + 1),
})

/** The sieve itself. It is very fine, and it still works a little. */
const sieve = small({
  id: 'sieve',
  w: 24,
  h: 22,
  word: 'Lift',
  lasts: 1.6,
  sounds: ['wood', [0.3, 'snow'], [0.7, 'snow', { volume: 0.6 }]],
  draw(b, x, y, age) {
    const up = age < 1.6 ? R(12 * Math.sin((age / 1.6) * Math.PI)) : 0
    const u = R(sway(age, 1.6, 3, 24))
    b.d(ink, x - 12 + u, y - 9 - up, 24, 9)
    b.d('#c57351', x - 11 + u, y - 8 - up, 22, 7)
    b.d('#ffcc87', x - 11 + u, y - 8 - up, 22, 1)
    for (let n = 0; n < 10; n++) b.d('#fff3dc', x - 10 + u + n * 2, y - 1 - up, 1, 1)
    if (age >= 1.6 || !up) return
    for (let n = 0; n < 9; n++) {
      const v = (age * 1.8 + n * 0.37) % 1
      b.d('#fff3dc', x - 9 + ((n * 7) % 19), y - up + R(v * up), 1, 1)
    }
  },
})

/** Somebody small has built somebody smaller. */
const snowman = small({
  id: 'snowman',
  w: 18,
  h: 24,
  word: 'Poke',
  lasts: 2,
  sounds: ['step snow', [1.5, 'pop']],
  draw(b, x, y, age) {
    for (const [v, r] of [[-6, 7], [-16, 5]]) {
      b.disk('#5f86a8', x, y + v, r + 1)
      b.disk('#cfe2f4', x, y + v, r)
      b.disk('#fff3dc', x - 1, y + v - 1, r - 2)
    }
    b.d(ink, x - 3, y - 18, 1, 1)
    b.d(ink, x + 1, y - 18, 1, 1)
    // The nose falls off. After a while he thinks of putting it back.
    const off = age < 2 && age > 0.05
    const v = off ? (age < 1.5 ? Math.min(14, R(60 * age * age)) : R(14 * (1 - (age - 1.5) * 2))) : 0
    b.d('#ed965b', x - 1 + (off ? 5 : 0), y - 16 + v, off ? 2 : 4, 2)
    b.d('#9f514b', x - 4, y - 12, 9, 2)
    b.d('#9f514b', x + 3, y - 12, 2, 6)
    b.d(ink, x - 4, y - 23, 8, 3)
    b.d(ink, x - 6, y - 21, 12, 1)
  },
}) // prettier-ignore

/** A hat box in the attic. Something has lived in it and eaten the hat. */
const hatBox = small({
  id: 'hat-box',
  w: 24,
  h: 20,
  word: 'Lift',
  lasts: 3,
  sounds: ['paper', [0.2, 'moth'], [2.6, 'thud', { volume: 0.3 }]],
  draw(b, x, y, age, it, w) {
    const lid = age < 3 ? R(9 * Math.min(1, age * 5, (3 - age) * 5)) : 0
    b.d(ink, x - 11, y - 15, 22, 15)
    for (let n = 0; n < 5; n++) b.d(n % 2 ? '#4fa088' : '#f2e3c4', x - 10 + n * 4, y - 14, 4, 13)
    b.d(ink, x - 13, y - 18 - lid, 26, 5)
    b.d('#4fa088', x - 12, y - 17 - lid, 24, 3)
    b.d('#9fd8c0', x - 12, y - 17 - lid, 24, 1)
    if (age >= 3 || w.reduced) return
    const [u, v] = [16 * Math.sin(age * 2.4), -20 - 14 * Math.sin(age * 1.05)]
    const flap = Math.floor(age * 16) % 2
    b.d('#e8d8c8', x + R(u) - 2 - flap, y + R(v), 2, 3 - flap)
    b.d('#e8d8c8', x + R(u) + 1 + flap, y + R(v), 2, 3 - flap)
    b.d(ink, x + R(u), y + R(v), 1, 3)
  },
})

export const snow = [
  at(181, 17, scale),
  at(183, 17, square({ art: 'clockwork-3', roam: 8 })),
  at(174, 17, { ...iceHut, dx: -4 }),
  at(175, 17, { ...sieve, dx: 4 }),
  at(173, 17, skySquare({ sky: 'snow' })),
  at(172, 16, note({ id: 'clockwork-snow', leaves: leaves.snow, look: 'letter', lies: 'pinned', stays: true, free: true, dy: -6 })), // prettier-ignore
  at(178, 17, snowman),
  at(166, 16, owl({ id: 'snow-owl', dye: snowy, perches: [[130, -20], [40, 16]] })), // prettier-ignore
  at(191, 17, rocker({ id: 'rocking-horse' })),
  at(195, 17, label({ text: labels.rockingHorse, look: 'stake', width: 84, layer: 1, dx: 8 })),
  at(198, 17, hatBox),
] // prettier-ignore
