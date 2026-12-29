import { cream, ink, peach, plum, violet, rose } from '../../art/brush.js'
import { rows, trail } from './projection.js'
import { rayOffset } from './connections.js'
import { blue, brass, bronze, glint, star, trim } from './details.js'

// Follow the shortest single tick in either direction, including
// backwards across noon or the bottom edge of a chart.
function tick(previous, value, progress, size) {
  if (previous === value) return value
  const dir = (previous + 1) % size === value ? 1 : -1
  return (previous + dir * progress + size) % size
}

export function prism(b, x, y, { value, previous, progress, target, on, powered, index, t, night }) {
  const { d, line } = b
  const cy = y - 48
  d(ink, x - 9, cy + 9, 19, 40)
  d('#873e5a', x - 7, cy + 10, 15, 38)
  d(brass, x - 7, cy + 10, 4, 38)
  d(peach, x - 6, cy + 10, 2, 38)
  trim(b, x, y - 5, 14)
  trim(b, x, cy + 11, 13)
  // Only the eastern collector has its own source. Elsewhere, show the
  // angle of an unpowered lens with a faint dashed sight line.
  if (index === 2) {
    d('#fc6589', x - 1, cy + 11, 5, 30)
    d(cream, x, cy + 11, 2, 30)
  }
  const aim = previous + (value - previous) * progress
  const end = x + rayOffset(aim)
  if (powered) {
    for (let j = 0; j < 3; j++) {
      const offset = (j - 1) * 2
      line(['#fa628a', cream, '#66fffa'][j], x + offset, cy, end + offset, cy - 44, 2)
    }
  } else {
    for (let j = 4; j <= 11; j++) d('#e7e4efaa', x + ((end - x) * j) / 11, cy - j * 4, 2, 2)
  }
  for (let j = -14; j <= 14; j++) {
    const w = Math.round(13 - Math.abs(j) * 0.82)
    d(ink, x - w - 1, cy + j, 2 * w + 3)
    d('#724caa', x - w, cy + j, 2 * w + 1)
    d('#51cbdf', x - w, cy + j, w)
    d(j < 0 ? glint : '#52a5d3', x - w, cy + j, Math.ceil(w * 0.5))
    d(j < 0 ? '#96b9ff' : '#e080bf', x, cy + j, Math.ceil(w * 0.6))
  }
  line(cream, x, cy, x + rayOffset(aim) / 4, cy - 10, 2)
  d('#ffffff', x - 2, cy - 2, 5, 5)
  star(b, x + rayOffset(target), cy - 44, on, t, night)
}

export function cap(b, x, y, { value, previous, progress, on, t, night, index }) {
  const { d, disk, line } = b
  const growth = previous + (value - previous) * progress
  const cy = y - 50 - Math.round(growth * 9) + Math.round(Math.sin(t * 2 + index) * 1.5)
  const light = on ? glint : '#b394b9'
  for (const dir of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const a = x + dir * (5 + 6 * j)
      line(ink, a, y - 8 + j * 2, a + dir * 6, y - 6 + j * 2, 3)
      d(light, a, y - 7 + j * 2, 3)
    }
  }
  // A fluted ivory stalk and a skirt of gills.
  d(ink, x - 7, cy, 15, y - cy)
  d('#986996', x - 6, cy, 12, y - cy)
  d(light, x - 5, cy, 7, y - cy)
  d('#fff1d9', x - 4, cy + 13, 2, y - cy - 16)
  // The three growth nodes open in turn, then the cap sheds its spores.
  for (let j = 0; j < 3; j++) {
    const u = x + (j - 1) * 10,
      v = cy - 19 + Math.abs(j - 1) * 3
    disk(ink, u, v, 4)
    disk(j < value ? glint : '#78557a', u, v, 3)
    if (j < value) d(cream, u - 1, v - 2, 2, 2)
  }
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
  star(b, x, cy - 5, on, t, night)
  if (on)
    for (let j = 0; j < 5; j++) {
      const u = (j * 7 + t * 6) % 31
      d(glint, x + Math.sin(j * 2.5 + t) * 24, cy - 13 - u, 2, 2)
    }
}

export function clock(b, x, y, { value, previous, progress, on, t, night }) {
  const { d, disk, line } = b
  const cy = y - 64
  d(ink, x - 14, cy, 29, 65)
  d(plum, x - 12, cy, 25, 64)
  for (const a of [x - 11, x + 9]) d(rose, a, cy, 3, 60)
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
      j % 2 ? cream : peach,
      x + Math.cos(a) * 14 - 1,
      cy + Math.sin(a) * 14 - 1,
      j % 2 ? 3 : 1,
      j % 2 ? 3 : 1,
    )
  }
  // A fixed notch and a hairline line up when the hands reach noon.
  d(ink, x - 2, cy - 21, 5, 9)
  d(on ? glint : peach, x - 1, cy - 20, 3, 7)
  d(on ? glint : '#f2a45d80', x, cy - 13, 1, 25)
  const angle = (tick(previous, value, progress, 6) * Math.PI) / 3
  const u = x + Math.sin(angle) * 11,
    v = cy - Math.cos(angle) * 11
  line(cream, x - 1, cy - 1, u - 1, v - 1, 3)
  disk(cream, u, v, 2)
  disk(ink, x, cy, 4)
  disk(brass, x, cy, 2)
  star(b, x, cy - 27, on, t, night)
}

export function scope(b, x, y, { index, state, before, progress, on, t, night }) {
  const { d, line } = b
  const cy = y - 76
  for (const dir of [-1, 1]) {
    line(ink, x - 2, cy + 16, x + dir * 18 - 2, y - 4, 5)
    line(rose, x - 1, cy + 16, x + dir * 18 - 1, y - 4, 2)
  }
  d(ink, x - 2, cy + 18, 5, 58)
  d(brass, x - 1, cy + 18, 2, 58)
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
  // Etched sockets stay still. Sliding the local column carries all its
  // stars up one row, wrapping around the top of the finder.
  const column = (i) => x + (i - 1) * 13
  const row = (j, offset = 0) => cy + 18 - ((rows[j] + offset) % 7) * 6
  for (let j = 1; j < trail.length; j++)
    line(peach, column(trail[j - 1]), row(j - 1), column(trail[j]), row(j))
  trail.forEach((i, j) => {
    const u = column(i),
      h = row(j)
    d(peach, u - 3, h - 3, 7, 7)
    d(ink, u - 2, h - 2, 5, 5)
  })
  trail.forEach((i, j) => {
    const offset = tick(before[i], state[i], progress, 7)
    const u = column(i),
      h = row(j, offset)
    if (h < cy - 21) return
    const c = state[i] === 0 ? glint : cream
    d(c, u - 2, h, 5)
    d(c, u, h - 2, 1, 5)
    d('#ffffff', u, h)
  })
  star(b, x, cy - 34, on, t, night)
}
