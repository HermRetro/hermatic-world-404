import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'
import {
  size,
  solid,
  air,
  veil,
  hidden,
  nothing,
  ledge,
  climb,
  thorn,
  water,
  colOf,
  rowOf,
  leftOf,
  topOf,
} from '../tiles.js'
import { fringeOf, frayed, sound } from './fringe.js'
import { jointOf } from './joint.js'
import { grounds, lookOf } from './leaves.js'
import { sealed } from './sealed.js'
import { speck } from './raster.js'
import { placing, stuffs } from './stuffs.js'

// One painted square of ground, sixteen squares each way. The margin lets
// light, roots and shadows cross from cell to cell without a seam.
export const cell = 256
const margin = 48
const full = cell + 2 * margin
const count = full * full

const coarse = full / 2

// What a cell is made of while it is being painted. A second one may be begun before the first is done, so
// each has sheets of its own; those of a finished one are taken up again.
const spare = []
const sheets = () =>
  spare.pop() ?? {
    mask: new Uint8Array(count),
    up: new Uint8Array(count),
    down: new Uint8Array(count),
    side: new Uint8Array(count),
    gap: new Uint8Array(coarse * coarse),
  }
// So many rows of pixels are done in one sitting.
const strip = 8

// 0 is open with a wall behind, `sky` is open to the air, otherwise the material.
// Rock that no room mentions is not this land's to paint: whatever was drawn
// there before stays.
const sky = 255
const foreign = 254
const ground = (m) => m > 0 && m < sky

// The same place in the first of all periods, for what is decorated by chance.
const same = (land, x) => {
  const { repeats } = land.look
  return repeats ? land.left + ((((x - land.left) % repeats) + repeats) % repeats) : x
}
const alike = (land, c) => {
  const { repeats } = land.look
  return repeats ? c % (repeats / size) : c
}

/**
 * What a cell asks about its squares, by column and row of the land. Past its own edge a land carries on as it was,
 * so doorways stay open; where a neighbour lies there, it is the neighbour's square that counts.
 */
function yard(land, page, { numberOf }, joint) {
  const { cols, rows, owner, bits, stuff } = page
  const own = (c, r) => {
    const i = Math.max(0, Math.min(rows - 1, r)) * cols + Math.max(0, Math.min(cols - 1, c))
    return { page, i, matter: numberOf(owner[i], stuff[i] || 1), bits: bits[i] }
  }
  if (!joint) return own
  return (c, r) => {
    if (c >= 0 && r >= 0 && c < cols && r < rows) return own(c, r)
    const next = joint.square(land.col0 + c, land.row0 + r)
    return next ? { ...next, bits: next.page.bits[next.i] } : own(c, r)
  }
}

