// One flick of the pen changes the direction of a line. Walking carries
// the stroke on as usual. On the back she has to live with what she drew.
import { equipped } from '../../../../game/inventory.js'
import { colOf, leftOf, rowOf, size, topOf } from '../../../kit/tiles.js'
import { endOf, from } from './route.js'
import { behind, inFront } from './strokes.js'

// The corner she is facing, not the place she happens to stand in the square.
function corner(it, h) {
  if (!h.ground || h.old || h.ride || h.hold || !inFront(colOf(h.x) - it.land.col0)) return null
  if (h.ground === it && it.on) return endOf(it.on, h.dir)
  // New lines may leave a level step, too. Slopes set their own direction.
  const row = rowOf(h.y + 2)
  if (Math.abs(topOf(row) - h.y) > 2) return null
  return { col: colOf(h.x) - it.land.col0 + (h.dir > 0 ? 1 : 0), row: row - it.land.row0 }
}

function nib(it, h) {
  const at = corner(it, h)
  return at && inFront(at.col - (h.dir < 0 ? 1 : 0)) ? at : null
}

const point = (land, { col, row }) => ({ x: leftOf(land.col0 + col), y: topOf(land.row0 + row) })

export function tip(it, w) {
  const at = nib(it, w.hero)
  if (!at) return null
  const { x, y } = point(it.land, at)
  return { x, y: y - 12 }
}

export function flick(it, w, h, tool, input) {
  const at = nib(it, h)
  if (!at || !it.paper) return 'locked'
  const tilt = Number(!!input.down) - Number(!!input.up)
  const next = from(at.col, at.row, h.dir, tilt)
  if (!it.paper.free(next)) return 'locked'
  const { col, row, kind } = next
  const { line, threads, wet } = it.land.state
  if (line.draw(col, row, kind)) {
    threads.add(col, row, kind)
    wet.push({ ...next, way: h.dir, at: w.time })
    w.columns?.clear()
  }
  // At a crossing the fresh branch wins the next step, even if an
  // older stroke goes straight through the same corner.
  it.bend = { ...at, way: h.dir, until: w.time + 3, next }
  w.noise('pencil-paper', h.x, h.y, { pitch: 1 - 0.1 * tilt })
}

export function drying(it, w, h, at, way) {
  const bend = it.bend
  if (!bend || bend.way !== way || bend.col !== at.col || bend.row !== at.row) return null
  if (h.old || w.time >= bend.until || !it.paper.holds(bend.next)) return null
  return bend.next
}

// Three pinpricks in the white show the reach of the nib while she aims.
export function proof(b, { land, w }) {
  const it = land.state.foot
  const h = w.hero
  if (!it?.paper || !h || equipped(w) !== 'ink') return
  const at = nib(it, h)
  if (!at || behind(at.col)) return
  const { x, y } = point(land, at)
  for (const tilt of [-1, 0, 1]) {
    const next = from(at.col, at.row, h.dir, tilt)
    if (!it.paper.free(next) || it.paper.holds(next)) continue
    const u = x + h.dir * (size - 2),
      v = y + tilt * (size - 2)
    const chosen = h.choice === -tilt
    b.d(chosen ? '#9e4466' : '#c4ae92', u - 1, v - 1, chosen ? 3 : 2, chosen ? 3 : 2)
    if (chosen) b.d('#ffcf99', u, v, 1, 1)
  }
}
