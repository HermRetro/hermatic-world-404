import { emit } from '../../../lighting/lights.js'
import { leftOf, rowOf, solid, topOf } from '../../kit/tiles.js'
import { speck } from '../../kit/paint/raster.js'
import { softWay } from '../covers.js'
import { windows } from './walls.js'

// Two things here are wet and never quite at rest: the roof of the soft way, along which slow waves run west
// for ever, and the silver slope.
const R = Math.round
const [from, to] = [56, 137]
const long = 144
const pace = 22
const glow = 0xd8c3b4

/** @param {any} land @param {number[]} square */
function open({ sheet, veils }, [col, row]) {
  return veils.some((one) => one.found && one.cells.has(row * sheet.cols + col))
}

function waves(ctx, { land, ox, W, t, w }) {
  const { cols, bits, roofs } = land.sheet
  const calm = w.reduced ? 0 : t
  for (let col = Math.max(from, R((ox - land.left) / 16) - 1); col <= to; col++) {
    const x = leftOf(land.col0 + col)
    if (x > ox + W) return
    let row = 34
    while (row > 30 && !(bits[row * cols + col] & solid)) row--
    const roof = roofs.get(row * cols + col)
    if (!roof || !(bits[(row + 1) * cols + col] !== undefined)) continue
    for (let u = 0; u < 16; u += 2) {
      const v = (((x + u + calm * pace) % long) + long) % long
      const near = 1 - Math.abs(v - long / 2) / 26
      if (near <= 0) continue
      const y = roof[u]
      ctx.fillStyle = near > 0.6 ? '#fff3bb' : '#d8c3b4'
      ctx.fillRect(x + u, y - R(2 + near * 3), 2, R(2 + near * 3))
      ctx.fillStyle = '#d8c3b4'
      if (near > 0.5) ctx.fillRect(x + u, y - 9 - R(near * 4), 2, 2)
      if (v === long / 2 || v === long / 2 + 1) emit(ctx, x + u, y + 12, 74, glow, 0.55)
    }
    // A little light stays in all of it.
    if (col % 6 === 0) emit(ctx, x, topOf(land.row0 + row) + 22, 60, glow, 0.22)
  }
}

// Behind the thin places something beats, once in four seconds.
function hearts(ctx, { land, t, w }) {
  const beat = w.reduced ? 0.5 : Math.exp(-2.2 * ((t % 4) / 4) * 2) * Math.min(1, (t % 4) * 5)
  for (const [col, row, r] of windows)
    emit(ctx, land.left + col * 16, land.top + row * 16, r * 1.7, 0xed965b, 0.3 + 0.45 * beat)
}

const wet = new WeakMap()
/**
 * Where water stands in the soft way, for every two pixels: `[x, level, depth]`. Only a hollow that rises again at
 * both ends holds any. Beside a deeper one it would run out.
 */
function hollows(land) {
  if (wet.has(land)) return wet.get(land)
  const { cols, bits, floors } = land.sheet
  const floorAt = (x) => {
    const col = Math.floor((x - land.left) / 16)
    let row = 34
    while (row < 39 && !(bits[row * cols + col] & solid)) row++
    return floors.get(row * cols + col)?.[(x - land.left) & 15] ?? topOf(land.row0 + row)
  }
  const [left, right] = [land.left + from * 16, land.left + (to + 1) * 16]
  const water = []
  for (const row of [37, 38]) {
    const level = topOf(land.row0 + row) - 3
    for (let x = left; x < right; x += 2) {
      const pool = []
      for (; x < right && floorAt(x) > level; x += 2) pool.push([x, level, floorAt(x) - level])
      if (pool.every(([, , depth]) => depth < 7)) water.push(...pool)
    }
  }
  wet.set(land, water)
  return water
}

// In every hollow stands a finger of wet, and the waves of the roof go through it a second time.
function puddles(ctx, { land, ox, W, t, w }) {
  const calm = w.reduced ? 0 : t
  for (const [x, level, depth] of hollows(land)) {
    if (x < ox - 2 || x > ox + W) continue
    const v = (((x + calm * pace) % long) + long) % long
    const near = 1 - Math.abs(v - long / 2) / 30
    ctx.fillStyle = near > 0.5 ? '#fff3bb' : near > 0 ? '#d8c3b4' : '#8fc9d3'
    ctx.fillRect(x, level, 2, 1)
    ctx.fillStyle = near > 0.3 ? '#a98a94' : '#4d6f8c'
    ctx.fillRect(x, level + 1, 2, Math.max(1, depth - 1))
  }
}

// Points of light on the slope that go out and come again a little lower.
function glints(ctx, { land, ox, W, t, w }) {
  for (let n = 0; n < 34; n++) {
    const col = 47 + Math.floor(speck(n, 1, 8) * 18)
    const x = leftOf(land.col0 + col) + R(speck(n, 2, 8) * 14)
    if (x < ox || x > ox + W) continue
    const turn = w.reduced ? 0.3 : (t * 0.22 + speck(n, 3, 8)) % 1
    if (turn > 0.6) continue
    const row = rowOf(land.top) - land.row0 + rowAt(col)
    const line = land.sheet.floors.get(row * land.sheet.cols + col)
    if (!line) continue
    const y = line[(x - leftOf(land.col0 + col)) & 15] + 1 + R(turn * 14)
    ctx.fillStyle = turn < 0.2 || turn > 0.45 ? '#a5f3ee' : '#ffffff'
    ctx.fillRect(x - R(turn * 6), y, turn < 0.3 ? 5 : 3, 1)
  }
}
/** First row of rock on the slope. */
const rowAt = (col) => 22 + R(((64 - col) * 8) / 18)

export function shimmer(ctx, scene) {
  const { land, ox, oy, W, H } = scene
  const { left } = land
  if (left + to * 16 > ox && left + from * 16 < ox + W && land.top + 36 * 16 > oy)
    if (open(land, softWay)) {
      hearts(ctx, scene)
      puddles(ctx, scene)
      waves(ctx, scene)
    }
  if (
    left + 65 * 16 > ox &&
    left + 47 * 16 < ox + W &&
    land.top + 31 * 16 > oy &&
    land.top + 20 * 16 < oy + H
  )
    glints(ctx, scene)
}