function* carve({ mask }, land, square, list, x0, y0) {
  const left = x0 - margin
  const top = y0 - margin
  const c0 = colOf(left) - land.col0
  const r0 = rowOf(top) - land.row0
  const span = Math.ceil(full / size) + 1
  const isSolid = (one) => (one.bits & solid) > 0
  const floorOf = ({ page, i }) => page.floors.get(i)
  const roofOf = ({ page, i }) => page.roofs.get(i)
  mask.fill(1)
  for (let r = r0; r < r0 + span; r++) {
    yield
    const y = topOf(land.row0 + r) - top
    for (let c = c0; c < c0 + span; c++) {
      const it = square(c, r)
      const { page, i, bits } = it
      const like = alike(land, c)
      const x = leftOf(land.col0 + c) - left
      if (page.owner[i] < 0 || page.stuff[i] === nothing) {
        for (let v = Math.max(0, y); v < Math.min(full, y + size); v++)
          mask.fill(foreign, v * full + Math.max(0, x), v * full + Math.min(full, x + size))
        continue
      }
      const [above, below, west1, east1] = [
        square(c, r - 1),
        square(c, r + 1),
        square(c - 1, r),
        square(c + 1, r),
      ]
      const lean = page.lean[i]
      const own = isSolid(it)
      const matter = own ? it.matter : 0
      const soft = own && (list[matter] ?? list[1]).soft
      const floor = own ? floorOf(it) : undefined
      const roof = own ? roofOf(it) : undefined
      const slope = !own && lean ? floorOf(it) : undefined
      const mound = own ? undefined : floorOf(below)
      const lip = own ? undefined : roofOf(above)
      const open = !own && bits & air ? sky : 0
      // Where a square of rock is worn away, what lies beside it shows.
      const past = (one) => (!isSolid(one) && one.bits & air ? sky : 0)
      const [over, under] = own ? [past(above), past(below)] : [0, 0]
      const [before, behind] = own ? [past(west1), past(east1)] : [0, 0]
      const west = soft && !isSolid(west1)
      const east = soft && !isSolid(east1)
      // Beside a step the slope has already filled part of the neighbour.
      const westTo = west ? (floorOf(square(c - 1, r + 1))?.[size - 1] ?? Infinity) : 0
      const eastTo = east ? (floorOf(square(c + 1, r + 1))?.[0] ?? Infinity) : 0
      const westFrom = west ? (roofOf(square(c - 1, r - 1))?.[size - 1] ?? -Infinity) : 0
      const eastFrom = east ? (roofOf(square(c + 1, r - 1))?.[0] ?? -Infinity) : 0
      const cap = soft && !isSolid(above)
      const foot = soft && !isSolid(below)
      const base = topOf(land.row0 + r)
      for (let u = 0; u < size; u++) {
        const px = x + u
        if (px < 0 || px >= full) continue
        const a = floor ? floor[u] - base : 0
        const b = roof ? roof[u] - base : size
        const m = mound ? mound[u] - base : size
        const l = lip ? lip[u] - base : 0
        for (let v = 0; v < size; v++) {
          const py = y + v
          if (py < 0 || py >= full) continue
          let value = open
          if (own) {
            value = v < a ? over : v >= b ? under : matter
            // Weathered cliffs: the painted face wanders a few pixels in.
            if (value === matter && (west || east)) {
              const wy = base + v
              const worn =
                1.6 +
                1.5 * Math.sin(wy * 0.21 + like * 2) +
                1.1 * Math.sin(wy * 0.63 + like) +
                speck(like, wy, 1)
              const round = Math.max(cap ? 4 - (v - a) : 0, foot ? 6 - (b - 1 - v) : 0)
              const bite = cap && v - a < 5 ? Math.max(0, round - 1) : Math.max(worn, round)
              if (west && u < bite && wy < westTo && wy >= westFrom) value = before
              else if (east && size - 1 - u < bite && wy < eastTo && wy >= eastFrom) value = behind
            }
          } else if (slope ? v >= slope[u] - base : lean && v >= (lean > 0 ? size - u : u + 1)) {
            value = it.matter
          } else if (v >= m) value = below.matter
          else if (v < l) value = above.matter
          mask[py * full + px] = value
        }
      }
    }
  }
}

function* measure({ mask, up, down, side }) {
  for (let x = 0; x < full; x++) {
    if (x % (4 * strip) === 0) yield
    let n = 60
    for (let i = x; i < count; i += full) up[i] = ground(mask[i]) ? (n < 60 ? n++ : 60) : (n = 0)
    n = 60
    for (let i = count - full + x; i >= 0; i -= full)
      down[i] = ground(mask[i]) ? (n < 60 ? n++ : 60) : (n = 0)
  }
  for (let y = 0; y < count; y += full) {
    if (y % (4 * strip * full) === 0) yield
    let n = 60
    for (let i = y; i < y + full; i++) side[i] = ground(mask[i]) ? (n < 60 ? n++ : 60) : (n = 0)
    n = 60
    for (let i = y + full - 1; i >= y; i--) {
      if (!ground(mask[i])) n = 0
      else {
        if (n < side[i]) side[i] = n
        if (n < 60) n++
      }
    }
  }
}

// Beside a step the light and the shadow of an edge do not end in a straight line: they go on into the rock
// next to it, a pixel weaker with every pixel. Only natural ground does that, what is built keeps its corners.
// The worn face of a wall has little edges of its own, those stay where they are.
const face = 8
function* round({ mask, up, down, side }, list) {
  const soft = new Uint8Array(256)
  for (let m = 1; m < foreign; m++) soft[m] = (list[m] ?? list[1]).soft ? 1 : 0
  const from = (i) => soft[mask[i]] && side[i] >= face
  for (const far of [up, down])
    for (let y = 0; y < count; y += full) {
      if (y % (4 * strip * full) === 0) yield
      for (let i = y + 1; i < y + full; i++)
        if (soft[mask[i]] && far[i] > far[i - 1] && from(i - 1)) far[i] = far[i - 1] + 1
      for (let i = y + full - 2; i >= y; i--)
        if (soft[mask[i]] && far[i] > far[i + 1] && from(i + 1)) far[i] = far[i + 1] + 1
    }
}

