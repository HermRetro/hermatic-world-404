import { airs } from '../tones.js'
import { poses } from '../marks.js'
import { behindOf, sound } from '../stage.js'
import { seldom } from './usual.js'

const S = Math.sin
const R = Math.round

/**
 * Something long that comes out of one hole in the wall and goes into another. The holes are always
 * there; give it a layer with a `rockface`. `to` is the second hole in the world, `long` its length,
 * `time` how many seconds it takes.
 * `sag` bends its way downwards, or upwards when negative.
 */
export function threader({
  to,
  long = 620,
  time = 11,
  sag = 60,
  thick = 9,
  skin = ['#2a4f63', '#3f7783', '#9fd8c8'],
  air = airs.deep.near,
  ...rest
}) {
  const hole = poses(
    60,
    50,
    ({ d, disk, rnd }) => {
      disk(air.body, 0, -20, 23, 18)
      disk(air.shade, 1, -20, 20, 15)
      disk('#0b0f22', 2, -19, 17, 13)
      for (let n = 0; n < 16; n++) {
        const a = 3 + rnd() * 3.4
        d(air.rim, 21 * Math.cos(a), -20 + 17 * S(a), 2 + rnd() * 3)
      }
    },
    49,
  )
  // Its body is laid out of round slices: first all their edges, then all
  // their flesh, then the light along the top. The head has a flat snout.
  const [flesh, light, spot] = skin
  const slices = [
    ({ disk }, r) => disk('#0f1229', 0, -16, r + 1),
    ({ disk }, r) => disk(flesh, 0, -16, r, r - 0.5),
    ({ disk }, r) => disk(light, 0, -17 - r * 0.35, r * 0.62, r * 0.34),
    ({ d }, r) => d(spot, -1, -15, r > 5 ? 3 : 2, 2),
    ({ d }, r) => {
      for (let j = 0; j < 7; j++) d(j < 2 ? '#0f1229' : light, -j * 0.8, -15 - r - j, 4 - j * 0.45)
    },
  ].map((paint) => poses(38, 38, (b, r) => paint(b, r)))
  return {
    act: {
      name: 'threader',
      large: true,
      fade: 0.2,
      start(it) {
        it.endX = to.x * it.layer.rate
        it.endY = to.y * it.layer.rate
        it.way = Math.hypot(it.endX - it.homeX, it.endY - it.homeY) * 1.12
      },
      begin(it, w) {
        it.head = 0
        sound(it, w, 'slither', { duration: time })
      },
      hold(it) {
        it.head = it.way * 0.8
      },
      step(it, _w, dt) {
        it.head += ((it.way + long) / time) * dt
        if (it.head > it.way + long) it.over = true
      },
      stay(it, b) {
        hole(b.ctx, it.homeX, it.homeY + 20)
        hole(b.ctx, it.endX, it.endY + 20)
      },
      paint(it, { ctx, d }, s) {
        const at = (m) => {
          const u = m / it.way
          const sway = 7 * S(u * 9 - s.t * 1.7) * S(u * Math.PI)
          return [
            it.homeX + (it.endX - it.homeX) * u,
            it.homeY + (it.endY - it.homeY) * u + 4 * sag * u * (1 - u) + sway,
          ]
        }
        const gap = 3
        const from = Math.max(0, it.head - long)
        const end = Math.min(it.way, it.head)
        const width = (back) =>
          R(thick * Math.min(1, 0.82 + back / 90) * Math.min(1, (long - back) / 220 + 0.12))
        for (const [n, slice] of slices.entries())
          for (let m = from; m < end; m += gap) {
            // Marks stay with the body, not with the wall.
            const k = Math.floor((it.head - m) / gap)
            const r = width(it.head - m)
            if ((n === 3 && k % 5 !== 4) || (n === 4 && (k % 14 !== 9 || r < 5))) continue
            const [x, y] = at(m)
            slice(ctx, x, y + 16, r)
          }
        if (it.head < it.way) {
          const [x, y] = at(it.head)
          const side = Math.sign(it.endX - it.homeX)
          const look = Math.sign(behindOf(it, s.w, s.w.hero).x - x)
          d('#0f1229', x + side * 2 - 2, y - 6, 6, 5)
          d('#ffe4a0', x + side * 2 - 1, y - 5, 4, 3)
          d('#0f1229', x + side * 2 + (look > 0 ? 1 : 0), y - 5, 2, 3)
          d('#0f1229', x + side * 2 + (side > 0 ? 0 : -6), y + 4, 7, 1)
          s.shine(x, y - 4, 14, '#ffe4a0', 0.35)
        }
        // Only what is outside shows: the near lip of each hole covers it again.
        for (const [x, y] of [
          [it.homeX, it.homeY],
          [it.endX, it.endY],
        ]) {
          for (let n = -17; n <= 17; n += 2)
            d(air.shade, x + n, y + 14 * Math.sqrt(Math.max(0, 1 - (n / 21) ** 2)), 2, 4)
        }
      },
    },
    comes: seldom,
    ...rest,
  }
}
