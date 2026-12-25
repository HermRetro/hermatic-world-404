import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { prompts } from '../../words.js'
import { relic } from '../parts/relic.js'

// First Snow. One place where something else stands on every programme, and whoever built a snowman of noise.
const R = Math.round
const bow = (u) => Math.sin(Math.min(1, u) * Math.PI)

const snowman = relic({
  id: 'snowman',
  w: 30,
  h: 46,
  layer: -2,
  lasts: 1.5,
  opens: 40,
  does: (it, w) => void w.noise('voice', it.x, it.y - 40, { soft: true }),
  // He has a small set for a head, and is glad about whoever looks in.
  paint(b, x, y, u) {
    b.disk(ink, x, y - 10, 14, 10)
    b.disk('#d9d3e6', x, y - 10, 13, 9)
    b.disk('#f7f8fb', x - 2, y - 13, 9, 4)
    const lift = R(5 * bow(u))
    b.line(ink, x - 12, y - 14, x - 20, y - 20 - lift, 2)
    b.line(ink, x + 12, y - 14, x + 20, y - 20 - lift, 2)
    b.d(ink, x - 12, y - 40, 24, 21)
    b.d('#a45658', x - 11, y - 39, 22, 19)
    b.d(ink, x - 9, y - 37, 18, 14)
    b.d('#8fb4d0', x - 8, y - 36, 16, 12)
    b.d(ink, x - 5, y - 33 - (u ? 1 : 0), 2, 3)
    b.d(ink, x + 3, y - 33 - (u ? 1 : 0), 2, 3)
    b.d(ink, x - 3, y - 28, 6, 1)
    if (u) for (const v of [-4, 3]) b.d(ink, x + v, y - 29, 1, 1)
    b.line(ink, x, y - 40, x - 7, y - 47, 1)
    b.line(ink, x, y - 40, x + 8, y - 46, 1)
  },
})

// It rolls away from under her hand and comes back, because the ground is hollow there.
const ball = relic({
  id: 'snowball',
  page: 'now',
  w: 20,
  h: 20,
  layer: -1,
  word: prompts.push,
  lasts: 2.2,
  busy: 0.9,
  opens: 40,
  does(it, w, h) {
    it.way = h.dir
    w.noise('rolling', it.x, it.y)
    w.puff({ x: it.x, y: it.y - 4, count: 6, spread: 26, gravity: 60, colors: ['#f7f8fb'] })
  },
  paint(b, x, y, u, it) {
    const far = R(22 * bow(u)) * (it.way ?? 1)
    const turn = far / 9
    b.disk(ink, x + far, y - 9, 10)
    b.disk('#d9d3e6', x + far, y - 9, 9)
    b.disk('#f7f8fb', x + far - 2, y - 11, 5)
    for (const a of [0, 2.1, 4.2])
      b.d('#8d9cc4', x + far + R(Math.cos(a + turn) * 6), y - 9 + R(Math.sin(a + turn) * 6), 2, 2)
  },
})

const coat = relic({
  id: 'snow-coat',
  page: 'serial',
  w: 26,
  h: 52,
  layer: -2,
  lasts: 1.6,
  opens: 40,
  // It puts out a sleeve and shakes hands.
  does: (it, w) => void w.noise('cloth', it.x, it.y - 30, { soft: true }),
  paint(b, x, y, u) {
    b.d(ink, x - 2, y - 52, 4, 52)
    b.d('#c98a5b', x - 1, y - 51, 2, 50)
    for (const v of [-9, 5]) b.d(ink, x + v, y - 2, 5, 2)
    b.d(ink, x - 12, y - 46, 23, 33)
    b.d('#a45658', x - 11, y - 45, 21, 31)
    b.d('#cf6a5a', x - 11, y - 45, 5, 31)
    b.d(ink, x, y - 44, 1, 30)
    for (const v of [-38, -30, -22]) b.d('#ffdc92', x + 2, y + v, 2, 2)
    const up = R(12 * bow(u * 1.2)) + (u ? R(2 * Math.sin(u * 20)) : 0)
    b.line(ink, x + 8, y - 42, x + 14, y - 26 - up, 6)
    b.line('#cf6a5a', x + 8, y - 42, x + 14, y - 26 - up, 4)
    b.d(ink, x - 7, y - 56, 13, 5)
    b.d('#5fb3a5', x - 6, y - 55, 11, 3)
  },
})

const cowbell = relic({
  id: 'cow-bell',
  page: 'nature',
  w: 24,
  h: 44,
  layer: -2,
  word: prompts.ring,
  lasts: 1.8,
  opens: 40,
  does: (it, w) => void w.call('handbell', it.x, it.y - 26, it, 200),
  // On a post, for calling home something large.
  paint(b, x, y, u) {
    b.line(ink, x - 9, y, x - 9, y - 42, 4)
    b.line('#8d4a4c', x - 8, y, x - 8, y - 41, 2)
    b.line(ink, x - 9, y - 41, x + 7, y - 41, 4)
    const off = u ? R(4 * Math.sin(u * 14) * (1 - u)) : 0
    b.line(ink, x + 4, y - 38, x + 4 + off, y - 32, 2)
    for (let n = 0; n < 12; n++) {
      const half = 4 + (n >> 1)
      b.d(ink, x + 4 + off - half - 1, y - 32 + n, 2 * half + 3, 1)
      b.d(n < 9 ? '#d9b45c' : '#ffdc92', x + 4 + off - half, y - 32 + n, 2 * half + 1, 1)
    }
    b.d(ink, x + 3 - off, y - 20, 4, 4)
  },
})

const buzzer = relic({
  id: 'buzzer',
  page: 'quiz',
  w: 20,
  h: 28,
  layer: -1,
  word: prompts.press,
  lasts: 1.1,
  opens: 46,
  does: (it, w) => void w.call('wrong', it.x, it.y - 20, it, 160),
  paint(b, x, y, u) {
    b.d(ink, x - 7, y - 16, 15, 16)
    b.d('#3f62a8', x - 6, y - 15, 13, 14)
    b.d('#a9c0f2', x - 6, y - 15, 13, 1)
    b.d(ink, x - 10, y - 19, 21, 4)
    const down = u && u < 0.4 ? 3 : 0
    b.disk(ink, x, y - 19 + down, 8, 6)
    b.disk(u ? '#ff6a52' : '#cf554a', x, y - 19 + down, 7, 5)
    b.d('#fff3bb', x - 3, y - 22 + down, 3, 1)
    b.d(ink, x - 9, y - 17, 19, 3)
  },
})

export const inSnowfall = [at(84, 93, snowman), at(98, 93, ball, coat, cowbell, buzzer)]
