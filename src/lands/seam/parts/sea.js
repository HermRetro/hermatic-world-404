import { vessel } from '../../kit/parts/water/vessel.js'
import { waters } from '../../kit/paint/water.js'
import { seen } from '../../kit/paint/flood.js'
import { size, topOf } from '../../kit/tiles.js'
import { mix } from '../look/tones.js'
import { wet } from './line.js'

// The water of the wet side: `vessel` does everything one can feel, this paints it. It is a kept sea, lit from
// above, so it stays clear down to its gravel. `vessel` would be black at that depth.
const block = 8 * size
const strip = 4
// How deep each tone begins, the tone and how much of it: close enough for no edge to be seen between them.
/** @type {[number, string, number][]} */
const depths = [
  [0, '#2f8f9f', 0.36],
  [110, '#1f7480', 0.46],
  [260, '#175a6c', 0.54],
  [460, '#12405c', 0.6],
  [760, '#0e2546', 0.64],
]
const step = 20
const bands = Array.from({ length: 48 }, (_, n) => {
  const y = n * step
  const i = depths.filter(([from]) => from <= y).length - 1
  const [from, tone, alpha] = depths[i]
  const [to, next, more] = depths[i + 1] ?? [from + 1, tone, alpha]
  const part = depths[i + 1] ? (y - from) / (to - from) : 0
  return [y, n === 47 ? 9999 : y + step, mix(tone, next, part), alpha + (more - alpha) * part]
})

// The open runs of the wet side in one block, looked up once until squares are changed there.
function runsOf(w, land, x0, y0) {
  const page = land.pages.get(wet)
  const store = (land.state.runs ??= { stamp: -1, map: new Map() })
  if (store.stamp !== page.changed.length) {
    store.stamp = page.changed.length
    store.map.clear()
  }
  const key = x0 + ',' + y0
  let runs = store.map.get(key)
  if (runs) return runs
  store.map.set(key, (runs = []))
  for (let x = x0; x < x0 + block; x += strip) {
    let from = null
    // Painted walls are worn by a few pixels, and the water has to reach into every hollow of them.
    const rock = (a, b) => [-2, 5].every((u) => w.plane.filled(x + u, a, b, false, wet))
    const close = (y) => {
      if (from === null) return
      const same = runs.find((one) => one.right === x && one.top === from && one.bottom === y)
      if (same) same.right += strip
      else runs.push({ left: x, right: x + strip, top: from, bottom: y })
      from = null
    }
    for (let top = y0; top < y0 + block; top += size) {
      if (!rock(top, top + size)) from ??= top
      else
        for (let y = top; y < top + size; y++)
          if (rock(y, y + 1)) close(y)
          else from ??= y
    }
    close(y0 + block)
  }
  return runs
}

function body(ctx, left, top, right, bottom, level) {
  for (const [a, b, tone, alpha] of bands) {
    const from = Math.max(top, level + a)
    const to = Math.min(bottom, level + b)
    if (from >= to) continue
    ctx.globalAlpha = alpha
    ctx.fillStyle = tone
    ctx.fillRect(left, from, right - left, to - from)
  }
  ctx.globalAlpha = 1
}

const made = vessel({ parts: [] })
const kind = {
  ...made.kind,
  over(it, b, w, t) {
    it.look ??= waters({ skin: '#d5f2dc', glint: '#8fd6c4' })
    const { ctx } = b
    const view = seen(b)
    const shift = topOf(0)
    const skins = []
    const dusk = it.land.state.dusk ?? 0
    for (const pool of it.pools) {
      const [left, right] = [Math.max(pool.left, view.left), Math.min(pool.right, view.right)]
      const [top, bottom] = [Math.max(pool.top, view.top - 4), Math.min(pool.bottom, view.bottom)]
      if (left >= right || top >= bottom) continue
      for (let y = Math.floor((top - shift) / block) * block + shift; y < bottom; y += block)
        for (let x = Math.floor(left / block) * block; x < right; x += block)
          for (const run of runsOf(w, it.land, x, y)) {
            const [a, c] = [Math.max(left, run.left), Math.min(right, run.right)]
            const [u, v] = [Math.max(top, run.top), Math.min(bottom, run.bottom)]
            if (a >= c || u >= v) continue
            body(ctx, a, u, c, v, pool.level)
            if (dusk > 0) {
              // Somebody has put out the sun: see cord.js.
              ctx.globalAlpha = 0.5 * dusk
              ctx.fillStyle = '#060b1e'
              ctx.fillRect(a, u, c - a, v - u)
              ctx.globalAlpha = 1
            }
            if (u === pool.level) skins.push([a, c, u])
          }
    }
    skins.sort((p, q) => p[0] - q[0])
    for (const [n, [from, to, y]] of skins.entries()) {
      const next = skins[n + 1]
      // Pieces beside each other are one, or their waves would begin anew.
      if (next && next[0] <= to && next[2] === y) {
        next[0] = from
        next[1] = Math.max(to, next[1])
        continue
      }
      it.look.edge(ctx, from, y, to - from, t)
      it.look.glints(ctx, from, y, to - from, t)
    }
  },
}

/** `parts`, `level` and `ends` as for `vessel`. It is not there in the handheld: a picture of a sea is dry. */
export const sea = (options) => ({ ...vessel(options), kind, era: 'now' })
