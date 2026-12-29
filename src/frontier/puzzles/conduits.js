import { ink, cream, peach } from '../../art/brush.js'
import { blue, bronze, brass, glint } from './details.js'

function arrow({ d }, x, y, dir, c) {
  d(c, x - 3, y - 1, 7, 2)
  for (let j = 0; j < 4; j++) d(c, x + dir * j, y - 3 + j, 1, 7 - 2 * j)
}

// A glass elbow makes the flow of the open inlet visible. Until the
// upstream mark is met a downstream pump pulls a fresh slug of tide in.
function joint({ line, d, disk }, x, y, sealed, age) {
  line(ink, x - 4, y + 1, x - 4, y - 14, 9)
  d('#355870', x - 2, y - 15, 5, 17)
  d('#83cdcb', x - 2, y - 14, 1, 12)
  d(ink, x - 6, y - 16, 13, 4)
  d(peach, x - 5, y - 15, 11)
  disk(ink, x, y, 8)
  disk(sealed ? '#267466' : '#365575', x, y, 6)
  disk('#20546a', x, y, 4)
  d(glint, x - 3, y - 3, 2, 2)
  if (sealed) {
    d(ink, x - 8, y - 18, 17, 6)
    d(glint, x - 7, y - 17, 15, 3)
    d(glint, x - 2, y - 5, 4, 11)
    d(cream, x - 2, y - 5, 1, 11)
  } else {
    const drop = Math.round(18 * (age % 1))
    d('#a1eaff', x - 1, y - 22 + drop, 3, 5)
    d(cream, x - 1, y - 22 + drop)
  }
}

function channel(b, a, next, f, water, complete) {
  const { line } = b
  const h = water ? 36 : 42
  const y = a.y - h,
    end = next.y - h,
    span = next.x - a.x
  const level = (u) => Math.round(y + ((end - y) * u) / span)
  for (let u = 38; u < span - 20; u += 38) {
    const x = a.x + u,
      top = level(u)
    const ground = Math.round(f.ground(x + f.ox))
    if (ground > top) b.post(x, ground, ground - top)
  }
  // Brush lines grow down and to the right. Centre the bore and rim
  // on the same axis so the lower edge never disappears into a hill.
  line(ink, a.x - 5, y - 5, next.x - 5, end - 5, 11)
  line(water ? bronze : blue, a.x - 3, y - 3, next.x - 3, end - 3, 7)
  line(water ? '#247997' : '#6b9cc4', a.x - 2, y - 2, next.x - 2, end - 2, 5)
  line(water ? '#80cdda' : '#b2eeff', a.x, y - 2, next.x, end - 2)
  const active = f.away?.reaction
  const tidal = water && active?.index === next.index && !a.on
  const mid = span / 2
  const run = f.reduced ? 0 : tidal ? active.age * 94 : complete ? f.t * 22 : 0
  for (let u = 29 + (run % 29); u < span - 19; u += 29) {
    if (water && Math.abs(u - mid) < 11) continue
    if (water && !a.on && u > mid && !tidal) continue
    arrow(b, a.x + u, level(u), 1, a.on || tidal ? glint : cream)
  }
  if (water) joint(b, a.x + mid, level(mid), a.on, tidal ? run * 0.065 : f.t * 0.7)
}

function returnDuct(b, west, east) {
  const { d, line, disk } = b
  const floor = Math.max(west.y, east.y) + 13
  const left = west.x - 19,
    right = east.x + 19
  for (const [x, y] of [
    [left, west.y],
    [right, east.y],
  ]) {
    d(ink, x - 6, y - 16, 13, floor - y + 18)
    d(blue, x - 4, y - 15, 9, floor - y + 16)
    d('#79a9c5', x - 3, y - 15, 2, floor - y + 15)
    d(ink, x - 8, y - 20, 17, 7)
    d(brass, x - 6, y - 19, 13, 2)
    d(ink, x - 7, y - 2, 15, 5)
    d('#96c8e6', x - 6, y - 2, 13, 2)
  }
  const span = right - left
  d(ink, left, floor - 6, span, 13)
  d(blue, left, floor - 4, span, 9)
  d('#88b6d9', left, floor - 4, span, 2)
  for (let x = left + 26; x < right - 8; x += 44) arrow(b, x, floor + 1, -1, '#a9d5f5')
  for (const x of [left, right]) {
    disk(ink, x, floor, 8)
    disk(blue, x, floor, 6)
    disk('#87caec', x, floor, 4)
    disk(ink, x, floor, 2)
    const s = x === left ? -1 : 1
    for (const side of [-1, 1]) line(glint, x + 4 * side, floor - 10 - 4 * s, x, floor - 10)
  }
  return [
    [east.x, east.y - 42],
    [right, east.y - 18],
    [right, floor],
    [left, floor],
    [left, west.y - 18],
    [west.x, west.y - 42],
  ]
}

function slab({ d }, path, p) {
  let distance = 0
  const segments = []
  for (let i = 1; i < path.length; i++) {
    const [x, y] = path[i - 1],
      [u, v] = path[i]
    const len = Math.hypot(u - x, v - y)
    segments.push({ x, y, u, v, start: distance, len })
    distance += len
  }
  for (const { x, y, u, v, start, len } of segments) {
    const a = (distance * p - start) / len
    if (a < 0 || a > 1) continue
    const cx = x + (u - x) * a,
      cy = y + (v - y) * a
    d(ink, cx - 7, cy - 5, 15, 11)
    d('#539fe2', cx - 6, cy - 4, 13, 9)
    d(glint, cx - 5, cy - 4, 11, 3)
    d('#fff', cx - 4, cy - 2, 2, 5)
    break
  }
}

export function conduits(b, f, sockets, complete, motion, age) {
  const water = f.id === 'shore'
  for (let i = 0; i < 2; i++) channel(b, sockets[i], sockets[i + 1], f, water, complete)
  if (water) return
  const back = returnDuct(b, sockets[0], sockets[2])
  if (!motion || age >= 0.52) return
  const i = motion.index
  const first = sockets[i],
    next = sockets[(i + 1) % 3]
  if (first.previous === first.value) return
  const path =
    i === 2
      ? back
      : [
          [first.x, first.y - 42],
          [next.x, next.y - 42],
        ]
  if (motion.tool === 'bobbin') path.reverse()
  slab(b, path, age / 0.52)
}
