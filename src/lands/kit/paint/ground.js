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
import { beyondOf, frayed, grounds, sound } from './beyond.js'
import { lookOf } from './leaves.js'
import { speck } from './raster.js'

// One painted square of ground, sixteen squares each way. The margin lets
// light, roots and shadows cross from cell to cell without a seam.
export const cell = 256
const margin = 48
const full = cell + 2 * margin
const count = full * full

const mask = new Uint8Array(count)
const up = new Uint8Array(count)
const down = new Uint8Array(count)
const side = new Uint8Array(count)
const coarse = full / 2
const gap = new Uint8Array(coarse * coarse)

// 0 is open with a wall behind, `sky` is open to the air, otherwise the material.
// Rock that no room mentions is not this land's to paint: whatever was drawn
// there before stays.
const sky = 255
const foreign = 254
const ground = (m) => m > 0 && m < sky

/**
 * Rock, dust and mushrooms take their looks from where they are. `look.repeats: 1280` makes them the same
 * again every so many pixels, for a land where one place is meant to look like another. Whole cells of 256.
 */
const same = (land, x) => {
  const { repeats } = land.look
  return repeats ? land.left + ((((x - land.left) % repeats) + repeats) % repeats) : x
}
const alike = (land, c) => {
  const { repeats } = land.look
  return repeats ? c % (repeats / size) : c
}

/** What a covered square pretends to be: the nearest rock beside, above or below it. */
export function guise({ cols, rows, bits, stuff }, i) {
  const c = i % cols
  for (let n = 1; n < cols; n++)
    for (const [j, inside] of [
      [i - n, n <= c],
      [i + n, n < cols - c],
      [i - n * cols, i >= n * cols],
      [i + n * cols, i + n * cols < cols * rows],
    ])
      if (inside && bits[j] & solid) return stuff[j]
  return 1
}

const matterOf = (page, i) => page.stuff[i] || (page.bits[i] & solid ? 1 : guise(page, i))

function carve(land, page, x0, y0, cover) {
  const { cols, rows, owner, bits, stuff, lean } = page
  const { materials } = land.look
  const left = x0 - margin
  const top = y0 - margin
  const c0 = colOf(left) - land.col0
  const r0 = rowOf(top) - land.row0
  const span = Math.ceil(full / size) + 1
  // Past its own edge a land carries on as it was, so doorways stay open.
  const at = (c, r) => Math.max(0, Math.min(rows - 1, r)) * cols + Math.max(0, Math.min(cols - 1, c))
  const covered = (i) => cover && (bits[i] & (veil | hidden)) > 0
  const isSolid = (i) => (bits[i] & solid) > 0 || covered(i)
  mask.fill(1)
  for (let r = r0; r < r0 + span; r++) {
    const y = topOf(land.row0 + r) - top
    for (let c = c0; c < c0 + span; c++) {
      const i = at(c, r)
      const like = alike(land, c)
      const x = leftOf(land.col0 + c) - left
      if (owner[i] < 0 || stuff[i] === nothing) {
        for (let v = Math.max(0, y); v < Math.min(full, y + size); v++)
          mask.fill(foreign, v * full + Math.max(0, x), v * full + Math.min(full, x + size))
        continue
      }
      const own = isSolid(i)
      const matter = own ? matterOf(page, i) : 0
      const soft = own && (materials[matter] ?? materials[1]).soft
      // Towards a covered place the rock goes on, so there it has neither floor nor roof.
      const floor = own && !covered(at(c, r - 1)) ? page.floors.get(i) : undefined
      const roof = own && !covered(at(c, r + 1)) ? page.roofs.get(i) : undefined
      const slope = !own && lean[i] ? page.floors.get(i) : undefined
      const mound = own ? undefined : page.floors.get(at(c, r + 1))
      const lip = own ? undefined : page.roofs.get(at(c, r - 1))
      const open = !own && bits[i] & air ? sky : 0
      // Where a square of rock is worn away, what lies beside it shows.
      const past = (n) => (!isSolid(n) && bits[n] & air ? sky : 0)
      const [over, under] = own ? [past(at(c, r - 1)), past(at(c, r + 1))] : [0, 0]
      const [before, behind] = own ? [past(at(c - 1, r)), past(at(c + 1, r))] : [0, 0]
      const west = soft && !isSolid(at(c - 1, r))
      const east = soft && !isSolid(at(c + 1, r))
      // Beside a step the slope has already filled part of the neighbour.
      const westTo = west ? (page.floors.get(at(c - 1, r + 1))?.[size - 1] ?? Infinity) : 0
      const eastTo = east ? (page.floors.get(at(c + 1, r + 1))?.[0] ?? Infinity) : 0
      const westFrom = west ? (page.roofs.get(at(c - 1, r - 1))?.[size - 1] ?? -Infinity) : 0
      const eastFrom = east ? (page.roofs.get(at(c + 1, r - 1))?.[0] ?? -Infinity) : 0
      const cap = soft && !isSolid(at(c, r - 1))
      const foot = soft && !isSolid(at(c, r + 1))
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
          } else if (slope ? v >= slope[u] - base : lean[i] && v >= (lean[i] > 0 ? size - u : u + 1)) {
            value = stuff[i]
          } else if (v >= m) value = stuff[at(c, r + 1)] || 1
          else if (v < l) value = stuff[at(c, r - 1)] || 1
          mask[py * full + px] = value
        }
      }
    }
  }
}

