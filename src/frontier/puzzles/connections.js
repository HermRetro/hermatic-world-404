import { cream, ink, peach, plum } from '../../art/brush.js'
import { blue, brass, bronze, glint } from './details.js'

export const rayOffset = (aim) => (aim * 2 - 3) * 10

// Carry the same beam through the receiver and into the next prism. The
// etched guide stays visible in the dark, even on the far side of a gap.
function relay({ line, d }, a, b, t) {
  const x = b.x + rayOffset(b.target),
    y = b.y - 92
  if (b.on) {
    line('#ff7696', x - 1, y - 1, a.x - 1, a.y - 49, 3)
    line(cream, x, y, a.x, a.y - 48)
  }
  const span = x - a.x
  for (let u = (t * 34) % 12; u < span; u += 12) {
    const v = y + ((a.y - 48 - y) * u) / span
    d(b.on ? glint : '#ffebbd99', x - u, v, 3, 2)
  }
}

function drive({ line, disk, d }, a, b, belt, t) {
  const y = a.y - 49,
    end = b.y - 49
  for (const side of [-1, 1]) {
    const offset = side * 8,
      to = belt && !a.on && side > 0 ? 17 : offset
    line(ink, a.x - 1, y + offset - 1, b.x - 1, end + to - 1, 3)
    line(belt ? bronze : brass, a.x, y + offset, b.x, end + to)
    for (let u = 14; u < b.x - a.x - 10; u += 18) {
      const v = y + offset + ((end + to - y - offset) * u) / (b.x - a.x)
      d(peach, a.x + u, v - 1, 2, 3)
    }
  }
  const x = (a.x + b.x) / 2,
    v = (y + end) / 2
  if (belt) {
    const weight = v + (a.on ? 8 : 13)
    line(ink, x, weight, x, weight + 8, 2)
    disk(ink, x, weight + 9, 5)
    disk(a.on ? glint : brass, x, weight + 9, 3)
  } else {
    // Ratchet teeth face the clocks that will advance with this one.
    for (let j = -1; j <= 1; j++) {
      const u = x + j * 7
      const color = a.on && Math.floor(t * 3) % 3 === j + 1 ? glint : peach
      for (let k = 0; k < 4; k++) {
        d(ink, u + k, v - 4 + k, 3, 9 - 2 * k)
        d(color, u + k, v - 3 + k, 1, 7 - 2 * k)
      }
    }
  }
}

function channel(b, a, next, f, water, complete) {
  const { d, line } = b
  const h = water ? 36 : 23,
    y = a.y - h,
    end = next.y - h
  const span = next.x - a.x
  for (let u = 38; u < span - 20; u += 38) {
    const x = a.x + u,
      top = Math.round(y + ((end - y) * u) / span)
    const ground = Math.round(f.ground(x + Math.round(f.ox)))
    if (ground > top) b.post(x, ground, ground - top)
  }
  line(ink, a.x, y, next.x, end, 7)
  line(water ? bronze : blue, a.x, y + 1, next.x, end + 1, 5)
  line(water ? '#287894' : '#a3d9ff', a.x, y + 1, next.x, end + 1, 2)
  for (let u = 22 + ((f.t * (complete ? 24 : 0)) % 26); u < span - 16; u += 26) {
    const top = y + ((end - y) * u) / span
    const c = a.on || complete ? glint : cream
    d(c, a.x + u, top + 1, 4, 2)
    d(c, a.x + u + 3, top, 2, 4)
    d(c, a.x + u + 5, top + 1, 2, 2)
  }
}

function mycelium({ d }, a, b, f) {
  const ox = Math.round(f.ox)
  for (let x = a.x; x < b.x; x += 2) {
    const y = f.ground(x + ox) - 6 + 2 * Math.sin((x + ox) / 6)
    const live = x < (a.x + b.x) / 2 ? a.on : b.on
    d(ink, x, y - 1, 3, 5)
    d(live ? '#38c0ae' : plum, x, y, 2, 3)
    d(live ? glint : '#b394b9', x, y, 2)
    if ((x - a.x) % 18 === 0) {
      d(ink, x, y - 5, 3, 5)
      d(live ? glint : '#c2869b', x - 1, y - 6, 5, 3)
    }
  }
}

export function connections(b, f, sockets, complete) {
  for (let i = 0; i < sockets.length - 1; i++) {
    const a = sockets[i],
      next = sockets[i + 1]
    if (next.x < -40 || a.x > f.W + 40) continue
    switch (f.id) {
      case 'shore':
      case 'frost':
        channel(b, a, next, f, f.id === 'shore', complete)
        break
      case 'amber':
      case 'silent':
        drive(b, a, next, f.id === 'amber', f.t)
        break
      case 'glass':
        relay(b, a, next, f.t)
        break
      case 'root':
        mycelium(b, a, next, f)
        break
    }
  }
}
