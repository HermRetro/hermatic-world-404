import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink, peach } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { earth, backing } from '../../paint/matter.js'
import { seeming } from '../../paint/borders.js'
import { fringeOf, goingOn } from '../../paint/fringe.js'
import { wallPast } from '../../paint/leaves.js'
import { speck } from '../../paint/raster.js'
import { openAt, surfaceFrom } from './path.js'
import { curio, frame, lamp, trapdoor, standing, wood } from './art.js'

// Everything that lies along a ride and never moves is painted once, in pieces
// of 256 pixels: first the way it cuts through the rock, then its rails, ropes
// or pipes on top.
const cell = 256
const margin = 36
const wide = cell + 2 * margin
const count = wide * wide
const lampEvery = 210
const frameEvery = 84

// What each pixel around a piece is: rock, the way itself, or space that was open before.
const rock = 0
const way = 1
const open = 2
const kindOf = new Uint8Array(count)
const above = new Uint8Array(count)
const below = new Uint8Array(count)
const beside = new Uint8Array(count)
const room = new Uint8Array(count)
const corner = new Uint8Array(count)
// So deep the rock around it is painted anew.
const reach = 18

// Where the way cuts through a floor, boards close it again: she can walk there.
// In the order of the pixels in memory, blue first.
const shade = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0
}
const planks = [peach, wood.light, wood.face, wood.dark, ink].map(shade)

const soil = earth()
const clay = backing({ tones: ['#17152f', '#201a39', '#2a2243', '#352a4d'], reach: 20 })

/**
 * The things that show a ride's line: `back` lies behind the vehicle, `front` before it.
 */
export function lined(art, it, w) {
  const size = it.bore === false || !art.bore ? null : { x: 0, ...art.bore }
  if (size) size.x *= it.side ?? 1
  const holes = size ? bored(it, w) : null
  const lamps = holes
    ? spread(it, holes, lampEvery, 70).map((s) => {
        const [x, y] = hook(it, size, s)
        return { s, x, y, lit: false }
      })
    : []
  const doors = holes && !size.open ? hatches(it, w) : []
  const back = sheet((b, from, to, x, y) => {
    if (holes) {
      dig(b.ctx, it, w, size, holes, doors, from, to, x, y)
      props(b, it, w, holes, size, from, to)
      for (const one of lamps) if (one.s >= from && one.s <= to) lamp(b, one.x, one.y, false)
    }
    art.track?.(b, it, from, to, w)
  })
  const front = art.front && sheet((b, from, to) => art.front(b, it, from, to, w))
  return {
    back: {
      always: true,
      layer: -6,
      step() {
        // The lamps in a tunnel come on as something passes, and stay on.
        const { hero } = w
        for (const one of lamps) one.lit ||= Math.hypot(one.x - hero.x, one.y - hero.y) < 70
        for (const door of doors) {
          const moving = it.trip || it.bound !== null
          const near =
            moving && (close(it.s, door.s) || (art.twin && close(it.line.length - it.s, door.s)))
          door.open = Math.max(0, Math.min(1, door.open + (near ? 0.09 : -0.05)))
        }
      },
      light: () => shining().map(({ x, y }) => ({ x, y, radius: 62 })),
      paint(_, b, w, t) {
        back(b, it, w)
        for (const one of lamps) if (one.lit) lamp(b, one.x, one.y, true)
        for (const door of doors) trapdoor(b, door.x + size.x, door.y, size.w / 2 + 1, door.open)
        if (!art.ledge)
          for (const halt of it.halts)
            if (w.meets(it, halt.when)) standing(b, halt.x, halt.y, w.found.has(halt.id))
        for (const { x, y } of shining()) emit(b.ctx, x, y, 58, undefined, 0.8)
        art.live?.(it, b, w, t)
      },
    },
    front: front && {
      always: true,
      layer: 4,
      paint: (_, b) => front(b, it, w),
    },
  }

  function shining() {
    const list = lamps.filter((one) => one.lit).map(({ x, y }) => ({ x, y: y + 8 }))
    for (const halt of art.ledge ? [] : it.halts)
      if (w.found.has(halt.id)) list.push({ x: halt.x + 8, y: halt.y - 28 })
    return list
  }
}

