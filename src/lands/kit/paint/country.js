import { beyond } from '../../../lighting/air.js'
import { floorAt, left as west, right as east } from '../../../trails/atlas.js'
import { drift } from './raster.js'
import { nothing, colOf, rowOf, leftOf, topOf } from '../tiles.js'

// The old road paints its woods and hills wherever the camera is. They stand behind the road and not behind a
// land: there they are taken out down to the sky, unless its look says `country: true`. Where the land borders on
// the road they are let in again in patches, so that one country goes over into the other.
const piece = 4
// So far into a land the patches reach, beside it and above and below it.
const borders = { left: 330, right: 330, top: 48, bottom: 48 }

const roadAt = (x) => floorAt(Math.max(west, Math.min(east - 1, x)))

/**
 * How far each end of a land lets the old road in: not at all where another land lies next to it, nor below the
 * ground of the road, where it has no country but only rock.
 */
function borderOf(w, land, x, y) {
  const extra = land.look.beyond
  const { left, top, right, bottom } = extra && !extra.rock ? beyond(land) : land
  const open = (side, u, v) => {
    // Neighbours paint over an extended backdrop. One crossing its top must not close the whole side.
    const closed = extra?.[side] ? extra.rock || extra.fades : w.plane.landAt(u, v)
    return closed || v >= roadAt(u) ? 0 : borders[side]
  }
  const ends = {
    left: open('left', left - 8, y),
    right: open('right', right + 8, y),
    top: open('top', x, top - 8),
    bottom: open('bottom', x, bottom + 8),
  }
  return { left, top, right, bottom, ends }
}

const next = (n) => (Math.floor(n / piece) + 1) * piece

/**
 * Adds to the path whatever of a rectangle in sight belongs to a land alone, and not to the road beside it.
 * @param {number[]} rect
 */
export function clearing(ctx, w, land, rect) {
  const [x0, y0, wide, tall] = rect
  const [x1, y1] = [x0 + wide, y0 + tall]
  const { left, top, right, bottom, ends } = borderOf(w, land, x0 + wide / 2, y0)
  const roads = [roadAt(left), roadAt(right)]
  // Behind the borders nothing is left of it.
  const [a, b] = [Math.max(x0, left + ends.left), Math.min(x1, right - ends.right)]
  const [c, d] = [Math.max(y0, top + ends.top), Math.min(y1, bottom - ends.bottom)]
  const whole = a < b && c < d
  if (whole) ctx.rect(a, c, b - a, d - c)
  /** How deep in the land a place is, from 0 at an end to 1 behind the border. */
  const depth = (far, border) => (border ? Math.min(1, far / border) : 1)
  const free = (x, y) => {
    const across = Math.min(
      depth(x - left, y < roads[0] && ends.left),
      depth(right - x, y < roads[1] && ends.right),
    )
    const along = Math.min(depth(y - top, ends.top), depth(bottom - y, ends.bottom))
    return drift(x / 90, y / 60, 61) < 1.3 * Math.min(across, along) - 0.15
  }
  const patches = (from, to, y, high) => {
    let start = null
    for (let x = from; x < to; x = next(x)) {
      if (free(x, y)) start ??= x
      else if (start !== null) {
        ctx.rect(start, y, x - start, high)
        start = null
      }
    }
    if (start !== null) ctx.rect(start, y, to - start, high)
  }
  for (let y = y0; y < y1;) {
    const among = whole && y >= c && y < d
    const end = Math.min(y1, next(y), among ? d : y < c ? c : y1)
    if (!among) patches(x0, x1, y, end - y)
    else {
      patches(x0, a, y, end - y)
      patches(b, x1, y, end - y)
    }
    y = end
  }
}

/**
 * The parts of a rectangle that some room of a land has drawn, the only ones it may take the old road out of:
 * elsewhere the road's own rock lies.
 * @param {any} land
 * @param {number[]} rect
 */
export function drawn({ sheet, pages, col0, row0 }, rect) {
  const [x, y, wide, tall] = rect
  const { cols, rows, owner } = sheet
  const own = (c, r) => {
    const i = r * cols + c
    if (c < 0 || r < 0 || c >= cols || r >= rows || owner[i] < 0) return false
    for (const { stuff } of pages.values()) if (stuff[i] === nothing) return false
    return true
  }
  const list = []
  let above = []
  for (let v = y; v < y + tall;) {
    const end = Math.min(y + tall, topOf(rowOf(v) + 1))
    const runs = []
    for (let u = x; u < x + wide;) {
      const next = Math.min(x + wide, leftOf(colOf(u) + 1))
      if (own(colOf(u) - col0, rowOf(v) - row0)) {
        const last = runs.at(-1)
        if (last && last[0] + last[2] === u) last[2] = next - last[0]
        else runs.push([u, v, next - u, end - v])
      }
      u = next
    }
    const same =
      runs.length === above.length &&
      runs.every((one, n) => one[0] === above[n][0] && one[2] === above[n][2])
    if (same) for (const one of above) one[3] += end - v
    else list.push(...(above = runs))
    v = end
  }
  return list
}

/** Whether a view lies in one land that covers all of it, so that nothing of the old road is to be seen. */
export function alone(w, view) {
  const { ox, oy, W, H } = view
  const land = w.plane.landAt(ox + W / 2, oy + H / 2)
  if (!land?.sheet || land.look.country) return null
  const { left, top, right, bottom, ends } = borderOf(w, land, ox + W / 2, oy)
  if (ox < left + ends.left || ox + W > right - ends.right) return null
  if (oy < top + ends.top || oy + H > bottom - ends.bottom) return null
  const [all, ...more] = drawn(land, [ox, oy, W, H])
  return !more.length && all?.[2] === W && all[3] === H ? land : null
}
