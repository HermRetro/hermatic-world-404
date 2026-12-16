import { cream, ink, peach, plum, violet, rose } from '../../brush.js'
import { blue, brass, bronze, glint, star, trim } from './details.js'

export function prism(b, x, y, { value, target, on, t, night }) {
  const { d, line } = b
  const cy = y - 44
  d(ink, x - 9, cy + 9, 19, 36)
  d('#873e5a', x - 7, cy + 10, 15, 34)
  d(brass, x - 7, cy + 10, 4, 34)
  d(peach, x - 6, cy + 10, 2, 34)
  trim(b, x, y - 5, 14)
  trim(b, x, cy + 11, 13)
  d('#fc6589', x - 1, cy + 11, 5, 26)
  d(cream, x, cy + 11, 2, 26)
  // A shaft of sunlight enters the cut glass from the kiln below.
  const end = x + (value - 1) * 32
  for (let j = 0; j < 3; j++) {
    const offset = (j - 1) * 2
    line(['#fa628a', cream, '#66fffa'][j], x + offset, cy, end + offset, cy - 40, 2)
  }
  for (let j = -14; j <= 14; j++) {
    const w = Math.round(13 - Math.abs(j) * 0.82)
    d(ink, x - w - 1, cy + j, 2 * w + 3)
    d('#724caa', x - w, cy + j, 2 * w + 1)
    d('#51cbdf', x - w, cy + j, w)
    d(j < 0 ? glint : '#52a5d3', x - w, cy + j, Math.ceil(w * 0.5))
    d(j < 0 ? '#96b9ff' : '#e080bf', x, cy + j, Math.ceil(w * 0.6))
  }
  line(cream, x, cy, x + (value - 1) * 8, cy - 10, 2)
  d('#ffffff', x - 2, cy - 2, 5, 5)
  star(b, x + (target - 1) * 32, cy - 40, on, t, night)
}

export function cap(b, x, y, { on, t, night, index }) {
  const { d, disk, line } = b
  const cy = y - 47 + Math.round(Math.sin(t * 2 + index) * 1.5)
  const light = on ? glint : '#b394b9'
  for (const dir of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const a = x + dir * (5 + 6 * j)
      line(ink, a, y - 8 + j * 2, a + dir * 6, y - 6 + j * 2, 3)
      d(light, a, y - 7 + j * 2, 3)
    }
  }
  // A fluted ivory stalk, skirt of gills and a second, much younger cap.
  d(ink, x - 7, cy, 15, y - cy)
  d('#986996', x - 6, cy, 12, y - cy)
  d(light, x - 5, cy, 7, y - cy)
  d('#fff1d9', x - 4, cy + 13, 2, 24)
  disk(ink, x, cy + 3, 21, 8)
  disk(on ? '#3f919a' : '#725581', x, cy + 3, 20, 7)
  for (let j = -3; j <= 3; j++) line(light, x + j * 6, cy + 3, x + j * 4, cy + 8)
  d(ink, x - 6, cy - 16, 13)
  for (let j = 0; j < 18; j++) {
    const w = Math.round(21 * Math.sqrt(1 - ((17 - j) / 18) ** 2))
    d(ink, x - w - 1, cy - 15 + j, w * 2 + 3)
    d(on ? '#10768c' : '#553665', x - w, cy - 15 + j, w * 2 + 1)
    d(on ? '#47dace' : '#975380', x - w, cy - 15 + j, w * 1.5)
  }
  d(on ? glint : rose, x - 12, cy - 9, 3, 2)
  d(on ? glint : rose, x + 14, cy - 3, 3, 2)
  d(light, x - 18, cy + 2, 37, 2)
  d(light, x - 15, cy - 5, 5, 3)
  d(light, x + 9, cy - 7, 4, 4)
  d(light, x - 8, cy - 12, 4, 2)
  d(ink, x + 12, y - 17, 6, 18)
  d(light, x + 13, y - 16, 3, 16)
  disk(ink, x + 15, y - 16, 9, 6)
  disk(on ? '#59dfbc' : '#af6d91', x + 15, y - 17, 8, 4)
  d(light, x + 11, y - 19, 4, 2)
  star(b, x, cy - 5, on, t, night)
  if (on)
    for (let j = 0; j < 5; j++) {
      const u = (j * 7 + t * 6) % 31
      d(glint, x + Math.sin(j * 2.5 + t) * 24, cy - 13 - u, 2, 2)
    }
}

