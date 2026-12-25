import { cream, ink } from '../../../art/brush.js'
import { ride } from '../../kit/parts/rides/ride.js'
import { drawSquare } from '../../kit/parts/squares/faces.js'
import { pictureOf } from '../../kit/parts/squares/listed.js'
import { drawing } from './drawn.js'

// The square of the Edge that belongs into its wing. It holds no ink without it.
const patch = 'edge-3'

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
        [23.4, 28.6],
        [24, 26.4],
        [25.2, 24.6],
        [28.4, 24.4],
        [30, 26],
        [29.4, 27.8],
        [27.6, 28.9],
        [25.6, 29.3],
      ],
      tone: '#a87a88',
      shade: '#8a5a72',
    },
  ],
  strokes: [
    [
      [24, 27.7],
      [26, 27.3],
      [29.4, 26.6],
    ],
    [
      [24.6, 28.7],
      [26.8, 28.1],
      [29.2, 27.3],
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

// The open wing: a broad arm and three long feathers, the shoulder at its right end, `beat` from -1, all the way down,
// to 1. In the near one the square is let in where it is broadest. Nine of each are drawn once and kept.
const open = new Map()
function wing(ctx, y, beat, near) {
  const key = beat + ':' + near
  if (!open.has(key)) open.set(key, spread(beat, near))
  open.get(key).paint(ctx, 0, y)
}
function spread(beat, near) {
  const [u, v] = near ? [2, -62] : [12, -66]
  // Its front edge lies on a line that bends more and more towards the tip.
  const edge = (far) => v - 12 * beat * (far / 34) - Math.max(0, far - 34) * 0.7 * beat
  const place = (far, deep) => [(u - far + 8) / 16, (edge(far) + deep + 16) / 16]
  const area = [
    ...[place(-6, 6), place(0, 0), place(34, 0), place(58, 3), place(84, 12)],
    ...[place(66, 16), place(64, 24), place(48, 22), place(44, 32), place(26, 27), place(14, 32)],
    place(-4, 24),
  ]
  const strokes = [
    [place(36, 6), place(66, 15)],
    [place(34, 14), place(48, 21)],
    [place(6, 26), place(12, 8)],
  ]
  return drawing({
    ring: [0, 0],
    parts: [near ? { area, tone: '#a87a88', shade: '#8a5a72' } : { area, tone: '#6b4460', rim: null }],
    strokes: near ? strokes : [],
  })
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
    if (!it.trip && !(it.v > 0)) {
      standing.paint(ctx, x, y)
      const [u, v] = standing.px(26, 25)
      return drawSquare(ctx, patch, x + u, y + v, pictureOf(w, patch))
    }
    const way = Math.sign(it.tx * it.way) || 1
    const beat = w.reduced ? 0.3 : Math.round(Math.sin(t * 6) * 4) / 4
    ctx.save()
    ctx.translate(x, 0)
    ctx.scale(way, 1)
    wing(ctx, y, beat, false)
    flying.paint(ctx, 0, y)
    wing(ctx, y, beat, true)
    drawSquare(ctx, patch, -30, y - 55 - Math.round(12 * beat * (24 / 34)), pictureOf(w, patch))
    ctx.restore()
  },
})
