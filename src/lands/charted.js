import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { landPack } from '../stream/rules.js'
import { landNamed, lands } from './places.js'
import { tint as packed } from './kit/paint/raster.js'
import { sheetOf, size, wide, tall, solid, ledge, water, climb, thorn, hidden } from './kit/tiles.js'
import { veilsOf } from './kit/world/veils.js'

// Every land as she would draw it: one pixel for a square, a room at a time, and only rooms she has stood
// in. A land that has not been raised is drawn from its rooms alone, once they have arrived.
const rock = packed('#1b2247')
const edge = packed('#5b5a80')
const tones = [
  [thorn, packed('#a45658')],
  [climb, packed('#d48a59')],
  [ledge, packed('#bf7161')],
  [water, packed('#2f7f97')],
]
const sheets = new WeakMap()
let charts = new WeakMap()

/** Opens a clean sheet. Squares may have moved since she last looked. */
export function afresh() {
  charts = new WeakMap()
}

/** The squares of a land and its hidden corners, or null while nothing of it is here or built. */
function landOf(w, id) {
  const raised = w.lands.get(id)
  if (raised) return raised
  const def = landPack(id)?.default
  if (!def?.rooms.length) return null
  let land = sheets.get(def)
  if (!land) {
    land = { id, def, sheet: sheetOf(def.rooms, id) }
    land.veils = veilsOf(land, w)
    sheets.set(def, land)
  }
  return land
}

const roomKey = (id, i, j) => id + ':' + i + ',' + j

/** The rooms she has stood in, by their lands: `{ id: [[i, j], …] }`. */
function roomsSeen(seen) {
  const rooms = new Map()
  for (const key of seen) {
    const [id, at] = key.split(':')
    if (!at || !landNamed(id)) continue
    const [i, j] = at.split(',').map(Number)
    if (!rooms.has(id)) rooms.set(id, [])
    rooms.get(id).push([i, j])
  }
  return rooms
}

/** The lands she has been in, for whoever fetches them. */
export const visited = (seen) => [...roomsSeen(seen).keys()]

/** Which room of which land lies at a place. */
function roomAt(x, y) {
  const land = lands.find((one) => x >= one.left && x < one.right && y >= one.top && y < one.bottom)
  if (!land) return null
  const i = Math.floor((x - land.left) / (wide * size))
  const j = Math.floor((y - land.top) / (tall * size))
  return { land, i, j, key: roomKey(land.id, i, j) }
}

/** The names of a place, the land first, as far as she has been there. */
export function namesAt(w, x, y) {
  const at = roomAt(x, y)
  if (!at || !w.seen.has(at.key)) return []
  const land = landOf(w, at.land.id)
  if (!land) return [at.land.name]
  const { cols, owner } = land.sheet
  const order = owner?.[at.j * tall * cols + at.i * wide]
  return [at.land.name, land.def.rooms[order]?.name].filter(Boolean)
}

function drawRoom(ctx, { sheet }, shut, i, j, tone) {
  const { bits, cols, rows } = sheet
  const image = ctx.createImageData(wide, tall)
  const dots = new Uint32Array(image.data.buffer)
  const at = (c, r) => {
    if (c < 0 || r < 0 || c >= cols || r >= rows) return solid
    const n = r * cols + c
    return shut.has(n) ? solid : bits[n] & ~hidden
  }
  for (let v = 0, n = 0; v < tall; v++)
    for (let u = 0; u < wide; u++, n++) {
      const c = i * wide + u
      const r = j * tall + v
      const here = at(c, r)
      if (here & solid) {
        // Only the skin of the rock: the inside is nobody's business.
        const above = at(c, r - 1)
        if (!(at(c - 1, r) & at(c + 1, r) & above & at(c, r + 1) & solid))
          dots[n] = above & solid ? rock : edge
      } else dots[n] = tones.find(([bit]) => here & bit)?.[1] ?? tone
    }
  ctx.putImageData(image, i * wide, j * tall)
}

const sides = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
]

// Openings at the edge of a room she knows into one she does not, in world pixels.
function* leads({ sheet, sight }, i, j, seen) {
  const { bits, cols, rows } = sheet
  const within = (c, r) => c >= 0 && r >= 0 && c < cols && r < rows
  const open = (c, r) => !(bits[r * cols + c] & (solid | hidden))
  for (const [dx, dy] of sides) {
    const length = dx ? tall : wide
    let run = 0
    for (let n = 0; n <= length; n++) {
      const c = i * wide + (dx ? (dx > 0 ? wide - 1 : 0) : n)
      const r = j * tall + (dy ? (dy > 0 ? tall - 1 : 0) : n)
      if (n < length && open(c, r) && (!within(c + dx, r + dy) || open(c + dx, r + dy))) {
        run++
        continue
      }
      if (run) {
        const x = sight.left + (dx ? c + dx : c - Math.ceil(run / 2)) * size
        const y = sight.top + (dy ? r + dy : r - Math.ceil(run / 2)) * size
        const beyond = roomAt(x + size / 2, y + size / 2)
        // Out on the old road there are no rooms to miss.
        if (beyond && !seen.has(beyond.key)) yield [x, y]
      }
      run = 0
    }
  }
}

/** The clean sheet of a land, or null while its rooms are not here. */
function chartOf(w, sight) {
  const land = landOf(w, sight.id)
  if (!land) return null
  if (!charts.has(land)) {
    const picture = canvas(land.sheet.cols, land.sheet.rows)
    const shut = new Set(
      land.veils.filter((one) => !w.found.has(one.id)).flatMap((one) => [...one.cells]),
    )
    charts.set(land, { sheet: land.sheet, sight, picture, shut, leads: new Map() })
  }
  return charts.get(land)
}

/**
 * A room of a land: the picture it is drawn into, at column and row of its squares, and the openings she
 * has not gone through. Null while it is not here.
 */
export function roomOf(w, sight, i, j) {
  const chart = chartOf(w, sight)
  if (!chart) return null
  const key = i + ',' + j
  if (!chart.leads.has(key)) {
    drawRoom(chart.picture.getContext('2d'), chart, chart.shut, i, j, packed(sight.tint))
    chart.leads.set(key, [...leads(chart, i, j, w.seen)])
  }
  return { picture: chart.picture, leads: chart.leads.get(key) }
}

let last = { seen: null, size: -1, lands: [] }

/** Every land she has been in: where it lies and which rooms of it she knows. */
export function charted({ seen }) {
  if (last.seen !== seen || last.size !== seen.size) {
    const lands = [...roomsSeen(seen)].map(([id, rooms]) => ({ ...landNamed(id), rooms }))
    last = { seen, size: seen.size, lands }
  }
  return last.lands
}