const close = (a, z) => Math.abs(a - z) < 46
const hook = (it, size, s) => {
  const { x, y, ty } = it.line.at(s)
  return Math.abs(ty) > 0.7
    ? [Math.round(x + size.x - size.w / 2 + 5), Math.round(y - 20)]
    : [Math.round(x + size.x), Math.round(y - size.h + 2)]
}

/** The pieces of a line in view, painted when they are first needed, one ahead each frame. */
function sheet(paint) {
  const pieces = new Map()
  let loaded = 0
  return (b, it, w) => {
    const { ctx } = b
    const { e, f } = ctx.getTransform()
    const { line } = it
    // A land that arrives later may have opened what was rock before.
    if (loaded !== w.lands.size) pieces.clear()
    loaded = w.lands.size
    let spare = 1
    const first = [Math.floor((-e - 64) / cell), Math.floor((-f - 64) / cell)]
    const last = [
      Math.floor((ctx.canvas.width - e + 64) / cell),
      Math.floor((ctx.canvas.height - f + 64) / cell),
    ]
    for (let j = first[1]; j <= last[1]; j++)
      for (let i = first[0]; i <= last[0]; i++) {
        const [x, y] = [i * cell, j * cell]
        const key = i + ',' + j
        const seen =
          x + cell > -e && x < ctx.canvas.width - e && y + cell > -f && y < ctx.canvas.height - f
        if (!pieces.has(key) && (seen || spare-- > 0)) pieces.set(key, piece(paint, line, x, y))
        const image = pieces.get(key)
        if (image && seen) ctx.drawImage(image, x, y)
      }
  }
}

// How far around the line its drawing may reach.
const [aside, over] = [70, 200]

function piece(paint, line, x, y) {
  let from = Infinity
  let to = -Infinity
  for (let i = 0; i < line.xs.length; i++) {
    const [px, py] = [line.xs[i], line.ys[i]]
    // Props and posts may stand far below what they hold.
    if (px < x - aside || px > x + cell + aside || py < y - 330 || py > y + cell + over) continue
    from = Math.min(from, i * 4)
    to = Math.max(to, i * 4)
  }
  if (from > to) return null
  const image = canvas(cell, cell)
  const ctx = image.getContext('2d')
  ctx.translate(-x, -y)
  paint(brush(ctx, 5000 + Math.abs(x * 3 + y * 7)), from, Math.min(line.length, to), x, y)
  return image
}

// Which parts of the line lead through rock, four pixels at a time.
function bored(it, w) {
  const { xs, ys } = it.line
  const { bore, art } = it
  return Uint8Array.from(xs, (x, i) => {
    const y = ys[i] - art.bore.h / 2
    return Number(typeof bore === 'function' ? bore(x, y) : !openAt(w, x, y))
  })
}

// Places along the dug parts at a regular distance, never close to a mouth.
function spread(it, holes, every, clear) {
  const list = []
  const reach = Math.round(clear / 4)
  for (let s = every / 2; s < it.line.length; s += every) {
    const i = Math.round(s / 4)
    if (holes[i] && holes[i - reach] && holes[i + reach]) list.push(s)
  }
  return list
}

// Where a shaft goes down through a floor there is a trapdoor, so the floor stays whole.
function hatches(it, w) {
  const { xs, ys } = it.line
  const list = []
  for (let i = 1; i < xs.length; i++) {
    const { ty } = it.line.at(i * 4)
    if (Math.abs(ty) < 0.7) continue
    const [high, low] = ys[i] > ys[i - 1] ? [i - 1, i] : [i, i - 1]
    if (!openAt(w, Math.round(xs[high]), Math.round(ys[high]) - 1)) continue
    if (openAt(w, Math.round(xs[low]), Math.round(ys[low]))) continue
    // Only where it really goes on down, not where it stands on the floor.
    const deeper = i + (low - high) * 6
    if (!(ys[deeper] > ys[low]) || openAt(w, Math.round(xs[deeper]), Math.round(ys[deeper]))) continue
    const y = surfaceFrom(w, xs[high], ys[high] - 1, 8) ?? Math.round(ys[high])
    list.push({ s: i * 4, x: Math.round(xs[i]), y, open: 0 })
  }
  return list
}

