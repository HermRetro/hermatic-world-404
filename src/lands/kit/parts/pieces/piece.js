import { within } from '../../world/outlines.js'
import { size, leftOf, topOf } from '../../tiles.js'
import { toward, chain } from '../machinery.js'
import { cut, clipped, framed } from './frame.js'
import { rowsIn, shapeOf } from './shape.js'
import { show } from './picture.js'

const R = Math.round
// How fast it makes up for what it lost while something was in its way, in pixels a step.
const hurry = 3
// How far up its chains find something to hang from.
const farthest = 60 * size

const cornerOf = (it) => [R(it.x) - it.w / 2, R(it.y) - it.h]

// These lead to half the world and stay out of sight, like `land`.
function hidden(it, links) {
  for (const [name, value] of Object.entries(links))
    Object.defineProperty(it, name, { value, writable: true, configurable: true })
}

/** Where a piece is when its upper left square lies on this column and row of its land, for a `path`. */
export const spotOf = (it, col, row) => [
  leftOf(it.land.col0 + col) + it.w / 2,
  topOf(it.land.row0 + row) + it.h,
]

function moor(it, w) {
  const { land } = it
  const { natural } = land.def
  const shape = shapeOf(it.rows, natural)
  const crew = land.things.filter((one) => one.ticket === it.tickets)
  if (it.corner) [it.homeX, it.homeY] = spotOf(it, ...it.corner)
  hidden(it, {
    shape,
    crew,
    freight: new Set(crew.filter((one) => one.what !== undefined)),
    laid: null,
    front: it.before && shapeOf(it.before, natural),
    frame: it.window && frameOf(land, it.window),
    go: (x, y) => go(it, w, x, y),
  })
  // Built into something else, its home moves.
  Object.defineProperty(it, 'x0', { get: () => it.homeX, configurable: true })
  Object.defineProperty(it, 'y0', { get: () => it.homeY, configurable: true })
  ;[it.x, it.y] = it.path && !it.driven ? it.path(it, w) : [it.homeX, it.homeY]
  for (const one of it.crew) {
    if (it.frame && !one.aboard) one.kind = framed(one.kind)
    const berth = berthOf(shape, one)
    hidden(one, { aboard: it, berth })
    ;[one.homeX, one.homeY] = [R(it.x) - it.w / 2 + berth[0], R(it.y) - it.h + berth[1]]
  }
}

const frameOf = ({ col0, row0 }, [col, row, wide, high]) => [
  leftOf(col0 + col),
  topOf(row0 + row),
  leftOf(col0 + col + wide),
  topOf(row0 + row + high),
]

// Where in the piece something stands or hangs, as `place` in world/things.js does it for rooms.
function berthOf(shape, one) {
  const { moored, dx = 0, dy = 0 } = one
  const x = moored[0] * size + size / 2 + dx
  if (one.hang) return [x, shape.settle(R(x), moored[1] * size + dy, -1)]
  const y = (moored[1] + 1) * size + dy
  return [x, one.loose ? y : shape.settle(R(x), y, 1)]
}

function go(it, w, x, y) {
  const [dx, dy] = [x - it.x, y - it.y]
  const far = Math.max(Math.abs(dx), Math.abs(dy))
  const part = it.late && far > hurry && far < 6 * size ? hurry / far : 1
  if (w.glide(it, it.x + dx * part, it.y + dy * part)) {
    it.late = part < 1
    return !it.late
  }
  it.late = true
  // As near as it can get.
  if (far < 2) return false
  const [u, v] = [Math.sign(R(x) - R(it.x)), Math.sign(R(y) - R(it.y))]
  for (let n = 1; n < far; n++) if (!w.glide(it, it.x + u, it.y + v)) break
  return false
}

