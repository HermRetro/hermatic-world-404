import { buried } from '../../kit/paint/sunk.js'

// What came down with the houses and never got out of the earth again, a little lighter than the dark round it.
// Each draws itself around `x`, `y`, no farther than half of `size` away.
const R = Math.round

const chair = ({ d }, { x, y, size, turn, tones: [body, shade, light] }) => {
  const k = size / 40
  const over = turn < 0.4 ? -1 : 1
  const at = (u, v, w, h, c) =>
    d(c, x + R(u * k), y + R((over > 0 ? v : -v - h) * k), Math.max(1, R(w * k)), Math.max(1, R(h * k)))
  at(-13, -19, 4, 38, body)
  at(-13, 0, 25, 5, light)
  at(8, 3, 4, 16, body)
  for (const v of [-16, -9]) at(-11, v, 3, 2, shade)
}
const teapot = ({ d, disk }, { x, y, size, tones: [body, shade, light] }) => {
  const r = R(size * 0.28)
  disk(body, x, y + 3, r)
  disk(shade, x + 2, y + 5, r - 4)
  d(light, x - r + 3, y + 3 - r + 2, r, 1)
  d(body, x - 3, y - r - 1, 7, 4)
  for (let i = 0; i < r; i++) d(body, x + r - 2 + (i >> 1), y + 4 - i, 4, 2)
  for (let v = -5; v < 6; v++) d(body, x - r - 5 + R((v * v) / 9), y + 3 + v, 2)
}
const clock = ({ d, disk }, { x, y, size, tones: [body, shade, light] }) => {
  const r = size >> 1
  disk(body, x, y, r)
  disk(shade, x, y, r - 3)
  for (let n = 0; n < 12; n++) {
    const a = (n / 12) * 2 * Math.PI
    d(light, x + R((r - 6) * Math.sin(a)), y - R((r - 6) * Math.cos(a)), 2, 2)
  }
  // Four minutes past four.
  for (let i = 0; i < r * 0.5; i++) d(light, x + R(i * 0.85), y + R(i * 0.5), 1, 1)
  for (let i = 0; i < r * 0.68; i++) d(light, x + R(i * 0.4), y - R(i * 0.9), 1, 1)
}
const umbrella = ({ d }, { x, y, size, turn, tones: [body, shade, light] }) => {
  const r = R(size * 0.46)
  const over = turn < 0.5 ? 1 : -1
  for (let v = 0; v < r; v++) {
    const half = R(Math.sqrt(r * r - (r - v) * (r - v)))
    d(v % 7 === 6 ? shade : body, x - half, y - over * (r - 4 - v), 2 * half)
  }
  d(light, x - 1, y - r + 4, 1, R(size * 0.8))
}
const piano = ({ d }, { x, y, size, tones: [body, shade, light] }) => {
  const [w, h] = [size - 4, R(size * 0.6)]
  const [left, top] = [x - (w >> 1), y - (h >> 1)]
  d(body, left, top, w, h)
  d(light, left, top, w, 1)
  d(shade, left + 3, top + 4, w - 6, R(h * 0.3))
  d(light, left + 2, top + R(h * 0.52), w - 4, 4)
  for (let u = 4; u < w - 4; u += 3) d(shade, left + u, top + R(h * 0.52), 1, 3)
  for (const u of [2, w - 6]) d(body, left + u, top + h, 4, 4)
}
const letter = ({ d }, { x, y, size, tones: [body, shade, light] }) => {
  const [w, h] = [R(size * 0.72), R(size * 0.46)]
  d(body, x - w / 2, y - h / 2, w, h)
  for (let i = 0; i < w / 2; i++) for (const s of [-1, 1]) d(shade, x + s * (w / 2 - i) - (s > 0 ? 1 : 0), y - h / 2 + i * 0.7, 1, 1) // prettier-ignore
  d(light, x - w / 2, y - h / 2, w, 1)
}
const lamp = ({ d }, { x, y, size, tones: [body, shade, light] }) => {
  const h = size - 2
  const top = y - (h >> 1)
  d(body, x - 1, top + 12, 3, h - 12)
  d(body, x - 6, top + h - 3, 13, 3)
  d(body, x - 6, top + 2, 13, 12)
  d(shade, x - 4, top + 4, 9, 8)
  d(light, x - 7, top, 15, 2)
}

/** Lies in the earth of the whole town. */
export const household = buried({
  things: [chair, teapot, clock, umbrella, piano, letter, lamp],
  often: 0.42,
  tones: ['#201c3b', '#19162f', '#2c274a'],
  stuff: [1],
})