// Cuts the way out of the rock in the land's own colours: a lit floor, a dark
// roof, and the wall behind that every room here has.
function dig(ctx, it, w, size, holes, doors, from, to, x0, y0) {
  const { line } = it
  const [left, top] = [x0 - margin, y0 - margin]
  // Where it ends in the middle of the rock its roof comes down in a curve.
  const vault = (s) => {
    const rest = s < line.length / 2 ? s : line.length - s
    if (rest > size.w / 2 || !holes[s < line.length / 2 ? 0 : holes.length - 1]) return 1
    return Math.sqrt(1 - (1 - (2 * rest) / size.w) ** 2)
  }
  let any = false
  kindOf.fill(rock)
  room.fill(0)
  for (let s = from; s <= to; s += 1) {
    if (
      !holes[Math.round(s / 4)] &&
      !holes[Math.round((s + 12) / 4)] &&
      !holes[Math.round((s - 12) / 4)]
    )
      continue
    const at = line.at(s)
    const wave = 2 * Math.sin(s * 0.043) + 1.5 * Math.sin(s * 0.117 + 1)
    const half = size.w / 2 + (Math.abs(at.ty) > 0.5 ? wave * 0.6 : 0)
    const a = Math.round(at.x + size.x - half) - left
    const z = Math.round(at.x + size.x + half) - left
    const roof = Math.round(at.y - (size.h + wave) * vault(s)) - top
    const floor = Math.round(at.y) - top
    // `room` marks what lies close enough to need a colour at all.
    stamp(room, a - 19, roof - 34, z + 19, floor + 19, 1)
    stamp(kindOf, a, roof, z, floor, way)
    any = true
  }
  if (!any) return
  for (let i = 0; i < count; i++) {
    if (!room[i]) continue
    const [x, y] = [left + (i % wide), top + Math.floor(i / wide)]
    if (openAt(w, x, y)) kindOf[i] = open
  }
  measure()
  const image = ctx.createImageData(cell, cell)
  const out = new Uint32Array(image.data.buffer)
  const { look } = it.land
  // Between two lands it is dug through whatever rock goes on there, and into its own where that has crumbled away.
  const pieces = [...w.lands.values()]
    .filter((land) => land.sheet)
    .sort((a, b) => Number(a === it.land) - Number(b === it.land))
    .flatMap((land) => fringeOf(land).map((piece) => [land, piece]))
  // Not where a trapdoor closes it already.
  const hinged = (px, py) =>
    doors.some((one) => Math.abs(px - one.x - size.x) <= size.w / 2 + 2 && Math.abs(py - one.y) < 12)
  for (let y = 0; y < cell; y++)
    for (let x = 0; x < cell; x++) {
      const i = (y + margin) * wide + x + margin
      if (!room[i] || kindOf[i] === open) continue
      const [wx, wy] = [x0 + x, y0 + y]
      const inside = kindOf[i] === way
      if (!inside && Math.min(above[i], below[i], beside[i]) > reach) continue
      // Over the way the floor keeps its own grass and stones.
      if (!inside && above[i] < 12 && kindOf[i - (above[i] + 1) * wide] === open) continue
      const within = w.plane.landAt(wx, wy)
      // Nor where the floor of a land has a hole at its very bottom: there she falls through.
      const hole = !within && w.plane.landAt(wx, wy - planks.length)
      const deep = inside && !hole && !hinged(wx, wy) ? boardAt(i) : -1
      if (deep >= 0) {
        out[y * cell + x] = wx % 13 ? planks[deep] : planks.at(-1)
        continue
      }
      const past = !size.look && !within ? goingOn(pieces, wx, wy) : null
      const near = size.look ? null : (within ?? past)
      const like = near && seeming(near, wx, wy)
      const here = size.look ?? like?.look ?? look
      out[y * cell + x] = inside
        ? ((past && past === like ? wallPast(past, wx, wy) : null) ?? here?.back ?? clay).tone(
            wx,
            wy,
            Math.min(above[i], below[i], beside[i]) * 1.5,
          )
        : natural(here).tone(wx, wy, above[i], below[i], beside[i])
    }
  ctx.putImageData(image, 0, 0)
}