function lay(it, left, top) {
  if (it.frame && !cut({ left, top, right: left + it.w, bottom: top + it.h }, it.frame)) return []
  const { boxes, boards } = it.shape
  const list = [...boxes, ...boards].map((b) => ({
    left: left + b.left,
    top: top + b.top,
    right: left + b.right,
    bottom: top + b.bottom,
    ledge: b.ledge,
  }))
  return it.frame ? list.map((b) => cut(b, it.frame)).filter(Boolean) : list
}

// Chains from its upper edge to the rock above, or to the piece above, wherever that is just now.
function hung(it, b, w, left, top) {
  for (const col of it.chains) {
    const x = left + col * size + size / 2
    const above = w.boxes.filter(
      (o) => o.thing !== it && o.left <= x && o.right > x && o.bottom <= top + 2,
    )
    const end = Math.max(top - farthest, ...above.map((o) => o.bottom))
    let y = top
    while (y > end && !w.plane.filled(x, y - 8, y)) y -= 8
    chain(b, x, Math.max(y - 4, end), top + 2)
  }
}

// What lies on it or in it, so that it weighs as much and comes along when nobody is near.
function mind(it, w) {
  for (const one of w.awake) {
    if (one.what === undefined) continue
    if (one !== w.carried && (w.rests(one.under, it) || (!one.under && within(it, one.x, one.y - 2))))
      it.freight.add(one)
    else it.freight.delete(one)
  }
}

/** What every piece does. A machine with a body made by `piece` takes it over and adds its own. */
export const pieceKind = {
  // It goes on when nobody is near.
  always: true,
  layer: -4,
  // Its near side stands in the dark like the rest of it.
  shaded: (it) => !!it.front,
  start(it, w) {
    moor(it, w)
    it.late = false
    it.open = 0
    it.carrying = false
    it.lastX = it.x
  },
  // The list stays the same until it moves.
  box(it) {
    const [left, top] = cornerOf(it)
    if (it.laid?.left !== left || it.laid.top !== top)
      hidden(it, { laid: { left, top, list: lay(it, left, top) } })
    return it.laid.list
  },
  push(it, w, h, input, dt) {
    const pace = (it.x - it.lastX) / dt
    it.lastX = it.x
    const on = w.rests(h.ground, it) || (!h.ground && within(it, h.x, h.y - 16))
    // Leaping off, she takes its speed along.
    if (it.carrying && !on && !h.ground && !h.hold && h.vx * pace > 0 && Math.abs(pace) < 400) {
      h.vx += pace
      h.aloft = true
    }
    it.carrying = on
  },
  step(it, w, dt) {
    mind(it, w)
    if (it.path && !it.driven) it.go(...it.path(it, w))
    if (!it.front) return
    const h = w.hero
    it.open = toward(it.open, within(it, h.x, h.y - 12) ? 1 : 0, dt * 4)
  },
  paint(it, b, w, t) {
    const [left, top] = cornerOf(it)
    const draw = () => {
      if (it.chains) hung(it, b, w, left, top)
      if (!it.bare)
        show(
          b.ctx,
          it.shape,
          it.look ?? it.land.look,
          it.back,
          left + (it.slipX ?? 0),
          top + (it.slipY ?? 0),
        )
      it.draw?.(it, b, w, t)
    }
    if (it.frame) clipped(b, it.frame, draw)
    else draw()
  },
  near(it, b) {
    if (!it.front || it.open >= 1) return
    const { ctx } = b
    const [left, top] = cornerOf(it)
    const { globalAlpha } = ctx
    ctx.globalAlpha = globalAlpha * (1 - it.open)
    const draw = () => show(ctx, it.front, it.look ?? it.land.look, it.back, left, top)
    if (it.frame) clipped(b, it.frame, draw)
    else draw()
    ctx.globalAlpha = globalAlpha
  },
}

// The ropes of the map, for whoever climbs. The painter of the ground has drawn them.
const ropeKind = {
  rope: (it) => [R(it.x), R(it.y) - it.h, R(it.y)],
}

