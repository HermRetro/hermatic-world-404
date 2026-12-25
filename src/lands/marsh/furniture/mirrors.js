import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { write } from '../../kit/text/write.js'
import { toy } from '../../kit/parts/toy.js'
import { at } from '../../kit/place.js'
import { portraitOf } from '../../kit/portrait.js'
import { prompts } from '../../words.js'
import { signs } from '../texts.js'
import { boards, faded } from './wood.js'

// The hall of mirrors. Five of them do what they can with her, each in its own way. The sixth is as high as the
// room and shows the room, very exactly, and nobody in it.
const R = Math.round
const S = Math.sin
const [wide, tall] = [22, 58]
const size = 52

/** How each mirror sees her: how broad, how high, and by how much beside herself. */
const ways = [
  { across: 0.72, up: 1.42 },
  { across: 1.75, up: 0.86 },
  { across: 0.52, up: 0.5 },
  { across: 0.62, up: 0.8, twice: 5 },
  { across: 1, up: 1 },
]
const glass = ['#16263d', '#1d3450', '#2b4a62']

const frame = (n) =>
  still(wide + 10, tall + 18, (b, w, h) => {
    const x = w / 2
    // Two feet, a board behind it all, and a rail in one of the colours of the fair.
    for (const side of [-1, 1]) {
      b.d(ink, x + side * 9 - 3, h - 6, 6, 6)
      b.d(boards.body, x + side * 9 - 2, h - 5, 4, 5)
    }
    const top = h - tall - 6
    b.d(ink, x - wide / 2 - 2, top, wide + 4, tall + 3)
    b.d(faded[1 + (n % 3)], x - wide / 2 - 1, top + 1, wide + 2, tall + 1)
    b.d(faded[4], x - wide / 2 - 1, top + 1, wide + 2, 1)
    b.d(ink, x - wide / 2 + 1, top + 3, wide - 2, tall - 4)
    b.d(glass[0], x - wide / 2 + 2, top + 4, wide - 4, tall - 6)
    b.d(glass[1], x - wide / 2 + 2, top + 4, wide - 4, tall * 0.45)
    // A crest over it, one like a wave and one like a shell in turn.
    for (let u = -8; u <= 8; u++) {
      const up = n % 2 ? 6 * Math.sqrt(Math.max(0, 1 - (u / 9) ** 2)) : 3 + 2 * S(u * 0.8)
      b.d(ink, x + u, top - up - 1, 1, up + 2)
      b.d(faded[2 + (n % 2)], x + u, top - up, 1, up + 1)
      if (u % 4 === 0) b.d(faded[4], x + u, top - up, 1, 2)
    }
  })

/** Her, seen in a glass whose middle is at `x`, or nothing while she stands anywhere else. */
function seen(b, w, x, foot, { across, up, twice = 0 }, u) {
  const h = w.hero
  const image = portraitOf(h)
  if (!image || h.ride || Math.abs(h.y - foot) > 70) return
  const off = R((h.x - x) * 0.7)
  if (Math.abs(off) > 26) return
  const { ctx } = b
  const wobble = u ? 1 + 0.18 * S(u * 16) * (1 - u) : 1
  const [broad, high] = [R(size * across * wobble), R((size * up) / wobble)]
  for (const side of twice ? [-1, 1] : [0]) {
    ctx.save()
    ctx.translate(x + off + side * twice, R(foot - 7 - (foot - h.y) * up))
    ctx.scale(side ? side : -h.dir, 1)
    ctx.drawImage(image, -(broad >> 1), -R(high * 0.904), broad, high)
    ctx.restore()
  }
}

const mirror = (n) => {
  const front = frame(n)
  return toy({
    id: 'mirror-' + (n + 1),
    page: 'house',
    w: wide,
    h: tall,
    layer: -2,
    reach: 2,
    word: prompts.tap,
    lasts: 1.1,
    does: (it, w) => void w.noise('glass-tap', it.x, it.y - 30, { note: [7, 0, 11, 4, 2][n] }),
    paint(b, x, y, u, it) {
      const { ctx } = b
      front(ctx, x, y)
      const w = it.world
      if (!w) return
      ctx.save()
      ctx.beginPath()
      ctx.rect(x - wide / 2 + 2, y - tall - 2, wide - 4, tall - 6)
      ctx.clip()
      seen(b, w, x, y, ways[n], u)
      b.d('#a9cfc4', x - 7, y - tall + 2, 1, 14)
      b.d('#a9cfc4', x - 5, y - tall + 2, 1, 6)
      ctx.restore()
      // What it makes of her, on a small enamel plate.
      b.d(ink, x - 12, y - tall - 23, 25, 10)
      b.d('#c9ab8a', x - 11, y - tall - 22, 23, 8)
      b.d('#fff3bb', x - 11, y - tall - 22, 23, 1)
      write(b, signs.mirrors[n], x + 1, y - tall - 20, {
        font: 'small',
        align: 'center',
        color: '#41234b',
      })
    },
    lives: (it, w) => (it.world = w),
  })
}

