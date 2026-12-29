import { passing } from '../../kit/behind/actors/passing.js'
import { once } from '../../kit/behind/marks.js'
import { lift } from '../../kit/behind/stage.js'

// Fish swim in the air here as they do in water. A large one goes past close before the eye, hardly more than a
// shadow, and takes its time.
const [dark, fin, rim] = ['#0a0e20', '#1b2140', '#4b4f78']
const [wide, tall] = [150, 74]

const body = once(wide, tall, ({ d }) => {
  // Looks to the right: a blunt head, a long back, a tail like a wet sheet.
  for (let x = 0; x < wide; x++) {
    const u = x / wide
    const trunk =
      u > 0.24 ? 21 * Math.sin(Math.PI * Math.min(1, ((u - 0.24) / 0.76) ** 0.72)) ** 0.8 + 3 : 0
    const sheet = u < 0.3 ? 5 + 27 * (1 - u / 0.3) ** 0.7 * (0.8 + 0.2 * Math.sin(x * 0.5)) : 0
    const half = Math.max(trunk, sheet)
    d(sheet > trunk ? fin : dark, x, 38 - half, 1, 2 * half)
    if (x % 5) d(rim, x, 38 - half, 1, 1)
  }
  for (let n = 0; n < 34; n++) d(fin, 62 + n, 38 - 23 - 9 * Math.sin((n / 34) * Math.PI), 1, 12)
  for (let n = 0; n < 24; n++) d(fin, 96 - n, 52 + n * 0.6, 2, 9 - n * 0.2)
  // Scales, where the light gets round it.
  for (let x = 56; x < 118; x += 7) for (let k = 0; k < 3; k++) d(fin, x + k * 3, 24 + k * 6, 4, 1)
  d('#ed965b', 131, 32, 3, 3)
  d(dark, 132, 33, 1, 1)
  for (let n = 0; n < 9; n++) d(rim, 146 + n * 0.4, 42 + n, 1, 1)
})

/** Its tail follows its head a little later. The origin is the middle of the fish. */
export function drawKoi(ctx, t) {
  for (const [n, from] of [0, 44, 90].entries()) {
    const across = [44, 46, 60][n]
    const dy = Math.round((3 - n) * 1.4 * Math.sin(t + n * 0.9))
    ctx.drawImage(body(), from, 0, across, tall, from - wide / 2, -tall / 2 + dy, across, tall)
  }
}

const passes = passing({
  paint({ ctx }, s, it) {
    drawKoi(ctx, s.w.reduced ? 0 : it.gone * 0.05)
  },
  wide,
  pace: 52,
  sits: 'slows',
  y: 0,
  path: (u) => 34 * Math.sin(u * 5),
})
const { act } = passes

/** Goes past at the height she is at, over her head or under her feet, never before her face. */
export const koi = (more) => ({
  ...passes,
  act: {
    ...act,
    name: 'koi',
    fade: 2,
    begin(it, w) {
      act.begin(it, w)
      it.y = (w.hero.y - lift) * it.layer.rate + (w.hero.turned ? -96 : 104)
    },
  },
  ...more,
})
