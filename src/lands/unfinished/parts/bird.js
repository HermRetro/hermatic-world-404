import { cream, ink } from '../../../art/brush.js'
import { limb } from '../../kit/behind/marks.js'
import { ride } from '../../kit/parts/rides/ride.js'
import { drawing } from './drawn.js'

// The large bird: lines on the paper, and once it has ink a ride. The same drawing serves for both.
const feathers = { tone: '#8a5a72', shade: '#6b4460' }

export const plumage = {
  ring: [27, 30],
  parts: [
    {
      area: [
        [25.4, 30],
        [25.9, 30],
        [25.9, 31],
        [25.4, 31],
      ],
      tone: '#ed965b',
    },
    {
      area: [
        [28.4, 30],
        [28.9, 30],
        [28.9, 31],
        [28.4, 31],
      ],
      tone: '#ed965b',
    },
    // Tail, body, neck and head.
    {
      area: [
        [23.2, 28.6],
        [24.6, 26.6],
        [27, 25.6],
        [29.4, 25.4],
        [30.2, 23.8],
        [31.2, 23.2],
        [32.2, 23.6],
        [32.4, 24.5],
        [31.6, 25.4],
        [31.2, 27.4],
        [30, 29.4],
        [28, 30.2],
        [25.6, 30],
        [24.6, 29.2],
      ],
      ...feathers,
    },
    {
      area: [
        [32.3, 23.8],
        [33.6, 24.3],
        [32.4, 24.6],
      ],
      tone: '#ed965b',
    },
    // The wing lies folded, and one square of it is missing.
    {
      area: [
        [24, 28.8],
        [25.6, 26.4],
        [28.4, 25.9],
        [29.8, 27.2],
        [28.4, 28.9],
        [26, 29.4],
      ],
      tone: '#a87a88',
      shade: '#8a5a72',
    },
  ],
  strokes: [
    [
      [25.2, 28.4],
      [27.8, 27.8],
    ],
    [
      [26, 27.4],
      [28.8, 26.9],
    ],
  ],
  detail({ d, disk }, px) {
    const [x, y] = px(31.6, 24)
    disk(cream, x, y, 2)
    d(ink, x, y, 2, 2)
  },
}
const standing = drawing(plumage)
// In the air it has drawn its legs in, and the folded wing is not to be seen under the open one.
const flying = drawing({ ...plumage, parts: plumage.parts.slice(2, 4), strokes: [] })
const back = 74

/** Three strokes and it is a wing: `beat` from -1, all the way down, to 1. */
function wing(b, x, y, beat, near) {
  const [tone, tip] = near ? ['#a87a88', '#d48a59'] : ['#6b4460', '#8a5a72']
  const [u, v] = near ? [x - 6, y - 58] : [x + 6, y - 62]
  const points = (n) => [
    [u, v, 9 - n],
    [u - 20, v - 26 * beat, 8 - n],
    [u - 58, v - 40 * beat + 8, 3 - n / 2],
  ]
  limb(b, ink, points(0), 1.4)
  limb(b, tone, points(1))
  for (let n = 0; n < 5; n++) {
    const [a, c] = [u - 14 - n * 9, v - (20 + n * 5) * beat + 6]
    b.line(ink, a, c, a - 9, c + 15 - n * 2, 5)
    b.line(tip, a, c, a - 9, c + 14 - n * 2, 3)
  }
}

export const flight = ride({
  w: 60,
  h: 80,
  word: 'Climb on',
  call: 'Call',
  ring: 'rustle',
  stance: 'sit',
  seat: { x: -8, y: back },
  brisk: 1.1,
  pull: 0.2,
  run: 'wings',
  stride: 110,
  paint(it, b, w, t) {
    const { ctx } = b
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    if (!it.trip && !(it.v > 0)) return standing.paint(ctx, x, y)
    const way = Math.sign(it.tx * it.way) || 1
    const beat = w.reduced ? 0.3 : Math.round(Math.sin(t * 6) * 4) / 4
    ctx.save()
    ctx.translate(x, 0)
    ctx.scale(way, 1)
    wing(b, 0, y, beat, false)
    flying.paint(ctx, 0, y)
    wing(b, 0, y, beat, true)
    ctx.restore()
  },
})
