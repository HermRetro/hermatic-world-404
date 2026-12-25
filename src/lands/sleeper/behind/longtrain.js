import { cream, ink, peach } from '../../../art/brush.js'
import { sheet } from '../country/sheet.js'
import { toward } from '../../kit/numbers.js'
import { alongOf, sound } from '../../kit/behind/stage.js'
import { lineOf, standing } from '../line.js'

// The other train. When the country has stood still for a while one can make it out behind the mountains: as long
// as the sky and ten times as high as this one, and dark but for one window, where somebody is having tea.
const distantHorn = { volume: 0.35, pitch: 0.65 }
const patience = 20
const car = 560
const body = 190
const [wide, high] = [128, 96]
const dark = ['#04050f', '#0a0c1e', '#4a4678', '#1c1e40']
const R = Math.round

/** Says when the country has stood for long enough. It goes into the step of the land. */
export function waitForTrain(land, w, dt) {
  land.state.still = standing(land) ? (land.state.still ?? 0) + dt : 0
  const long = land.state.still >= patience
  if (long !== !!w.on(land, 'long-halt')) w.set(land, 'long-halt', long)
}

const side = sheet(car, body, ({ d }) => {
  d(dark[2], 0, 8, car - 14, 2)
  d(dark[0], 0, 10, car - 14, body - 34)
  for (let v = 0; v < 8; v++) d(dark[1], 20 - v * 2, 8 - v, car - 54 + v * 4, 1)
  for (const y of [28, 132, 138]) d(dark[3], 0, y, car - 14, 1)
  for (let x = 34; x < car - 120; x += 164) {
    d(dark[2], x - 4, 36, wide + 8, high - 8)
    d(dark[1], x, 40, wide, high - 16)
    d(dark[3], x + 8, 46, 2, 40)
  }
  // The leather between two of its carriages, and what it rolls on.
  for (let v = 24; v < body - 40; v++) d(v % 6 < 3 ? dark[1] : dark[0], car - 14, v, 14, 1)
  d(dark[0], 0, body - 26, car, 8)
  for (const x of [70, 150, 380, 460])
    for (let v = -24; v < 14; v++) {
      const half = R(Math.sqrt(26 * 26 - v * v))
      d(v < -14 ? dark[3] : dark[0], x - half, body - 14 + v, 2 * half, 1)
    }
})

// Whoever sits there would fill a carriage of ours from wall to wall.
const sitter = sheet(wide, high, (b) => {
  const { d, disk } = b
  d(ink, 0, 0, wide, high - 16)
  d('#c57351', 2, 2, wide - 4, high - 20)
  d(peach, 4, 4, wide - 8, high - 24)
  d(cream, 4, 4, wide - 8, 5)
  for (let v = 0; v < 26; v++) d('#a85c50', 4, 4 + v, 22 - (v >> 1), 1)
  for (let v = 0; v < 26; v++) d('#a85c50', wide - 26 + (v >> 1), 4 + v, 22 - (v >> 1), 1)
  disk('#2a1830', 70, 92, 46, 44)
  d(peach, 0, 80, 4, 16)
  disk('#3a2038', 66, 38, 19, 21)
  disk('#2a1830', 72, 34, 18, 19)
  // A nose, against the light.
  for (let v = 0; v < 9; v++) d('#3a2038', 47 - Math.round(v * 0.9), 32 + v, 6, 1)
  // An ear, and the light of the lamp along a cheek.
  disk('#5c344a', 82, 40, 4, 7)
  for (let v = 0; v < 24; v++) d('#a85c50', 47 + R(((v - 12) * (v - 12)) / 40), 28 + v, 2, 1)
  d(ink, 54, 38, 5, 2)
})

export const longtrain = {
  name: 'longtrain',
  large: true,
  fade: 3.5,
  begin(it, w) {
    it.x = R(alongOf(it, w) * it.layer.rate) + 74
    it.cup = 0
    sound(it, w, 'horn', distantHorn)
  },
  step(it, w, dt) {
    it.cup = toward(it.cup, w.quiet >= 1 ? 1 : 0, dt * 0.7)
    if (lineOf(it.land).rest === null) it.over = true
  },
  paint(it, b, s) {
    const { ctx, d } = b
    const y = R(it.y - 100)
    const first = it.x - 198 - wide / 2
    for (let x = first - 2 * car; x < s.right; x += car) if (x + car > s.left) side.flat(ctx, x, y)
    const [u, v] = [it.x - wide / 2, y + 40]
    ctx.save()
    ctx.beginPath()
    ctx.rect(u, v, wide, high - 16)
    ctx.clip()
    sitter.flat(ctx, u, v)
    // A cup no larger than a thimble between two fingers.
    const [cx, cy] = [R(it.x - 30 + 12 * it.cup), R(v + 70 - 22 * it.cup)]
    b.line('#3a2038', cx + 6, cy + 5, it.x + 4, v + 84, 12)
    d(ink, cx - 5, cy - 1, 9, 7)
    d(cream, cx - 4, cy, 7, 5)
    d('#c57351', cx - 4, cy + 3, 7, 1)
    ctx.restore()
    d(dark[0], it.x - 1, v, 3, high - 16)
    s.shine(it.x, v + 40, 88, '#ffcc87', 0.3)
  },
}
