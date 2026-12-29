import { cream, ink, peach, plum } from '../../art/brush.js'
import { arrows, blue, brass, bronze, glint, star, trim } from './details.js'

export function buoy(b, x, y, { value, previous, progress, target, on, t, night }) {
  const { d, post } = b
  const water = y - 46 - Math.round((previous + (value - previous) * progress) * 12)
  d(ink, x - 14, y - 95, 29, 88)
  d('#284567', x - 12, y - 92, 25, 82)
  d('#22587a', x - 12, water, 25, y - water - 10)
  d('#328e9c', x - 12, water, 25, 6)
  for (let j = 0; j < 4; j++) {
    const a = x - 12 + j * 6
    d(glint, a, water + Math.sin(t * 2 + j), 6)
    d('#59c3bf', a + 2, water + 5 + j * 3, 3)
  }
  for (const a of [x - 16, x + 15]) {
    post(a, y - 1, 97)
    for (let j = 0; j < 4; j++) d(peach, a - 2, y - 46 - j * 12, 5, 2)
  }
  trim(b, x, y - 12, 18)
  trim(b, x, y - 97, 18)
  // Candy-striped float and a pair of fixed marks on the gauge.
  d(ink, x - 2, water - 10, 5, 15)
  d(cream, x - 1, water - 9, 3, 5)
  d(ink, x - 8, water - 5, 17, 9)
  d('#ed5244', x - 7, water - 4, 15, 6)
  d(cream, x - 7, water - 2, 15, 2)
  d(peach, x - 5, water - 4, 3)
  arrows(b, x, y - 46 - target * 12, 23, on)
  star(b, x, y - 105, on, t, night)
}

// Small, medium and large castings match the silhouettes in the frieze.
// The score is repeated on every arch so it works on narrow viewports too.
function frieze({ d }, x, y, order, step) {
  d(ink, x - 34, y - 13, 69, 17)
  d('#29465a', x - 32, y - 12, 65, 14)
  d(bronze, x - 34, y - 14, 69, 2)
  for (let j = 0; j < order.length; j++) {
    const a = x + (j - 2) * 13,
      r = [4, 2, 5][order[j]]
    const c = j < step ? glint : j === step ? cream : brass
    d(ink, a - r, y - 2 * r, r * 2 + 1, r * 2)
    d(c, a - 1, y - 2 * r, 3, 2)
    d(c, a - r + 1, y - 2 * r + 2, r * 2 - 1, r * 2 - 2)
    d(c, a - r, y - 1, 2 * r + 1)
    d(c, a, y + 1)
    if (j === step) d(cream, a - 5, y + 2, 11, 2)
  }
}

export function bell(
  b,
  x,
  y,
  { index, on, t, night, state, order, complete, struck, progress, heard, echo },
) {
  const { d, disk, hanging } = b
  const r = [11, 7, 15][index],
    lip = y - 44,
    top = lip - r * 2
  for (const a of [x - 21, x + 21]) {
    d(ink, a - 3, y - 97, 7, 20)
    d(blue, a - 2, y - 97, 5, 20)
    d('#65a397', a - 2, y - 97, 2, 20)
    d(ink, a - 4, y - 77, 9, 78)
    d('#406173', a - 3, y - 76, 6, 76)
    d('#65a397', a - 3, y - 76, 2, 76)
    for (let j = 1; j < 6; j++) d(blue, a - 3, y - j * 12, 7, 2)
    trim(b, a, y - 8, 6)
    trim(b, a, y - 74, 6)
  }
  d(ink, x - 20, y - 78, 41, 7)
  trim(b, x, y - 79, 25)
  hanging(x - 23, y - 75, 13 + index * 4)
  hanging(x + 24, y - 75, 23 - index * 5)
  d(ink, x - 2, y - 75, 5, top - y + 81)
  d(peach, x - 1, y - 75, 2, top - y + 81)
  const ringing = complete || order[state[0] - 1] === index
  // When a bell answers, a column hangs beside its arch. The small
  // bell makes a short narrow plume. Starting over lets the old ones pop.
  if (ringing || echo) {
    const top = y - 72 - r * 3,
      u = x + 39
    for (let j = 0; j < r; j++) {
      const p = (t * 0.32 + j / r) % 1
      const a = u + Math.sin(j * 2 + p * 9) * 4,
        v = lip - p * (lip - top)
      disk(echo ? '#ffcf8a9e' : '#71dfec8a', a, v, 2)
      d(cream, a - 1, v - 1)
    }
    const radius = Math.round(r * 0.45)
    disk(echo ? peach : glint, u, top, radius)
    disk('#30506d', u, top, radius - 1)
    d(cream, u - 1, top - radius + 1, 3)
  } else if (heard) {
    for (let j = -3; j <= 3; j++) d('#f19982', x + 39 + j * 2, lip - 15 + j * j, 2, 2)
  }
  const swing = struck ? Math.sin(progress * Math.PI * 2) * 7 : 0
  const clapper = x + swing + (ringing ? Math.sin(t * 6) * 2 : 0)
  disk(ink, clapper, lip + 3, 4)
  disk(ringing ? glint : brass, clapper, lip + 3, 3)
  if (ringing) {
    for (let j = 0; j < 5; j++) {
      const v = (j * 7 + t * 12) % 35
      const u = x + (j % 2 ? -1 : 1) * (r + 2 + Math.sin(v / 4))
      disk('#95fff988', u, lip - v, 2)
      d(cream, u, lip - v - 1)
    }
  }
  // A stepped bronze casting, with a narrow crown and flared rim.
  for (let j = 0; j < 2 * r; j++) {
    const w = Math.round(r * 0.65 + Math.max(0, j - 1.4 * r) * 0.55 - Math.max(0, 4 - j))
    d(ink, x - w - 1, top + j, 2 * w + 3)
    d(on ? '#3c979a' : bronze, x - w, top + j, 2 * w + 1)
    d(on ? '#69dccc' : brass, x - w, top + j, w)
    d(on ? glint : cream, x - w + 1, top + j, 2)
  }
  d(peach, x - r + 2, lip - 5, 2 * r - 3)
  trim(b, x, lip - 2, r + 1)
  star(b, x, y - 87, on, t, night)
  frieze(b, x, y - 100, order, state[0])
}

