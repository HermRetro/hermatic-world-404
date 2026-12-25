import { jackdaw, magpie } from '../../kit/parts/creatures/index.js'
import { find } from '../../kit/parts/finds/find.js'
import { skySquare } from '../../kit/parts/finds/skysquare.js'
import { sign } from '../../kit/parts/notes/sign.js'
import { mention } from '../../kit/parts/notes/shared.js'
import { at } from '../../kit/place.js'
import { chalk, ink, silk, wood } from '../look/tones.js'
import { roller } from '../parts/roller.js'
import { swing, toy } from '../parts/toy.js'
import { papers, signs } from '../texts.js'

// The Horn from inside and on top: the room for falling stars, the bed nobody has slept in, and a jackdaw who
// lives as far out as one can.
const R = Math.round

// Seven telescopes made of tins, all of them pointing down. Each knows one place worth a look, in squares.
const views = [
  [22, 40],
  [82, 42],
  [105, 87],
  [147, 60],
  [134, 60],
  [184, 60],
  [209, 24],
]
const apart = 13
const from = -((views.length - 1) * apart) / 2
const which = (it, w) => Math.max(0, Math.min(views.length - 1, R((w.hero.x - it.x - from) / apart)))
const telescopes = toy({
  id: 'telescopes',
  w: 96,
  h: 30,
  reach: 4,
  layer: -2,
  asks: 'Look through',
  begin(it) {
    it.sign = { x: 0, y: 6 }
    it.last = 0
  },
  lives: (it, w) => (it.sign.x = from + apart * which(it, w)),
  does(it, w) {
    it.last = which(it, w)
    const [col, row] = views[it.last]
    w.noise('lens-tap', it.x + from + apart * it.last, it.y - 20)
    w.glance(it.land.left + col * 16 + 8, it.land.top + row * 16, 2.2)
  },
  draw({ d, line }, now) {
    d(ink, -47, -13, 94, 4)
    d(wood[2], -46, -12, 92, 2)
    d(wood[0], -46, -12, 92, 1)
    for (const u of [-44, 41]) d(wood[3], u, -9, 3, 9)
    for (const [n] of views.entries()) {
      const x = from + n * apart
      const nod = now.it.last === n ? R(2 * swing(now, 8, 2)) : 0
      const tone = [silk[1], chalk[2], '#94a6d0', silk[0], chalk[3], '#b98a7c', chalk[1]][n]
      line(ink, x + 4, -24 + nod, x - 3, -13, 7)
      line(tone, x + 4, -24 + nod, x - 2, -14, 5)
      line(chalk[0], x + 2, -24 + nod, x - 4, -15)
      d(ink, x + 1, -28 + nod, 6, 3)
      d(chalk[4], x + 2, -27 + nod, 4, 1)
    }
  },
})

// Somebody small stands on the wall and throws stars by the handful out of a bucket.
const drawing = {
  layer: -5,
  step: (it, w) => mention(it, w, papers.stars.shows),
  paint(it, { d, line, disk }) {
    const [x, y] = [R(it.x), R(it.y)]
    const tone = chalk[1]
    line(tone, x, y, x + 4, y - 8)
    line(tone, x + 8, y, x + 4, y - 8)
    line(tone, x + 4, y - 8, x + 4, y - 17)
    disk(tone, x + 4, y - 21, 4)
    disk('#41395a', x + 4, y - 21, 3)
    line(tone, x + 4, y - 15, x - 3, y - 20)
    line(tone, x + 4, y - 15, x + 11, y - 12)
    line(tone, x + 9, y - 11, x + 11, y - 4)
    line(tone, x + 17, y - 11, x + 15, y - 4)
    line(tone, x + 9, y - 11, x + 17, y - 11)
    line(tone, x + 11, y - 4, x + 15, y - 4)
    for (const [u, v] of [
      [-9, -24],
      [-16, -20],
      [-21, -28],
      [-28, -17],
      [-33, -25],
      [-14, -31],
      [13, -13],
    ]) {
      d(silk[0], x + u - 1, y + v, 3, 1)
      d(silk[0], x + u, y + v - 1, 1, 3)
    }
  },
}