export function clock(b, x, y, { value, on, t, night }) {
  const { d, disk, line } = b
  const cy = y - 51
  d(ink, x - 14, cy, 29, 52)
  d(plum, x - 12, cy, 25, 51)
  for (const a of [x - 11, x + 9]) d(rose, a, cy, 3, 47)
  const pendulum = Math.round(Math.sin(t * 2.6) * 5)
  line(brass, x, cy + 15, x + pendulum, y - 12, 2)
  disk(bronze, x + pendulum, y - 12, 4)
  disk(peach, x + pendulum, y - 13, 3)
  trim(b, x, y - 5, 17)
  for (let j = 0; j < 12; j++) {
    const a = (j * Math.PI) / 6,
      u = x + Math.cos(a) * 21,
      v = cy + Math.sin(a) * 21
    d(ink, u - 3, v - 3, 7, 7)
    d(brass, u - 2, v - 2, 5, 5)
  }
  disk(ink, x, cy, 22)
  disk(brass, x, cy, 20)
  disk(ink, x, cy, 18)
  disk(on ? '#246179' : plum, x, cy, 16)
  for (let j = 0; j < 12; j++) {
    const a = (j * Math.PI) / 6
    d(
      j % 3 ? peach : cream,
      x + Math.cos(a) * 14 - 1,
      cy + Math.sin(a) * 14 - 1,
      j % 3 ? 1 : 3,
      j % 3 ? 1 : 3,
    )
  }
  const dx = [0, 1, 0, -1][value],
    dy = [-1, 0, 1, 0][value]
  d(cream, x - 1 + (dx < 0 ? -11 : 0), cy - 1 + (dy < 0 ? -11 : 0), dx ? 14 : 3, dy ? 14 : 3)
  d(cream, x + dx * 9 - 2, cy + dy * 9 - 2, 5, 5)
  disk(ink, x, cy, 4)
  disk(brass, x, cy, 2)
  star(b, x, cy - 27, on, t, night)
}

export function scope(b, x, y, { index, step, order, on, t, night }) {
  const { d, line } = b
  const cy = y - 59
  for (const dir of [-1, 1]) {
    line(ink, x - 2, cy + 16, x + dir * 18 - 2, y - 4, 5)
    line(rose, x - 1, cy + 16, x + dir * 18 - 1, y - 4, 2)
  }
  d(ink, x - 2, cy + 18, 5, 41)
  d(brass, x - 1, cy + 18, 2, 41)
  d(ink, x - 23, cy - 24, 47, 51)
  d(violet, x - 21, cy - 23, 43, 48)
  d('#211d40', x - 20, cy - 22, 41, 46)
  trim(b, x, cy - 27, 23)
  trim(b, x, cy + 24, 23)
  // Each finder shows the whole chart. Its brass rail picks out the local column.
  const rail = x + (index - 1) * 13
  d(blue, rail - 4, cy - 21, 9, 45)
  d(brass, rail - 4, cy - 21, 9, 2)
  d(brass, rail - 4, cy + 21, 9, 2)
  let last = x
  for (let j = 0; j < order.length; j++) {
    const a = x + (order[j] - 1) * 13,
      h = cy + 16 - j * 8
    if (j) line(j < step ? glint : violet, last, h + 8, a, h)
    last = a
  }
  for (let j = 0; j < order.length; j++) {
    const a = x + (order[j] - 1) * 13,
      h = cy + 16 - j * 8
    const c = j < step ? glint : j === step ? cream : '#a390b6'
    d(ink, a - 2, h - 2, 5, 5)
    d(c, a - 1, h - 1, 3, 3)
    if (j === step) {
      d(c, a - 3, h, 7)
      d(c, a, h - 3, 1, 7)
    }
    if (j >= step) d(ink, a, h)
  }
  star(b, x, cy - 34, on, t, night)
}