// How deep in the boards a pixel of the way lies, right below a floor it cut through, or -1.
function boardAt(i) {
  for (let n = 0; n < planks.length; n++) {
    const kind = kindOf[i - (n + 1) * wide]
    if (kind !== way) return kind === open ? n : -1
  }
  return -1
}

const natural = (look) => {
  const first = look?.materials?.[1]
  return first?.soft ? first : soil
}

function stamp(list, a, top, z, bottom, value) {
  const [l, r] = [Math.max(0, a), Math.min(wide, z)]
  if (l >= r) return
  for (let y = Math.max(0, top); y < Math.min(wide, bottom); y++)
    list.fill(value, y * wide + l, y * wide + r)
}

// The distance to the other side, for rock and for open space alike.
function measure() {
  const solid = (i) => kindOf[i] === rock
  for (let x = 0; x < wide; x++) {
    let n = 60
    for (let i = x; i < count; i += wide) {
      n = i >= wide && solid(i) === solid(i - wide) ? Math.min(60, n + 1) : i < wide ? 60 : 0
      above[i] = n
    }
    for (let i = count - wide + x; i >= 0; i -= wide) {
      n =
        i + wide < count && solid(i) === solid(i + wide)
          ? Math.min(60, n + 1)
          : i + wide >= count
            ? 60
            : 0
      below[i] = n
    }
  }
  for (let y = 0; y < count; y += wide) {
    let n = 60
    for (let i = y; i < y + wide; i++) {
      n = i > y && solid(i) === solid(i - 1) ? Math.min(60, n + 1) : i === y ? 60 : 0
      beside[i] = n
    }
    for (let i = y + wide - 1; i >= y; i--) {
      n =
        i < y + wide - 1 && solid(i) === solid(i + 1) ? Math.min(60, n + 1) : i === y + wide - 1 ? 60 : 0
      beside[i] = Math.min(beside[i], n)
    }
  }
  round()
}

// Off a corner of the way nothing open lies straight above, below or beside, yet it is near.
function round() {
  const bare = (i) => kindOf[i] === rock && Math.min(above[i], below[i], beside[i]) > reach
  const across = (i, by) => {
    const near = Math.min(above[i + by], below[i + by])
    return near > reach ? 60 : near
  }
  for (let i = 0; i < count; i++) {
    if (!room[i] || !bare(i)) continue
    const x = i % wide
    let least = 60
    for (let n = 1; n <= reach; n++) {
      if (x >= n) least = Math.min(least, Math.hypot(n, across(i, -n)))
      if (x + n < wide) least = Math.min(least, Math.hypot(n, across(i, n)))
    }
    corner[i] = Math.min(60, Math.round(least))
  }
  for (let i = 0; i < count; i++) if (corner[i]) beside[i] = corner[i]
  corner.fill(0)
}

// Timber holds the roof up, and the wall keeps what was lost in it.
function props(b, it, w, holes, size, from, to) {
  for (const s of spread(it, holes, frameEvery, 30)) {
    if (s < from - 40 || s > to + 40) continue
    const at = it.line.at(s)
    const [x, y] = [Math.round(at.x + size.x), Math.round(at.y)]
    const closed = !openAt(w, x, y - size.h - 8) && !openAt(w, x, y + 4)
    if (Math.abs(at.ty) > 0.7) {
      if (!it.art.bare) frame(b, x, y, size.w, true)
    } else if (closed && !it.art.bare) frame(b, x, y, size.h, false)
    const pick = speck(x, y, 77)
    const beyond = Math.round((s + frameEvery / 2) / 4)
    if (pick < 0.55 && holes[beyond - 4] && holes[beyond + 4]) {
      const next = it.line.at(s + frameEvery / 2)
      const steep = Math.abs(next.ty) > 0.7
      curio(
        b,
        next.x + size.x + (steep ? size.w * (pick < 0.27 ? -0.25 : 0.25) : 0),
        next.y - (steep ? 6 : 12),
        pick / 0.55,
      )
    }
  }
}