// How far an open spot is from the nearest rock, two pixels at a time.
function* clearance({ mask, gap }) {
  yield
  for (let y = 0; y < coarse; y++)
    for (let x = 0; x < coarse; x++) {
      gap[y * coarse + x] = ground(mask[y * 2 * full + x * 2]) ? 0 : 120
    }
  for (let y = 1; y < coarse; y++) {
    if (y % (4 * strip) === 0) yield
    for (let x = 1; x < coarse - 1; x++) {
      const i = y * coarse + x
      const n = Math.min(
        gap[i],
        gap[i - 1] + 2,
        gap[i - coarse] + 2,
        gap[i - coarse - 1] + 3,
        gap[i - coarse + 1] + 3,
      )
      gap[i] = n
    }
  }
  for (let y = coarse - 2; y >= 0; y--) {
    if (y % (4 * strip) === 0) yield
    for (let x = coarse - 2; x > 0; x--) {
      const i = y * coarse + x
      const n = Math.min(
        gap[i],
        gap[i + 1] + 2,
        gap[i + coarse] + 2,
        gap[i + coarse + 1] + 3,
        gap[i + coarse - 1] + 3,
      )
      gap[i] = n
    }
  }
}

// Every room may have its own wall behind it. Where two of them meet, the line
// between them wanders.
function wallOf(land, x0, y0) {
  const { back, backs = {} } = land.look
  const { owner, cols, rows } = land.sheet
  const at = (x, y) => {
    const c = Math.max(0, Math.min(cols - 1, colOf(x) - land.col0))
    const r = Math.max(0, Math.min(rows - 1, rowOf(y) - land.row0))
    return backs[land.def.rooms[owner[r * cols + c]]?.back] ?? back
  }
  const around = new Set()
  for (let y = y0 - size; y <= y0 + cell + size; y += size)
    for (let x = x0 - size; x <= x0 + cell + size; x += size) around.add(at(x, y))
  if (around.size === 1) {
    const [only] = around
    return () => only
  }
  return (real, x, y) => {
    const dust = speck(x, y, 5) * 5
    return at(
      real + 6 * Math.sin(y * 0.071) + 4 * Math.sin(y * 0.19 + 1) + dust,
      y + 6 * Math.sin(x * 0.067) + 4 * Math.sin(x * 0.23 + 2) + dust,
    )
  }
}

// Where two materials that mingle meet, the line between them wanders, with crumbs of each in the other.
function beside(mask, i, x, y) {
  const dust = speck(x, y, 7) * 8 - 4
  const across = Math.round(6 * Math.sin(y * 0.083) + 3 * Math.sin(y * 0.23 + 1) + dust)
  const along = Math.round(6 * Math.sin(x * 0.077) + 3 * Math.sin(x * 0.21 + 2) + dust)
  return mask[i + along * full + across]
}

function* colour({ mask, up, down, side, gap }, land, list, joint, x0, y0, image) {
  const wall = wallOf(land, x0, y0)
  const out = new Uint32Array(image.data.buffer)
  const place = placing(land)
  for (const part of grounds(land)) {
    const first = Math.max(0, part.left - x0)
    const last = Math.min(cell, part.right - x0)
    for (let y = Math.max(0, part.top - y0); y < Math.min(cell, part.bottom - y0); y++) {
      if (y % strip === 0) yield
      const wy = y0 + y
      let i = (y + margin) * full + margin + first
      const g = ((y + margin) >> 1) * coarse
      for (let x = first; x < last; x++, i++) {
        const m = mask[i]
        if (m === foreign || (part.frays && frayed(part, x0 + x, wy))) continue
        const next = joint ? joint.looks(x0 + x, wy) : null
        if (next) {
          const along = next.border.upright ? wy : x0 + x
          const near = along + 6 * Math.sin(along * 0.083) + 5 * speck(x0 + x, wy, 7)
          const u = next.place(x0 + x, wy)
          if (m === sky && !next.inside(x0 + x, wy)) continue
          out[y * cell + x] = ground(m)
            ? next.rock(near).tone(u, wy, up[i], down[i], side[i])
            : next.wall(near).tone(u, wy, gap[g + ((x + margin) >> 1)])
          continue
        }
        if (m === sky) continue
        const wx = place(x0 + x, wy)
        if (!m) {
          out[y * cell + x] = wall(x0 + x, wx, wy).tone(wx, wy, gap[g + ((x + margin) >> 1)])
          continue
        }
        let matter = list[m] ?? list[1]
        if (matter.mingles) {
          const other = list[beside(mask, i, wx, wy)]
          if (other?.mingles) matter = other
        }
        out[y * cell + x] = matter.tone(wx, wy, up[i], down[i], side[i])
      }
    }
  }
}

