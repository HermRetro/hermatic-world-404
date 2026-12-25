import { canvas, pixels } from '@hermretro/hermatic-engine/core/pixels'
import { colOf, leftOf, rowOf, size, topOf } from '../../../kit/tiles.js'
import { speck } from '../../../kit/paint/raster.js'
import { depthOf, inFront, kinds } from './strokes.js'

// Two pixels of ink, and here and there one that strayed. A square always looks the same.
const sorts = 4
const tall = size + 4
export const ink = '#11172f'
const shine = '#2b2a4d'
const chalk = { lit: ['#e9e4d4', '#ffcc87'], near: ['#a7a3a0', '#a7a3a0'], dark: ['#5b5b66', '#5b5b66'] }
/** A stroke she draws lies wet for so long, in seconds, and follows her feet by so many pixels. */
const drying = 0.5
const toe = 6

const drawings = new Map()
function drawing(kind, sort, tones) {
  const [body, edge] = tones
  const key = kind + ' ' + sort + body
  if (drawings.has(key)) return drawings.get(key)
  const image = canvas(size, tall)
  const d = pixels(image.getContext('2d'))
  for (let u = 0; u < size; u++) {
    const v = depthOf(kind, u)
    d(edge, u, v, 1, 1)
    d(body, u, v + 1, 1, 1)
    // On a slope the two pixels alone would look thinner than on the level.
    if (kind !== 1) d(body, u, v + 2, 1, 1)
  }
  const stray = 2 + Math.floor(speck(sort, kind, 3) * 12)
  if (sort < 3) d(body, stray, depthOf(kind, stray) + (kind === 1 ? 2 : 3), 1 + (sort % 2), 1)
  drawings.set(key, image)
  return image
}

function tones(land, w, col, row) {
  if (inFront(col)) return [ink, ink]
  const lit = w.lit(leftOf(land.col0 + col) + size / 2, topOf(land.row0 + row) + size / 2)
  return lit > 0.3 ? chalk.lit : lit > 0 ? chalk.near : chalk.dark
}

// How much of a wet stroke is there already, from the end where she entered it.
function lengthOf(one, land, w) {
  const age = w.time - one.at
  if (w.reduced || age > drying) return size
  const { on } = land.state.foot
  const here = on && on.col === one.col && on.row === one.row
  const edge = leftOf(land.col0 + one.col) + (one.way > 0 ? 0 : size)
  const gone = here ? (w.hero.x - edge) * one.way + toe : size
  return (one.long = Math.max(one.long ?? 0, Math.min(size, Math.round(gone))))
}

/** All strokes in sight, on both sides of the sheet. */
export function paintLine(ctx, { land, w, ox, oy, W, H }) {
  const { line, wet } = land.state
  const d = pixels(ctx)
  while (wet.length && w.time - wet[0].at > drying) wet.shift()
  for (let row = rowOf(oy) - land.row0 - 1; row <= rowOf(oy + H) - land.row0; row++)
    for (let col = colOf(ox) - land.col0; col <= colOf(ox + W) - land.col0; col++) {
      const bits = line.at(col, row)
      if (!bits) continue
      const x = leftOf(land.col0 + col)
      const y = topOf(land.row0 + row)
      // What was drawn under the Stamp lies under it.
      if (inFront(col) && w.plane.filled(x + 8, y + 8, y + 9)) continue
      for (const kind of kinds) {
        if (!(bits & kind)) continue
        const sort = Math.floor(speck(col, row, 60 + kind) * sorts)
        const image = drawing(kind, sort, tones(land, w, col, row))
        const fresh = wet.find((one) => one.col === col && one.row === row && one.kind === kind)
        if (!fresh) ctx.drawImage(image, x, y)
        else moist(ctx, d, fresh, image, x, y, lengthOf(fresh, land, w), w, fresh === wet.at(-1))
      }
    }
}

function moist(ctx, d, { kind, way, at }, image, x, y, long, w, last) {
  if (long < 1) return
  const from = way > 0 ? 0 : size - long
  ctx.drawImage(image, from, 0, long, tall, x + from, y, long, tall)
  // The end of it is thick and shines as long as the pen stands on it.
  if (w.reduced || !last || w.time - at > drying) return
  for (let n = 0; n < Math.min(6, long); n++) {
    const u = way > 0 ? long - 1 - n : size - long + n
    d(shine, x + u, y + depthOf(kind, u) - 1, 1, 1)
    d(ink, x + u, y + depthOf(kind, u), 1, 3)
  }
}
