import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'

// The lamp of the giant library stands right over the water, so close that one only sees the lower edge of its
// shade. To whoever swims below it, it is the sun.
const R = Math.round
const [half, up, down] = [168, 100, 200]

const cloth = ['#5b3440', '#7d4449', '#a35d50', '#c98259', '#e6a868', '#ffcc87']

function shade(b) {
  const { d, disk } = b
  // Its light falls in broad steps, wider and weaker the deeper it goes.
  for (const [wide, long, tone] of /** @type {[number, number, string][]} */ ([
    [150, 190, '#ffcc870f'],
    [112, 150, '#ffcc8712'],
    [70, 104, '#fff3bb14'],
  ]))
    for (let v = 0; v < long; v += 4) d(tone, R(-wide - v * 0.24), v, R(wide * 2 + v * 0.48), 4)
  // Under the shade: the dark of its other side, and what burns in there.
  for (let v = 0; v < 12; v++) {
    const w = R(146 * Math.sqrt(1 - (v / 12) ** 2))
    d(v < 9 ? '#4a2a38' : '#7d4449', -w, v - 6, w * 2, 1)
  }
  disk('#ffcc8733', 0, 0, 46, 9)
  disk('#ffcc87', 0, -2, 21, 7)
  disk('#fff3bb', 0, -2, 14, 5)
  // The cloth, in pleats. It is lightest where the light sits behind it.
  for (let v = -up; v < 0; v++) {
    const w = R(150 + v * 0.42)
    for (let u = -w; u < w; u += 2) {
      const fold = ((R((u / w) * 150) % 15) + 15) % 15
      const warm = 4.6 - Math.abs(u / w) * 2.4 + v * 0.022 - (fold < 2 ? 1.6 : fold > 10 ? 0.7 : 0)
      d(cloth[Math.max(0, Math.min(cloth.length - 1, R(warm)))], u, v - 4, 2, 1)
    }
  }
  // Its hem, sewn on with crosses, and a fringe.
  const w = 151
  d('#2a1c2e', -w, -13, w * 2, 11)
  d('#73463f', -w, -12, w * 2, 8)
  d('#d6a066', -w, -12, w * 2, 1)
  for (let u = -w + 6; u < w - 6; u += 14)
    for (let n = 0; n < 5; n++) {
      d('#fff3bb', u + n, -10 + n, 1, 1)
      d('#fff3bb', u + 4 - n, -10 + n, 1, 1)
    }
  for (let u = -w + 2; u < w - 2; u += 5) {
    const long = 6 + ((u * 7) % 3 ? 2 : 0)
    d(Math.abs(u) < 70 ? '#e6a868' : '#a35d50', u, -4, 2, long)
  }
  // The chain one would have to pull. It ends just over the water.
  for (let v = 0; v < 13; v += 4) d('#ffcc87', 96, v, 2, 2)
  disk('#2a1c2e', 97, 16, 4)
  disk('#d6a066', 97, 16, 3)
}

let image = null
function picture() {
  if (image) return image
  image = canvas(half * 2, up + down)
  const ctx = image.getContext('2d')
  ctx.translate(half, up)
  shade(brush(ctx))
  return image
}

/** `x` and `y` are the middle of its lower edge when the camera looks there. */
export const lampshade = ({ on, x, y, drop }) => ({
  act: {
    name: 'lampshade',
    paint(it, b, s) {
      const [u, v] = [R(it.x), R(it.y) + drop]
      b.ctx.drawImage(picture(), u - half, v - up)
      s.shine(u, v + 6, 150, 0xffcc87, 0.5)
    },
  },
  on,
  x,
  y,
})
