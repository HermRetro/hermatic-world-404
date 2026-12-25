import { brush, cream, ink, peach } from '../art/brush.js'
import { tinySketch } from './sketchbook.js'

const scarlet = '#fc554c'
const shadow = '#561f3a'
const round = Math.round

function slip({ d }, x, y, entry, selected) {
  const u = x - 10
  const v = y - 2
  d(ink, u - 2, v - 2, 24, 19)
  d(selected ? '#ffac62' : '#966574', u - 1, v - 1, 22, 17)
  d(selected ? cream : '#f3d7b3', u, v, 20, 15)
  if (entry.sketch) {
    tinySketch(d, entry.sketch, u + 2, v + 3)
  } else {
    for (let j = 0; j < 3; j++) d('#80586a', u + 4, v + 5 + j * 3, j === 2 ? 8 : 12)
  }
  if (entry.paper) {
    d('#6c4861', u + 1, v - 2, 4, 7)
    d('#babed0', u + 2, v - 1, 2, 5)
  }
}

// Give nearby notes separate heads, even if she sat on exactly the same
// stone twice. A fine line always leads down to the real place.
function spread(dots, x, y, big) {
  const width = big ? 27 : 12
  const height = big ? 22 : 12
  for (let i = 0; i < 36; i++) {
    const u = x + round(Math.cos(i * 2.4) * width * Math.sqrt(i) * 0.75)
    const v = y + round(Math.sin(i * 2.4) * height * Math.sqrt(i) * 0.75)
    if (dots.every((p) => Math.abs(u - p.x) >= width || Math.abs(v - p.y) >= height)) return [u, v]
  }
  return [x, y]
}

// Clip the run before drawing. A thread may cross the entire world while
// the glass shows only one room at either end.
function cotton(b, a, z, width, height, loose = false) {
  const dx = z.x - a.x
  const dy = z.y - a.y
  const n = Math.max(1, Math.abs(dx), Math.abs(dy))
  const across = Math.abs(dx) >= Math.abs(dy)
  const start = across ? a.x : a.y
  const length = across ? dx : dy
  const limit = across ? width : height
  const from = Math.max(0, length >= 0 ? -start - 10 : start - limit - 10)
  const to = Math.min(n, length >= 0 ? limit - start + 10 : start + 10)
  const sag = Math.min(n * 0.06, 8)
  for (let i = from; i <= to; i++) {
    if (loose && i % 7 < 3) continue
    const t = i / n
    const x = a.x + dx * t
    const y = a.y + dy * t + 4 * sag * t * (1 - t)
    b.d(shadow, x, y, 2, 3)
    b.d(loose ? peach : scarlet, x, y, 2, 1)
  }
}

/** The old chart, the chart of the lands and her own notebook share the same pins. */
export function pins(g, cv, X, Y, { selected = '', from = '', big = false, port = null } = {}) {
  if (!g.notes?.entries.length) return []
  const { width, height } = cv
  const b = brush(cv.getContext('2d'))
  const dots = []
  const byId = new Map()
  for (const entry of g.notes.entries) {
    const foot = port ? port(entry.port) : { x: X(entry.x), y: Y(entry.y) }
    if (!foot) continue
    const [x, y] = spread(dots, round(foot.x) + (big ? 10 : 6), round(foot.y) - (big ? 26 : 12), big)
    const dot = { id: entry.id, x, y, foot, entry }
    dots.push(dot)
    byId.set(entry.id, dot)
  }
  for (const thread of g.notes.threads) {
    const [a, z] = thread.split('/').map((id) => byId.get(id))
    if (a && z) cotton(b, a, z, width, height)
  }
  if (byId.has(from) && byId.has(selected))
    cotton(b, byId.get(from), byId.get(selected), width, height, true)
  for (const { x, y, foot, entry, id } of dots) {
    if (x < -16 || x > width + 16 || y < -18 || y > height + 8) continue
    b.line('#db9f8f', x, y, foot.x, foot.y)
    b.d(cream, foot.x - 1, foot.y - 1, 3, 3)
    if (big) slip(b, x, y, entry, id === selected)
    b.disk(id === selected || id === from ? cream : ink, x, y, big ? 5 : 4)
    b.disk(shadow, x, y, big ? 4 : 3)
    b.disk(id === from ? peach : scarlet, x, y - 1, big ? 3 : 2)
    b.d(cream, x - 1, y - 2, 2)
  }
  return dots
}

export function closestPin(dots, x, y, radius) {
  let picked = null
  for (const dot of dots) {
    const gap = Math.hypot(dot.x - x, dot.y - y)
    if (gap > radius) continue
    picked = dot.id
    radius = gap
  }
  return picked
}
