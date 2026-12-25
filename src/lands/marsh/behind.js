import { backdrop, fog, hills } from '../kit/behind/index.js'
import { drift } from '../kit/paint/raster.js'
import { far, mid, near } from './behind/air.js'
import { before } from './behind/before.js'
import { folk } from './behind/folk.js'
import { lakeFolk } from './behind/lakefolk.js'
import { stag } from './behind/stag.js'
import { countFogs, wader } from './behind/wader.js'
import { wetland } from './look/wetland.js'

// Flat country to the end of the world, in grey green. The sky over it is the sky of the old road.

// One of the far hills, over where Same Hill lies, was never made any finer than this.
function coarse(plain) {
  const [middle, side] = [640, 14]
  const heights = [1, 1, 2, 3, 4, 4, 5, 5, 5, 4, 3, 3, 2, 1]
  return {
    ...plain,
    *paint(b) {
      yield* plain.paint(b)
      const foot = Math.round(plain.ground(middle)) + 10
      for (const [n, high] of heights.entries()) {
        const x = middle + (n - heights.length / 2) * side
        for (let v = 0; v < high; v++) {
          b.d((n * 5 + v * 3) % 7 < 2 ? far.shade : far.body, x, foot - (v + 1) * side, side, side)
          if (v === high - 1) b.d(far.rim, x, foot - high * side, side, 2)
        }
      }
    },
  }
}

const layers = [
  {
    name: 'hills',
    depth: 0.92,
    y: 20,
    art: coarse(hills({ air: far, high: 16, trees: 0.35, seed: 41 })),
  },
  {
    name: 'haze',
    depth: 0.88,
    y: 60,
    drift: 2,
    art: fog({ color: '#a9b7a8', high: 60, thick: 0.2, seed: 5 }),
  },
  {
    name: 'flats',
    depth: 0.74,
    y: 74,
    art: wetland({ air: mid, seed: 7, reeds: 0.45, tall: 24, trees: 5, height: 110 }),
  },
  {
    name: 'mist',
    depth: 0.66,
    y: 104,
    drift: -4,
    art: fog({ color: '#82948c', high: 40, thick: 0.2, seed: 9 }),
  },
  {
    name: 'banks',
    depth: 0.42,
    y: 112,
    art: wetland({ air: near, seed: 19, reeds: 0.9, tall: 52, trees: 3, height: 190 }),
  },
]

/** Everybody out there, the farthest first, and what is nearer than she is. */
export const behind = backdrop({ layers, actors: [stag, ...folk, ...lakeFolk, wader], front: before })

/** What nobody behind the land can count for himself. */
export const watch = countFogs

// The old road paints its woods all the way behind this land. Here they are taken out down to the sky, and
// towards the border they are let in again in patches, so that one country goes over into the other.
const piece = 4
const border = 350

/** Runs `paint` in what this land has for itself behind it, with nothing but the sky there. */
export function ownCountry(ctx, { ox, oy, W, H, land }, paint) {
  const from = land.right - border
  const end = Math.min(land.right, ox + W)
  ctx.save()
  ctx.beginPath()
  ctx.rect(ox, oy, Math.max(0, Math.min(W, from - ox)), H)
  // Clearings with ragged edges, each row of them as few long pieces.
  for (let y = Math.floor(oy / piece) * piece; end > from && y < oy + H; y += piece) {
    let start = null
    for (let x = Math.max(from, Math.floor(ox / piece) * piece); x < end + piece; x += piece) {
      const kept = 1.15 - (1.3 * (x - from)) / border
      if (x < end && drift(x / 90, y / 60, 61) < kept) start ??= x
      else if (start !== null) {
        ctx.rect(start, y, x - start, piece)
        start = null
      }
    }
  }
  ctx.clip()
  ctx.clearRect(ox, oy, W, H)
  paint()
  ctx.restore()
}