// Whoever is up here at the wrong hour can at least count them.
const bucket = toy({
  id: 'star-bucket',
  w: 16,
  h: 16,
  asks: 'Shake',
  does(it, w) {
    w.noise('triangle', it.x, it.y - 8)
    w.puff({
      x: it.x,
      y: it.y - 12,
      count: 5,
      spread: 30,
      vy: -44,
      gravity: 90,
      life: 1.4,
      colors: ['#fff6ea', silk[0]],
    })
  },
  draw({ d }, now) {
    const u = R(2 * swing(now, 16, 4))
    d(ink, u - 7, -11, 14, 11)
    d(chalk[4], u - 6, -10, 12, 9)
    d(chalk[2], u - 6, -10, 2, 9)
    d(ink, u - 8, -13, 16, 3)
    d(chalk[1], u - 7, -12, 14, 1)
    for (const n of [-4, 0, 3]) d(silk[0], u + n, -13, 2, 2)
  },
})

// What a jackdaw thinks is worth keeping, between twigs, on the farthest stone there is.
const nest = {
  layer: -1,
  paint(it, { d }) {
    const [x, y] = [R(it.x), R(it.y)]
    d(ink, x - 12, y - 6, 24, 6)
    for (let n = 0; n < 11; n++)
      d(wood[1 + (n % 3)], x - 13 + n * 2, y - 6 + ((n * 5) % 5), 5 + (n % 3), 1)
    d(silk[0], x - 5, y - 8, 3, 2)
    d(chalk[0], x + 1, y - 8, 4, 2)
    d('#99e3ca', x + 6, y - 7, 2, 1)
  },
}

const pane = toy({
  id: 'guest-window',
  w: 30,
  h: 50,
  layer: -4,
  asks: 'Knock',
  // Somebody out there on the ledge knocks back, a little later and once more often.
  begin: (it) => (it.left = 0),
  does(it, w) {
    it.left = 3
    w.noise('glass', it.x, it.y - 30)
  },
  lives(it, w) {
    if (!it.left || w.time - it.at < 1.3 + (3 - it.left) * 0.28) return
    it.left--
    w.noise('glass', it.x, it.y - 30, { soft: true })
  },
  draw({ d }, { it, age }) {
    if (!it.turns || age > 2.4) return
    const u = age > 1.2 ? 1 : 0
    d(ink, 2 + u, -29, 5, 4)
    d(chalk[0], 3 + u, -28, 3, 2)
  },
})

const pillow = toy({
  id: 'bounce',
  w: 40,
  h: 20,
  layer: 0,
  asks: 'Bounce',
  does(it, w, h) {
    w.noise('spring', it.x, it.y - 10)
    h.vy = -250
    return 'jump'
  },
})

export const horn = [
  at(60, 15, skySquare({ sky: 'stars', dx: 32 })),
  at(60, 15, telescopes),
  at(63, 14, { kind: drawing, era: 'now', free: true, w: 50, h: 30, dx: -16, dy: -2 }),
  at(57, 15, { ...bucket, dx: -6 }),
  at(63, 11, sign({ id: 'star-stone', text: signs.starStone, look: 'stone', font: 'small', width: 34 })),
  at(52, 2, { kind: nest, era: 'now', w: 26, h: 8, dx: 4 }),
  at(52, 2, magpie({ id: 'jackdaw', dye: jackdaw, nest: [0, -4] })),
  at(51, 2, find({ id: 'horn-button', look: 'button', way: 'take' })),
  at(65, 21, pane),
  at(64, 21, pillow),
  at(62, 11, roller({ id: 'horn-roller', range: 40 })),
]