export function mill(b, x, y, { value, previous, progress, target, on, t, night }) {
  const { d, disk } = b
  const cy = y - 64,
    wind = target === 1 ? 1 : -1
  // A braced field pump, open to the wind underneath the rotor.
  for (const dir of [-1, 1]) {
    b.line(ink, x - 3, cy, x + dir * 14 - 3, y - 6, 7)
    b.line(bronze, x - 2, cy, x + dir * 14 - 2, y - 5, 5)
    b.line(peach, x - 2, cy, x + dir * 14 - 2, y - 5)
    trim(b, x + dir * 14, y - 4, 6)
  }
  trim(b, x, y - 15, 14)
  d(ink, x - 1, cy - 37, 3, 37)
  for (let j = 0; j < 18; j++) {
    const a = x + wind * (j + 2),
      h = 9 - Math.floor(j / 2),
      top = cy - 37 + (Math.sin(j * 0.4 - t * 3) * j) / 12
    d(ink, a, top - 1, 1, h + 2)
    d(j === 4 || j === 7 ? ink : '#f1473f', a, top, 1, h)
    d(peach, a, top)
  }
  // Cardinal sails share a pivot. Only the scarlet cloth follows the pennant.
  disk(ink, x, cy, 11)
  const turns = (value - previous + 4) % 4
  const rotation = (turns === 3 ? -1 : turns) * (progress - 1)
  for (let j = 0; j < 4; j++) {
    const angle = ((j + rotation) * Math.PI) / 2
    const dx = Math.sin(angle),
      dy = -Math.cos(angle)
    const cloth = j === value ? '#ed3f31' : '#ffdc95'
    const u = x + dx * 19,
      v = cy + dy * 19
    const shade = j === value ? '#aa2c3a' : bronze
    for (let r = 4; r >= 2; r--) {
      const color = r === 4 ? ink : r === 3 ? shade : cloth
      b.line(color, x + dx * 9 - r, cy + dy * 9 - r, u - r, v - r, 2 * r + 1)
    }
    d(ink, u - 3, v - 3, 7, 7)
    d(cloth, u - 2, v - 2, 5, 5)
    b.line(cream, u - dy * 2, v + dx * 2, u + dy * 2, v - dx * 2)
    if (j === value)
      for (const k of [12, 15]) {
        b.line(ink, x + dx * k - dy * 2, cy + dy * k + dx * 2, x + dx * k + dy * 2, cy + dy * k - dx * 2)
      }
  }
  star(b, x, cy, on, t, night)
}

export function ice(b, x, y, { value, previous, progress, on, t, night, index, struck, tool }) {
  const { d, rock } = b
  const base = y - 49
  rock(x, y, 26, 48, [ink, plum, blue, '#739fbf'])
  for (const a of [x - 20, x + 16]) {
    d(ink, a, base - 24, 5, 30)
    d(blue, a + 1, base - 23, 3, 28)
    d('#739fbf', a + 1, base - 24, 1, 25)
  }
  d(ink, x - 23, base - 32, 4, 12)
  for (let j = 1; j <= 2; j++) {
    const h = base - 9 * j
    d(ink, x - 13, h, 27, 9)
    d('#2e5278', x - 12, h + 1, 25, 7)
    d('#92c3e1', x - 10, h + 2, 5)
    d('#92c3e1', x + 5, h + 6, 5)
  }
  const jammed = struck && value === previous
  const tilt = jammed ? Math.round(Math.sin(progress * Math.PI) * 6) : 0
  b.line('#bcfaff', x - 20, base - tilt, x + 18, base + tilt, 3)
  for (let j = 0; j < 3; j++) d('#83d4ff', x - 19 + j * 3, base + 2, 2, 6 - j * 2)
  for (let j = 0; j < value; j++) {
    // A slab entering at the foot of the chute lifts the stack above it.
    if (j === 0 && value > previous && !progress) continue
    const lift = Math.sign(value - previous) * (1 - progress)
    const h = base - 9 * (j + 1 - lift)
    const u = j === 0 && lift > 0 ? x + (tool === 'bobbin' ? 1 : -1) * 20 * lift : x
    d(ink, u - 13, h, 27, 9)
    d('#4778c8', u - 12, h + 1, 25, 7)
    d('#5fd0eb', u - 12, h + 1, 19, 6)
    d(glint, u - 12, h + 1, 24, 2)
    d('#edfaff', u - 10, h + 2, 3, 4)
    for (let k = 0; k < 5; k++) d('#b3faff', u + 3 - k, h + k + 2, 3)
  }
  arrows(b, x, base - 18, 20, on)
  star(b, x - 23, base - 32, on, t, night)
  // The last chute bends back into a return channel under the ice.
  const dir = index === 2 ? -1 : 1
  d(glint, x - 8, base + 8, 16, 2)
  if (index === 2) {
    d(glint, x + 7, base + 4, 2, 6)
    d(glint, x + 2, base + 4, 6, 2)
  }
  for (let j = 0; j < 5; j++) d(glint, x + dir * (4 + j), base + 4 + j, 1, 10 - 2 * j)
}
