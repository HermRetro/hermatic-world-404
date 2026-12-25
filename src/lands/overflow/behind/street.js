import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'
import { alongOf, sound } from '../../kit/behind/stage.js'

// A whole street comes down, slowly and in one piece. Nobody in it has stopped what they were doing: the lamps
// are lit, the washing blows upwards, and at one window a woman waters a plant.
const R = Math.round
const [wide, tall] = [430, 190]
const pace = 12
const [wall, shade, rim, gap] = ['#3b4378', '#303866', '#9a8fbe', '#1f2750']
const lamp = '#ffcc87'

// `[left, width, height, roof]` of each house, and its windows `[from the left, from the foot, lit]`.
/** @type {{ at: [number, number, number, string], panes: number[][] }[]} */
const houses = [
  {
    at: [8, 74, 92, 'gable'],
    panes: [
      [14, 62, 1],
      [46, 62, 0],
      [14, 30, 0],
      [46, 30, 1],
    ],
  },
  {
    at: [82, 58, 118, 'flat'],
    panes: [
      [10, 92, 0],
      [34, 92, 1],
      [10, 62, 1],
      [34, 62, 0],
      [34, 28, 1],
    ],
  },
  {
    at: [178, 80, 84, 'gable'],
    panes: [
      [12, 54, 1],
      [54, 54, 1],
      [12, 24, 0],
    ],
  },
  {
    at: [258, 52, 126, 'gable'],
    panes: [
      [10, 98, 0],
      [30, 98, 0],
      [10, 66, 1],
      [30, 66, 0],
      [10, 34, 0],
    ],
  },
]
// Where the last house hangs, and the window with the plant: left and height over the foot.
const last = [348, 66]
const plant = [212, 54]

function house(b, { at: [x, w, h, roof], panes }) {
  const top = tall - 14 - h
  b.d(shade, x, top, w, h)
  b.d(wall, x, top, R(w * 0.62), h)
  b.d(rim, x, top, 1, h)
  if (roof === 'gable') {
    const high = R(w * 0.42)
    for (let v = 0; v < high; v++) {
      const half = R(((v + 1) / high) * (w / 2 + 5))
      b.d(v % 6 === 5 ? gap : shade, x + w / 2 - half, top - high + v, 2 * half, 1)
      b.d(rim, x + w / 2 - half, top - high + v, 2, 1)
    }
    b.d(shade, x + w - 20, top - high + 2, 9, high - 4)
    b.d(rim, x + w - 21, top - high + 1, 11, 2)
  } else {
    b.d(gap, x - 3, top - 5, w + 6, 6)
    b.d(rim, x - 3, top - 5, w + 6, 1)
  }
  // A door with a step, and cornices.
  b.d(gap, x + w - 24, tall - 14 - 24, 12, 24)
  b.d(rim, x + w - 25, tall - 14 - 25, 14, 1)
  b.d(rim, x + w - 27, tall - 16, 18, 1)
  for (const [u, v, lit] of panes) {
    b.d(gap, x + u - 1, tall - 14 - v - 1, 15, 18)
    b.d(lit ? '#c98f78' : '#262f5c', x + u, tall - 14 - v, 13, 16)
    if (lit) b.d(lamp, x + u + 1, tall - 14 - v + 1, 11, 11)
    b.d(gap, x + u + 6, tall - 14 - v, 1, 16)
    b.d(rim, x + u - 2, tall - 14 - v + 17, 17, 1)
  }
}

/** The street as it was cut out of its town: pavement, kerb and all the pipes below it. */
function painted(turned) {
  const image = canvas(wide, tall + 30)
  const b = brush(image.getContext('2d'), 31)
  for (const one of houses) house(b, one)
  const [x, y] = last
  if (turned) {
    // The last house lies on its side, and somebody is still at home in it.
    b.d(shade, x - 14, tall - 14 - 62, 84, 62)
    b.d(wall, x - 14, tall - 14 - 62, 84, 40)
    b.d(rim, x - 14, tall - 14 - 62, 84, 1)
    for (let v = 0; v < 62; v++) b.d(v % 7 ? shade : gap, x + 70, tall - 14 - v, R(24 * (1 - v / 62)) + 2, 1)
    b.d(gap, x + 4, tall - 52, 18, 15)
    b.d(lamp, x + 5, tall - 51, 16, 13)
    b.d(gap, x + 38, tall - 52, 18, 15)
  } else house(b, { at: [x, y, 74, 'gable'], panes: [[10, 44, 0], [38, 44, 1]] }) // prettier-ignore
  // The ground they stand on, torn off below, with what ran through it.
  for (let u = 0; u < wide; u++) {
    const edge =
      12 + 7 * Math.sin(u * 0.05) + 5 * Math.sin(u * 0.21) - Math.max(0, 14 - Math.min(u, wide - u))
    if (edge > 0) b.d(u % 17 < 2 ? gap : shade, u, tall - 14, 1, edge)
  }
  b.d(rim, 3, tall - 14, wide - 6, 1)
  for (const u of [60, 160, 238, 330]) {
    const long = 10 + (u % 13)
    b.d(gap, u, tall - 6, 5, long)
    b.d(rim, u, tall - 6, 1, long)
    b.d(rim, u - 1, tall - 6 + long, 7, 1)
  }
  // Lamp posts between them.
  for (const u of [166, 326]) {
    b.d(gap, u, tall - 60, 2, 46)
    b.d(gap, u - 4, tall - 66, 10, 7)
    b.d(lamp, u - 2, tall - 64, 6, 4)
  }
  return image
}

