import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { plain } from '../../kit/paint/raster.js'

// The painted distance is made a piece at a time, and only where light falls. A piece is there at once, in dots of
// sixteen pixels, and then gets sharper from frame to frame, a few milliseconds each: so no lamp that comes on
// ever holds up the picture. When the hour has gone on the old piece stays until the new one is finished.

export const side = 128
const most = 200
const budget = 2.5
const grains = [16, 8, 4, 2, 1]
const clock = () => globalThis.performance?.now?.() ?? globalThis.__now?.() ?? 0

const pieces = new Map()
let waiting = new Set()

// One dot after the other, a column at a time: nearly everything that costs something is the same all the way
// down. Answers true once it is through.
function some(job, own, limit) {
  const { out, tone } = job
  const size = grains[job.n]
  const middle = size >> 1
  for (; job.u < side; job.u += size) {
    for (let v = 0; v < side; v += size) {
      const ink = tone(own.x + job.u + middle, own.y + v + middle)
      for (let b = v; b < v + size; b++)
        for (let a = job.u; a < job.u + size; a++) out[b * side + a] = ink
    }
    if (clock() > limit) {
      job.u += size
      break
    }
  }
  return job.u >= side
}

function show(own, job) {
  own.image ??= canvas(side, side)
  const ctx = plain(own.image)
  ctx.putImageData(job.data, 0, 0)
  own.at = job.at
}

/** @param {any} own @param {{ at: number, first: number, last: number, tone: any }} wish */
function begin(own, { at, first, last, tone }) {
  own.image ??= canvas(side, side)
  const data = plain(own.image).createImageData(side, side)
  own.job = { at, tone, last, n: first, u: 0, data, out: new Uint32Array(data.data.buffer) }
  waiting.add(own)
}

/** Goes on with what is not finished: once in every frame, the coarsest first. */
export function work() {
  if (!waiting.size) return
  const limit = clock() + budget
  const rest = [...waiting].sort((a, b) => b.seen - a.seen || a.job.n - b.job.n)
  for (const own of rest) {
    const { job } = own
    while (some(job, own, limit)) {
      show(own, job)
      if (grains[job.n] <= job.last) {
        own.job = null
        waiting.delete(own)
        break
      }
      job.n++
      job.u = 0
      if (clock() > limit) return
    }
    if (clock() > limit) return
  }
}

let frame = 0
/** Says that a new picture begins. */
export const turn = () => frame++

/**
 * The piece `u`, `v` of a layer. `at` is the light it has to have, `fine` the size of its smallest dots, and
 * `tone()` makes the painter of its pixels.
 */
export function pieceOf(name, u, v, at, tone, fine = 1) {
  const key = name + fine + ' ' + u + ',' + v
  let own = pieces.get(key)
  if (!own) {
    own = { x: u * side, y: v * side, at: NaN, image: null, job: null, seen: frame }
    begin(own, { at, first: 0, last: fine, tone: tone() })
    // The first of it costs next to nothing, and it may never be a hole.
    some(own.job, own, Infinity)
    show(own, own.job)
    own.job.n = 1
    own.job.u = 0
  } else if (own.at !== at && !own.job) {
    begin(own, { at, first: grains.indexOf(fine), last: fine, tone: tone() })
  }
  own.seen = frame
  pieces.delete(key)
  pieces.set(key, own)
  if (pieces.size > most) {
    const [old, gone] = pieces.entries().next().value
    pieces.delete(old)
    waiting.delete(gone)
  }
  return own.image
}

/** How many pieces are still being painted, for tests. */
export const unfinished = () => waiting.size