// Which things stand in the map, by its letters, in the same way as in a room. `moored` is their square in
// the piece; `square` would be one of the land. What stands in another piece belongs to that one.
function passengers(rows, things, tickets, more) {
  const list = []
  const seen = new Map()
  for (const [r, row] of rows.entries())
    for (const [c, char] of [...row].entries()) {
      if (!/[a-zA-Z0-9]/.test(char)) continue
      const listed = things[char]
      if (listed === undefined) throw Error('A piece names ' + char + ' without saying what it is')
      const n = seen.get(char) ?? 0
      seen.set(char, n + 1)
      const spec = typeof listed === 'function' ? listed(n) : listed
      for (const one of [spec].flat(2)) {
        const { ticket = tickets, moored = [c, r], loose = !!one.free } = one
        list.push({ era: more.era, page: more.page, ...one, moored, loose, free: true, ticket })
      }
    }
  return list
}

/**
 * A solid piece of the world that moves, drawn with the signs of a room and painted in the land's own
 * materials: a slab, a tower's storey, a carriage. It takes along her and whatever else stands on it, hangs
 * from its ropes or is inside, and moves only if nobody would be squeezed. A blank is no part of it. `.` is
 * inside, with a wall behind; `:` is inside too, with nothing behind: put some above a deck and she stays with
 * it while she jumps. Returns a list of things.
 *
 * Its letter in a room is the square in the middle of its lowest row, or the one left of the middle.
 *
 * - `map` rows of signs, as a list or as text; no water, thorns or hidden squares
 * - `things` what stands in it, by letter, as in a room: levers, lamps, crates, other pieces
 * - `corner` `[column, row]` of its upper left square in the land, instead of a letter; fractions are fine
 * - `path(it, w)` where it is now, `[x, y]` in pixels: the middle of its lower edge. `it.x0, it.y0` is its home;
 *   `spotOf(it, column, row)` counts in squares. Without a path the land moves it with `it.go(x, y)`, which says
 *   whether it got there
 * - `driven` it only goes when `runClock` takes it along, and `path(it, w, t)` gets the time
 * - `blocked` 'stop', 'push' or 'through': what it does when something is in its way, see `together.js`
 * - `window` `[column, row, wide, high]` in the land: it is only there and only seen inside of that
 * - `front` a second map of the same size drawn before her; it fades while she is inside
 * - `chains` columns of its map at which it hangs from the rock above
 * - `back` a wall from `look.backs`, `look` other materials altogether
 * - `draw(it, b, w, t)` paints more over it, or with `bare` all there is to see
 *
 * @param {any} options
 */
export function piece({ map, things = {}, front, window, blocked = 'stop', ...more }) {
  const rows = rowsIn(map)
  const before = front && rowsIn(front)
  if (before && (before.length !== rows.length || before[0].length !== rows[0].length))
    throw Error('The front of a piece has to be as large as its map')
  const tickets = {}
  const wide = rows[0].length * size
  const { x, y, dx = 0, dy = 0, corner, era, page } = more
  // With a corner it needs no letter, and stands in the list of the land's things.
  const place = x === undefined && corner ? { x: 0, y: 0 } : x === undefined ? {} : { x, y }
  const it = {
    kind: pieceKind,
    blocked,
    rows,
    before,
    window,
    tickets,
    free: true,
    ...more,
    ...place,
    w: wide,
    h: rows.length * size,
    dx: dx + (rows[0].length % 2 ? 0 : size / 2),
    dy,
  }
  const crew = passengers(rows, things, tickets, { era, page })
  const ropes = shapeOf(rows).ropes.map(([u, top, bottom]) => ({
    kind: ropeKind,
    era,
    page,
    moored: [Math.floor(u / size), bottom / size - 1],
    loose: true,
    free: true,
    ticket: tickets,
    w: 6,
    h: bottom - top,
  }))
  return [it, ...[...crew, ...ropes].map((one) => ({ ...one, ...place }))]
}
