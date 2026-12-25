import { canvas, pixels } from '@hermretro/hermatic-engine/core/pixels'
import { ledges, floorAt, regions, camps } from '../trails/atlas.js'
import { floors, chamber } from '../trails/regions/lantern-hollow.js'
import { fires } from './fires.js'
import { lands, landNamed } from './places.js'
import { size, wide, tall, solid, ledge, water, climb, thorn, hidden } from './kit/tiles.js'

// The map she draws herself: one pixel for every square she has stood near.
// Rooms appear whole once she has been in them, and an opening nobody went
// through yet stays marked.
const night = '#080f28'
const rock = '#1b2247'
const tones = [
  { bit: thorn, tone: '#a45658' },
  { bit: climb, tone: '#d48a59' },
  { bit: ledge, tone: '#bf7161' },
  { bit: water, tone: '#2f7f97' },
]
const rooms = new WeakMap()

function drawRoom(land, i, j, tint) {
  const { sheet, veils } = land
  const image = canvas(wide, tall)
  const dot = pixels(image.getContext('2d'))
  const shut = new Set(veils.filter((v) => !v.found).flatMap((v) => [...v.cells]))
  const bitsAt = (c, r) => {
    if (c < 0 || r < 0 || c >= sheet.cols || r >= sheet.rows) return solid
    const n = r * sheet.cols + c
    return shut.has(n) ? solid : sheet.bits[n] & ~hidden
  }
  for (let v = 0; v < tall; v++) {
    for (let u = 0; u < wide; u++) {
      const c = i * wide + u
      const r = j * tall + v
      const bits = bitsAt(c, r)
      if (bits & solid) {
        // Only the skin of the rock: the inside is nobody's business.
        const near = !(bitsAt(c - 1, r) & bitsAt(c + 1, r) & bitsAt(c, r - 1) & bitsAt(c, r + 1) & solid)
        if (near) dot(bitsAt(c, r - 1) & solid ? rock : '#5b5a80', u, v)
        continue
      }
      dot(tones.find(({ bit }) => bits & bit)?.tone ?? tint, u, v)
    }
  }
  return image
}

function roomImage(land, i, j, tint) {
  let known = rooms.get(land)
  if (!known) rooms.set(land, (known = new Map()))
  const key = i + ',' + j + ':' + land.veils.filter((v) => v.found).length
  if (!known.has(key)) known.set(key, drawRoom(land, i, j, tint))
  return known.get(key)
}

// Openings at the edge of a room she knows into one she does not.
function* leads(land, i, j, seen) {
  const { bits, cols, rows } = land.sheet
  const open = (c, r) =>
    c >= 0 && r >= 0 && c < cols && r < rows && !(bits[r * cols + c] & (solid | hidden))
  const sides = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ]
  for (const [dx, dy] of sides) {
    if (seen.has(land.id + ':' + (i + dx) + ',' + (j + dy))) continue
    const length = dx ? tall : wide
    let run = 0
    for (let n = 0; n <= length; n++) {
      const c = i * wide + (dx ? (dx > 0 ? wide - 1 : 0) : n)
      const r = j * tall + (dy ? (dy > 0 ? tall - 1 : 0) : n)
      if (n < length && open(c, r)) {
        run++
        continue
      }
      if (run) yield { c: dx ? c + dx : c - Math.ceil(run / 2), r: dy ? r + dy : r - Math.ceil(run / 2) }
      run = 0
    }
  }
}

// The corners of everything she knows, so the map cannot be pushed off the table.
function known(g) {
  const places = [g.room ? { x: g.room.outside, y: g.room.altitude } : g.hero]
  for (const key of g.wild.seen) {
    const [id, at] = key.split(':')
    const land = landNamed(id)
    if (!land) continue
    const [i, j] = at.split(',').map(Number)
    const x = land.left + i * wide * size
    const y = land.top + j * tall * size
    places.push({ x, y }, { x: x + wide * size, y: y + tall * size })
  }
  for (const p of ledges)
    if (g.seen.has(p.id)) places.push({ x: p.left, y: floorAt(p.left, p.trail) }, { x: p.right, y: 0 })
  const reach = (axis) => [
    Math.min(...places.map((p) => p[axis])),
    Math.max(...places.map((p) => p[axis])),
  ]
  return { x: reach('x'), y: reach('y') }
}