const pictures = []
const picture = (turned) => (pictures[Number(turned)] ??= painted(turned))

/** Shirts on a line between two houses. The wind comes from below. */
function washing({ d, line }, x, y, long, t) {
  line('#8d84b4', x, y, x + long, y + 3, 1)
  for (let n = 0; n < 4; n++) {
    const u = x + 5 + (n * (long - 12)) / 3
    const high = 9 + (n % 2) * 3
    for (let v = 0; v < high; v++)
      d(
        n % 2 ? '#b8b3d2' : '#8d84b4',
        u + R(1.6 * Math.sin(t * 3 + n + v * 0.5) * (v / high)),
        y + 2 - v,
        6,
        1,
      )
  }
}

/** She waters the plant, and when somebody down here sits and looks up, she looks back and lifts the can. */
function woman({ d }, x, y, seen, t) {
  d(lamp, x, y, 13, 16)
  d('#3a2c4c', x + 3, y + 5, 5, 11)
  d('#3a2c4c', x + 3, y + 1, 4, 4)
  d('#f0b48e', x + (seen ? 4 : 5), y + 2, seen ? 3 : 2, 3)
  // The plant on the sill has grown towards where the light used to be.
  d('#6fae8a', x + 11, y + 6, 2, 8)
  d('#6fae8a', x + 13, y + 4, 3, 3)
  d('#9f514b', x + 10, y + 13, 5, 4)
  const lift = seen ? -7 : 0
  d('#a9bfd6', x + 7, y + 8 + lift, 4, 3)
  d('#a9bfd6', x + 11, y + 7 + lift, 2, 1)
  if (!seen && t % 3 < 2) d('#8fd4e0', x + 12, y + 8 + (R(t * 6) % 4), 1, 2)
}

export const street = (more) => ({
  act: {
    name: 'street',
    large: true,
    passes: true,
    fade: 2.5,
    lasts: 27,
    begin(it, w) {
      it.x = alongOf(it, w) * it.layer.rate - wide / 2 + 40
      it.top = it.layer.y * it.layer.rate - 470
      it.fell = 0
      it.seen = false
      sound(it, w, 'hull', { volume: 0.7, note: -7 })
    },
    // Without motion it is seen at three heights, one after the other.
    hold(it, w) {
      it.fell = [150, 270, 390][Math.min(2, Math.floor(it.age / 9))]
      it.seen = w.quiet >= 1
    },
    step(it, w, dt) {
      if (w.time >= (it.land.state.held ?? 0)) it.fell += pace * dt
      it.seen = w.quiet >= 1
      if (it.fell > 640) it.over = true
    },
    paint(it, b, s) {
      const [x, y] = [R(it.x), R(it.top + it.fell)]
      const image = picture(s.w.found.has('on:undercroft/fallen-house'))
      b.ctx.drawImage(image, x, y)
      washing(b, x + 141, y + 84, 36, s.t)
      washing(b, x + 311, y + 62, 36, s.t + 1)
      const [u, v] = plant
      woman(b, x + u + 20, y + tall - 14 - v, it.seen, s.t)
      // Smoke goes straight up beside chimneys that go straight down.
      for (let n = 0; n < 5; n++) {
        const up = s.t ? (s.t * 0.22 + n / 5) % 1 : n / 5
        b.d('#8d84b4', x + 66 + 5 * Math.sin(up * 4 + n), y + 34 - up * 60, 5 - R(up * 3), 3)
      }
      for (const [a, c] of [
        [28, tall - 70],
        [122, tall - 100],
        [196, tall - 62],
        [238, tall - 62],
        [274, tall - 74],
      ])
        s.shine(x + a, y + c, 26, lamp, 0.35)
    },
  },
  ...more,
})