function measure() {
  for (let x = 0; x < full; x++) {
    let n = 60
    for (let i = x; i < count; i += full) up[i] = ground(mask[i]) ? (n < 60 ? n++ : 60) : (n = 0)
    n = 60
    for (let i = count - full + x; i >= 0; i -= full)
      down[i] = ground(mask[i]) ? (n < 60 ? n++ : 60) : (n = 0)
  }
  for (let y = 0; y < count; y += full) {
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
function round({ look: { materials } }) {
  const soft = new Uint8Array(256)
  for (let m = 1; m < foreign; m++) soft[m] = (materials[m] ?? materials[1]).soft ? 1 : 0
  const from = (i) => soft[mask[i]] && side[i] >= face
  for (const far of [up, down])
    for (let y = 0; y < count; y += full) {
      for (let i = y + 1; i < y + full; i++)
        if (soft[mask[i]] && far[i] > far[i - 1] && from(i - 1)) far[i] = far[i - 1] + 1
      for (let i = y + full - 2; i >= y; i--)
        if (soft[mask[i]] && far[i] > far[i + 1] && from(i + 1)) far[i] = far[i + 1] + 1
    }
}

// How far an open spot is from the nearest rock, two pixels at a time.
function clearance() {
  for (let y = 0; y < coarse; y++)
    for (let x = 0; x < coarse; x++) {
      gap[y * coarse + x] = ground(mask[y * 2 * full + x * 2]) ? 0 : 120
    }
  for (let y = 1; y < coarse; y++)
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
  for (let y = coarse - 2; y >= 0; y--)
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
  return (x, y) => {
    const dust = speck(x, y, 5) * 5
    return at(
      x + 6 * Math.sin(y * 0.071) + 4 * Math.sin(y * 0.19 + 1) + dust,
      y + 6 * Math.sin(x * 0.067) + 4 * Math.sin(x * 0.23 + 2) + dust,
    )
  }
}

function colour(land, x0, y0, image) {
  const { materials } = land.look
  const wall = wallOf(land, x0, y0)
  const out = new Uint32Array(image.data.buffer)
  const fallback = materials[1]
  for (const part of grounds(land)) {
    const first = Math.max(0, part.left - x0)
    const last = Math.min(cell, part.right - x0)
    for (let y = Math.max(0, part.top - y0); y < Math.min(cell, part.bottom - y0); y++) {
      const wy = y0 + y
      let i = (y + margin) * full + margin + first
      const g = ((y + margin) >> 1) * coarse
      for (let x = first; x < last; x++, i++) {
        const m = mask[i]
        if (m >= foreign || (part.frays && frayed(part, x0 + x, wy))) continue
        const wx = same(land, x0 + x)
        out[y * cell + x] = m
          ? (materials[m] ?? fallback).tone(wx, wy, up[i], down[i], side[i])
          : wall(wx, wy).tone(wx, wy, gap[g + ((x + margin) >> 1)])
      }
    }
  }
}

/**
 * What there is to decorate near a square: its place, how much room it has and
 * a private source of chance, so a mushroom never moves.
 */
function spots(b, land, page, x0, y0, draw, scene) {
  const { cols, rows, bits, stuff, owner } = page
  const { across = 5, along = 6 } = draw
  const [first, top] = [colOf(x0) - land.col0 - across, rowOf(y0) - land.row0 - along]
  const [last, foot] = [colOf(x0 + cell) - land.col0 + across, rowOf(y0 + cell) - land.row0 + along]
  const beyond = beyondOf(land)
  // Under its cover a hidden place is rock like all the rest, and nothing grows in it.
  const flagsOf = (i) => (scene.cover && bits[i] & (veil | hidden) ? solid : bits[i])
  const full = (c, r) => c < 0 || r < 0 || c >= cols || r >= rows || (flagsOf(r * cols + c) & solid) > 0
  const within = (c, r) => {
    if (c >= 0 && r >= 0 && c < cols && r < rows) return true
    const [x, y] = [leftOf(land.col0 + c), topOf(land.row0 + r)]
    return beyond.some(
      (part) =>
        x >= part.left &&
        x < part.right &&
        y >= part.top &&
        y < part.bottom &&
        sound(part, x + 8, y + 8),
    )
  }
  for (let r = top; r <= foot; r++) {
    for (let c = first; c <= last; c++) {
      if (!within(c, r)) continue
      // Out there it goes on the way the land ended.
      const i = Math.max(0, Math.min(rows - 1, r)) * cols + Math.max(0, Math.min(cols - 1, c))
      if (owner[i] < 0 || stuff[i] === nothing) continue
      const flags = flagsOf(i)
      const col = land.col0 + c
      const row = land.row0 + r
      let n = 0
      const spot = {
        x: leftOf(col) + size / 2,
        y: topOf(row),
        col,
        row,
        flags,
        stuff: flags & solid ? matterOf(page, i) : stuff[i],
        chance: () => speck(land.col0 + alike(land, c), row, 31 + n++),
        open: (dc, dr) => !full(c + dc, r + dr),
        is: (dc, dr, bit) => {
          const a = c + dc
          const b = r + dr
          return a >= 0 && b >= 0 && a < cols && b < rows && (flagsOf(b * cols + a) & bit) > 0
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
 * Paints a cell of a page in a few short sittings, so no frame waits for all of it. It does not matter whether
 * the page shows anywhere, so pictures of a place can be made from it at any time.
 */
export function* sitting(around, x0, y0, { page: name = 'now', old = false, cover = false } = {}) {
  const land = Object.create(around, { look: { value: lookOf(around, name) } })
  const page = land.pages.get(name)
  const image = canvas(cell, cell)
  const ctx = image.getContext('2d')
  // Shared memory: carve to colour has to happen in one go.
  carve(land, page, x0, y0, cover)
  measure()
  round(land)
  clearance()
  const data = ctx.createImageData(cell, cell)
  colour(land, x0, y0, data)
  yield
  ctx.putImageData(data, 0, 0)
  ctx.translate(-x0, -y0)
  ctx.beginPath()
  for (const { left, top, right, bottom } of grounds(land))
    ctx.rect(left, top, right - left, bottom - top)
  ctx.clip()
  const b = brush(ctx, 9000 + Math.abs(same(land, x0) * 7 + y0 * 13))
  for (const pass of land.look.passes) {
    spots(b, land, page, x0, y0, pass, { old, cover, land, page: name })
    yield
  }
  return image
}