// ---- nobody in particular

const gold = ['#6b4a2c', '#b8833f', '#ffcc87', '#fff3bb']
const [broad, high] = [38, 80]
const golden = still(broad + 10, high + 10, (b, w, h) => {
  const x = w / 2
  const l = x - broad / 2
  b.d(ink, l - 3, h - high - 5, broad + 6, high + 5)
  for (const [n, tone] of [gold[0], gold[1], gold[2]].entries())
    b.d(tone, l - 2 + n, h - high - 4 + n, broad + 4 - 2 * n, high + 4 - 2 * n)
  // Leaves all the way round it, carved, and worn where hands have been.
  for (let v = 0; v < high; v += 7)
    for (const side of [0, 1]) {
      b.d(gold[0], side ? l + broad - 3 : l, h - high + v, 3, 1)
      b.d(gold[3], side ? l + broad - 3 : l, h - high + v + 1, 2, 2)
    }
  for (let u = 0; u < broad; u += 7) {
    b.d(gold[0], l + u, h - high - 1, 1, 3)
    b.d(gold[3], l + u + 1, h - high - 1, 2, 1)
  }
  b.disk(gold[1], x, h - high - 4, 7, 4)
  b.disk(gold[2], x - 1, h - high - 5, 5, 3)
  b.d(ink, l + 3, h - high + 3, broad - 6, high - 6)
  // The room behind her: its boards, the lamp, the mirror opposite, and a floor on which no one stands.
  const inside = [l + 4, h - high + 4, broad - 8, high - 8]
  b.d('#2b1c38', ...inside)
  for (let u = 0; u < broad - 8; u += 6) b.d('#38254a', inside[0] + u, inside[1], 5, high - 24)
  b.d('#1b1230', inside[0], h - 20, broad - 8, 16)
  b.d('#4e2c4a', inside[0], h - 20, broad - 8, 1)
  for (let n = 0; n < 4; n++) b.d('#38254a', inside[0], h - 16 + n * 4, broad - 8, 1)
  b.d('#c57351', x + 5, inside[1] + 10, 5, 5)
  b.d('#fff3bb', x + 6, inside[1] + 11, 3, 3)
  b.d('#6d4a4a', x - 11, inside[1] + 14, 11, 30)
  b.d(glass[1], x - 10, inside[1] + 15, 9, 27)
})
const nobody = toy({
  id: 'sixth-mirror',
  page: 'house',
  w: broad,
  h: high,
  layer: -2,
  reach: 2,
  word: prompts.look,
  lasts: 2.2,
  does: (it, w) => void w.noise('hush', it.x, it.y - 40),
  lives: (it, w) => (it.world = w),
  paint(b, x, y, u, it) {
    golden(b.ctx, x, y)
    // While she looks closely the lamp in there swings, as if somebody had just gone past it.
    if (u) {
      const at = x + 7 + R(5 * S(u * 13) * (1 - u))
      b.d('#38254a', x + 4, y - high + 13, 8, 7)
      b.d('#c57351', at - 2, y - high + 14, 5, 5)
      b.d('#fff3bb', at - 1, y - high + 15, 3, 3)
    }
    emit(b.ctx, x + 7, y - high + 17, 24, '#ffcc87', 0.5)
    b.d(ink, x - 19, y - high - 25, 39, 16)
    b.d(gold[1], x - 18, y - high - 24, 37, 14)
    b.d(gold[2], x - 18, y - high - 24, 37, 1)
    write(b, signs.sixthMirror, x + 1, y - high - 21, {
      font: 'small',
      align: 'center',
      color: ink,
      width: 36,
    })
  },
})

export const mirrors = [
  ...[94, 95.7, 97.4, 99.1, 100.8].map((col, n) =>
    at(Math.floor(col), 23, { ...mirror(n), dx: R((col % 1) * 16) - 2 }),
  ),
  at(103, 23, { ...nobody, dx: 0 }),
]
