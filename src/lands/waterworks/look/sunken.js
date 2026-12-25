import { buried } from '../../kit/paint/sunk.js'
import { colAt, rowAt } from './places.js'
import { groundAt } from './regions.js'

// Things that lie in the dark between the rooms, a little lighter than the rock and no more.
const R = Math.round

// Rubble of an older bath: a drum of a pillar, a capital, a tub on its side, a tap, half a round window.
const drum = ({ d }, { x, y, size, tones: [body, shade, light] }) => {
  const [w, h] = [R(size * 0.8), R(size * 0.5)]
  d(body, x - w / 2, y - h / 2, w, h)
  for (let u = 4; u < w - 2; u += 7) d(shade, x - w / 2 + u, y - h / 2 + 3, 3, h - 6)
  d(light, x - w / 2, y - h / 2, w, 1)
  d(shade, x - w / 2, y + h / 2 - 2, w, 2)
}
const capital = ({ d }, { x, y, size, tones: [body, shade, light] }) => {
  for (let n = 0; n < 5; n++) {
    const [w, v] = [R(size * (0.96 - n * 0.13)), R(y - size * 0.3 + n * size * 0.12)]
    d(n % 2 ? shade : body, x - w / 2, v, w, R(size * 0.12))
    d(light, x - w / 2, v, w, 1)
  }
}
const tub = ({ d, disk }, { x, y, size, turn, tones: [body, shade, light] }) => {
  const way = turn < 0.5 ? -1 : 1
  const w = R(size * 0.92)
  for (let v = 0; v < size * 0.4; v++) {
    const half = w / 2 - (v / (size * 0.4)) ** 3 * w * 0.16
    d(body, x - half + way * v * 0.3, y - size * 0.2 + v, 2 * half, 1)
  }
  d(light, x - w / 2 - 2, y - size * 0.2, w + 4, 2)
  d(shade, x - w / 2 + 4, y - size * 0.2 + 2, w - 8, 3)
  for (const u of [-0.3, 0.3]) disk(body, x + u * w + way * 5, y + size * 0.24, size * 0.06 + 1)
}
const tap = ({ d, disk }, { x, y, size, turn, tones: [body, shade, light] }) => {
  const [way, r] = [turn < 0.5 ? -1 : 1, Math.max(3, R(size * 0.09))]
  d(body, x - size * 0.35, y - r, size * 0.7, 2 * r)
  d(light, x - size * 0.35, y - r, size * 0.7, 1)
  d(body, x + way * size * 0.35 - r, y - r, 2 * r, size * 0.4)
  d(body, x - 2, y - size * 0.36, 4, size * 0.3)
  d(body, x - size * 0.2, y - size * 0.4, size * 0.4, 4)
  disk(shade, x, y, r - 1)
}
const pane = ({ d, disk }, { x, y, size, tones: [body, shade, light] }) => {
  const r = R(size * 0.46)
  disk(body, x, y, r)
  disk(shade, x, y, r - 4)
  d(body, x - r + 3, y - 1, 2 * r - 6, 3)
  d(body, x - 1, y - r + 3, 3, 2 * r - 6)
  d(light, x - r * 0.4, y - r, r * 0.8, 1)
}

// On the bottom of the lake: a scallop, a snail, an anchor.
const scallop = ({ d, disk }, { x, y, size, tones: [body, shade, light] }) => {
  const r = R(size * 0.42)
  disk(body, x, y, r)
  d(shade, x - r, y + r * 0.5, 2 * r + 1, r)
  for (let n = -3; n <= 3; n++)
    for (let v = 0; v < r * 1.3; v++) d(shade, x + n * 0.09 * v * (r / 16), y + r * 0.5 - v, 1, 1)
  d(body, x - r * 0.4, y + r * 0.45, r * 0.8, 4)
  d(light, x - r * 0.5, y - r + 1, r, 1)
}
const snail = ({ disk, d }, { x, y, size, turn, tones: [body, shade, light] }) => {
  const way = turn < 0.5 ? -1 : 1
  for (let n = 0; n < 40; n++) {
    const a = n * 0.36
    const r = size * 0.4 * (1 - n / 44)
    disk(
      n % 3 ? body : shade,
      x + way * Math.cos(a) * r * 0.8,
      y + Math.sin(a) * r * 0.8,
      Math.max(1, r * 0.3),
    )
  }
  d(light, x - size * 0.2, y - size * 0.42, size * 0.4, 1)
}
const anchor = ({ d, disk, line }, { x, y, size, turn, tones: [body, shade, light] }) => {
  const lean = R((turn - 0.5) * size * 0.5)
  const [top, foot] = [y - size * 0.4, y + size * 0.36]
  line(body, x + lean, top, x, foot, 5)
  line(light, x + lean, top, x, foot, 1)
  disk(body, x + lean, top - 1, 5)
  disk(shade, x + lean, top - 1, 2)
  d(body, x + lean * 0.7 - size * 0.18, top + size * 0.14, size * 0.36, 4)
  for (let n = -10; n <= 10; n++)
    d(body, x + n * size * 0.036, foot - (n * n * size) / 520 - 2, size * 0.05 + 1, 5)
}

// Out of the burrows: a root that has felt its way as far as the first pipe, and pebbles.
const root = ({ d }, { x, y, size, turn, tones: [body, shade, light] }) => {
  const way = turn < 0.5 ? -1 : 1
  for (let n = 0; n < size; n++) {
    const u = x + way * (n - size / 2)
    const v = y + 7 * Math.sin(n * 0.09 + turn * 9) + 3 * Math.sin(n * 0.21)
    const thick = 1 + 5 * (1 - n / size)
    d(body, u, v, 1, thick)
    if (n % 3) d(light, u, v)
    if (n % 17 === 9) for (let k = 0; k < 9; k++) d(shade, u + way * k * 0.6, v + thick + k, 2, 1)
  }
}
const pebbles = ({ disk, d }, { x, y, size, turn, tones: [body, , light] }) => {
  for (let n = 0; n < 4; n++) {
    const [u, v] = [x + (n - 1.5) * size * 0.2, y + size * 0.16 * Math.sin(n * 2.1 + turn * 7)]
    const r = 3 + ((n * 3 + R(turn * 5)) % 4)
    disk(body, u, v, r + 1, r)
    d(light, u - r / 2, v - r, r, 1)
  }
}

const tones = ['#15263a', '#0f1c2e', '#24435a']
/** @type {(things: any[], often: number, tones: string[]) => any} */
const lay = (things, often, tones) => buried({ things, often, tones })
const passes = {
  rubble: lay([drum, capital, tub, tap, pane, drum], 0.85, tones),
  shells: lay([scallop, snail, scallop, anchor], 0.8, tones),
  roots: lay([root, pebbles, root], 0.7, ['#2a2035', '#1c172b', '#4a3346']),
}

/** Goes into `look.passes`: what lies in the rock, another thing in every quarter of the house. */
export function sunken() {
  function pass(b, s, k) {
    passes[groundAt(colAt(s.x), rowAt(s.y))]?.(b, s, k)
  }
  pass.along = passes.rubble.along
  pass.across = passes.rubble.across
  return pass
}