/**
 * Draws the world around a place into a canvas.
 * @param {{ x: number, y: number, zoom: number }} look world pixels in the middle, map pixels per square
 */
export function worldMap(g, cv, look) {
  const w = g.wild
  const ctx = cv.getContext('2d')
  const dot = pixels(ctx)
  const scale = look.zoom / size
  const reach = known(g)
  for (const axis of ['x', 'y'])
    look[axis] = Math.max(reach[axis][0], Math.min(reach[axis][1], look[axis]))
  const X = (x) => Math.round(cv.width / 2 + (x - look.x) * scale)
  const Y = (y) => Math.round(cv.height / 2 + (y - look.y) * scale)
  ctx.imageSmoothingEnabled = false
  dot(night, 0, 0, cv.width, cv.height)
  for (let i = 0; i < 150; i++) dot('#1c2348', (i * 71 + 13) % cv.width, (i * 47) % cv.height, 2, 1)

  const unknown = []
  for (const { id, left, top, right, bottom, tint } of lands) {
    if (X(right) < 0 || X(left) > cv.width || Y(bottom) < 0 || Y(top) > cv.height) continue
    const land = w.lands.get(id)
    for (let j = 0; top + j * tall * size < bottom; j++) {
      for (let i = 0; left + i * wide * size < right; i++) {
        if (!w.seen.has(id + ':' + i + ',' + j)) continue
        const x = X(left + i * wide * size)
        const y = Y(top + j * tall * size)
        const across = X(left + (i + 1) * wide * size) - x
        const along = Y(top + (j + 1) * tall * size) - y
        if (!land) {
          // Its rooms are not here yet. The place is.
          ctx.globalAlpha = 0.4
          dot(tint, x, y, across - 1, along - 1)
          ctx.globalAlpha = 1
          continue
        }
        ctx.drawImage(roomImage(land, i, j, tint), x, y, across, along)
        unknown.push(
          ...[...leads(land, i, j, w.seen)].map(({ c, r }) => [
            land.left + c * size,
            land.top + r * size,
          ]),
        )
      }
    }
  }

  for (const p of ledges) {
    if (!g.seen.has(p.id)) continue
    for (let x = p.left; x < p.right; x += size / look.zoom)
      dot(regions[p.region].accent, X(x), Y(floorAt(x, p.trail)), 1, look.zoom)
  }
  for (const floor of floors) {
    if (!('surface' in floor)) continue
    for (let x = floor.left; x <= floor.right; x += size / look.zoom) {
      const y = floor.surface(x)
      const area = chamber({ x, y })
      if (area && g.discoveries.has(area.id)) dot('#83e2cb', X(x), Y(y), 1, look.zoom)
    }
  }

  for (const [x, y] of unknown) dot('#ffcc87', X(x) - 1, Y(y) - 1, 3, 3)
  const fire = (x, y, rest) => {
    dot('#fa9964', X(x) - 2, Y(y) - 5, 5, 5)
    dot(rest ? '#fff3bb' : '#ffcc87', X(x) - 1, Y(y) - 7, 2, 4)
  }
  for (const p of camps) if (g.fires.has(p.id)) fire(p.fire.x, p.fire.y, p === g.checkpoint)
  for (const { land, name, x, y } of fires)
    if (land !== 'road' && w.found.has(name)) fire(x, y, w.rest?.x === x && w.rest.land === land)

  const { x, y } = g.room ? { x: g.room.outside, y: g.room.altitude } : g.hero
  for (let j = 0; j < 7; j++) dot('#ffffff', X(x) - 6 + j, Y(y) - 13 + j, 13 - 2 * j, 1)
  dot('#ffffff', X(x) - 1, Y(y) - 4, 3, 3)
}