/**
 * What there is to decorate near a square: its place, how much room it has and
 * a private source of chance, so a mushroom never moves.
 */
function* spots(b, land, page, matters, x0, y0, draw, scene) {
  const { cols, rows, bits, stuff, owner } = page
  const { across = 5, along = 6 } = draw
  const [c0, r0] = [colOf(x0) - land.col0 - across, rowOf(y0) - land.row0 - along]
  const [c1, r1] = [colOf(x0 + cell) - land.col0 + across, rowOf(y0 + cell) - land.row0 + along]
  const fringe = fringeOf(land)
  const full = (c, r) => c < 0 || r < 0 || c >= cols || r >= rows || (bits[r * cols + c] & solid) > 0
  const within = (c, r) => {
    if (c >= 0 && r >= 0 && c < cols && r < rows) return true
    const [x, y] = [leftOf(land.col0 + c), topOf(land.row0 + r)]
    return fringe.some(
      (part) =>
        x >= part.left &&
        x < part.right &&
        y >= part.top &&
        y < part.bottom &&
        sound(part, x + 8, y + 8),
    )
  }
  for (let r = r0; r <= r1; r++) {
    yield
    for (let c = c0; c <= c1; c++) {
      if (!within(c, r)) continue
      // Out there it goes on the way the land ended.
      const i = Math.max(0, Math.min(rows - 1, r)) * cols + Math.max(0, Math.min(cols - 1, c))
      if (owner[i] < 0 || stuff[i] === nothing) continue
      const flags = bits[i]
      const col = land.col0 + c
      const row = land.row0 + r
      let n = 0
      const spot = {
        x: leftOf(col) + size / 2,
        y: topOf(row),
        col,
        row,
        flags,
        stuff: stuff[i],
        // What this square, or one beside it, is painted with.
        matter: (dc = 0, dr = 0) => {
          const n =
            Math.max(0, Math.min(rows - 1, r + dr)) * cols + Math.max(0, Math.min(cols - 1, c + dc))
          return matters.of(owner[n], stuff[n] || 1)
        },
        chance: () => speck(land.col0 + alike(land, c), row, 31 + n++),
        open: (dc, dr) => !full(c + dc, r + dr),
        is: (dc, dr, bit) => {
          const a = c + dc
          const b = r + dr
          return a >= 0 && b >= 0 && a < cols && b < rows && (bits[b * cols + a] & bit) > 0
        },
        // The painted height of the ground here, for each pixel of the square.
        floor: (u) => page.floors.get(i)?.[Math.max(0, Math.min(15, Math.round(u)))] ?? topOf(row),
        roof: (u) => page.roofs.get(i)?.[Math.max(0, Math.min(15, Math.round(u)))] ?? topOf(row + 1),
      }
      draw(b, spot, kinds, scene)
    }
  }
}

const kinds = { solid, air, ledge, climb, thorn, water, veil, hidden }

/**
 * Paints a cell of a page in many short sittings, so no frame waits for all of it. It does not matter whether
 * the page shows anywhere, so pictures of a place can be made from it at any time.
 */
export function* sitting(around, x0, y0, { page: name = 'now', old = false, cover = false } = {}) {
  const land = Object.create(around, { look: { value: lookOf(around, name) } })
  const drawn = land.pages.get(name)
  const page = cover ? sealed(land, drawn) : drawn
  const image = canvas(cell, cell)
  const ctx = image.getContext('2d')
  const own = sheets()
  const matters = stuffs(land)
  const joint = jointOf(around, x0 - margin, y0 - margin, x0 + cell + margin, y0 + cell + margin)
  const list = joint ? joint.list(matters.list) : matters.list
  yield* carve(own, land, yard(land, page, matters, joint), list, x0, y0)
  yield* measure(own)
  yield* round(own, list)
  yield* clearance(own)
  const data = ctx.createImageData(cell, cell)
  yield* colour(own, land, list, joint, x0, y0, data)
  spare.push(own)
  yield
  ctx.putImageData(data, 0, 0)
  ctx.translate(-x0, -y0)
  ctx.beginPath()
  for (const { left, top, right, bottom } of grounds(land))
    ctx.rect(left, top, right - left, bottom - top)
  ctx.clip()
  const b = brush(ctx, 9000 + Math.abs(same(land, x0) * 7 + y0 * 13))
  for (const pass of land.look.passes)
    yield* spots(b, land, page, matters, x0, y0, pass, { old, cover, land, page: name })
  return image
}
