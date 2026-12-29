import { linksIn } from './mechanisms.js'
import { ladderCamera, ladderX } from '../scene/camera.js'
import { marker, touch } from './trail.js'
import { sanctuary, sanctuaryLife } from '../nature/sanctuary-art.js'
import { clamp, lerp } from '@hermretro/hermatic-engine/core/math'
import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink, cream } from '../art/brush.js'
import { fixture, open } from './places.js'
import { arch, staircase, stonePassage, threshold } from './details.js'
import { cleft, outcrop } from './recess.js'
import { windowViews } from './windows.js'
import { buildings, buildingLife } from './buildings.js'
import { forest, forestLife, caverns, lakeLife } from './wilds.js'
import { ruins, ruinsLife } from './ruins.js'
import { pack } from '../stream/library.js'
import { observatory, observatoryLife, lens } from './observatory.js'

const R = Math.round,
  S = Math.sin
const bonus = [sanctuary, sanctuaryLife]
const artists = {
  cabin: [buildings, buildingLife],
  mill: [buildings, buildingLife],
  pines: [forest, forestLife],
  ruins: [ruins, ruinsLife],
  caverns: [caverns, lakeLife],
  observatory: [observatory, observatoryLife],
}

// Keep only the current cutaway. Furniture and masonry never need repainting per frame.
let interior
function build(place, night) {
  const layer = canvas(1040, 850),
    ctx = layer.getContext('2d')
  ctx.translate(180, 400)
  const windows = windowViews(ctx)
  const b = { ...brush(ctx), view: windows.capture }
  const artist = place.kind ? bonus : artists[place.id]
  artist[0](b, place, night)
  for (const gate of place.doors) {
    const {
      x,
      floor: { y },
    } = gate
    // The pool room paints its own pagoda door.
    if (place.kind === 'tide') continue
    if (place.kind) {
      ctx.save()
      ctx.beginPath()
      ctx.rect(x - 105, y - 150, 211, 150)
      ctx.clip()
      outcrop(b, x, () => y, place.kind, true)
      ctx.restore()
    } else if (place.id === 'caverns') cleft(b, x, y, place.id)
    else if (gate.needs) stonePassage(b, x, y)
    else if (place.id === 'mill' || place.id === 'cabin' || place.id === 'observatory')
      arch(b, x, y, place.id === 'observatory')
  }
  return { layer, place, night, artist, windows }
}
export function followRoom(view, g, dt, layout, reduce) {
  const { W, H } = layout,
    h = g.hero
  const snap = view.warp !== g.warp || reduce
  const blend = snap ? 1 : 1 - Math.exp(-dt * 12)
  const decks = g.room.place.floors
  const left = Math.min(...decks.map((f) => f.left)) - 38
  const right = Math.max(...decks.map((f) => f.right)) + 38
  const target =
    W > right - left
      ? (left + right - W) / 2
      : clamp(h.x - W / 2 + (reduce ? 0 : h.vx * 0.1), left, right - W)
  view.x = clamp(lerp(view.x, target, blend), h.x - W + 28, h.x - 28)
  view.y = h.ladderStart
    ? ladderCamera(h, H * 0.69, reduce)
    : lerp(view.y, h.lastFloor - H * 0.69, blend)
  view.warp = g.warp
}
export function paintInterior(ctx, view, g, layout, t) {
  const { W, H, night } = layout
  const { place, scope } = g.room
  const b = brush(ctx)
  const lands = g.wild && pack('lands')
  if (scope !== null) {
    if (!scope.look) lens(ctx, b, layout, g, t)
    else lands?.nearView(b, g, layout, t)
    if (!touch.matches) marker(b, R(W / 2) + 59, R(H * 0.79) + 17, 0, true)
    return
  }
  const ox = R(view.x),
    oy = R(view.y)
  if (interior?.place !== place || interior.night !== night) interior = build(place, night)
  const { d } = b
  if (place.kind || place.id === 'caverns' || place.id === 'ruins') d(ink, 0, 0, W, H)
  else {
    d(night ? '#10173565' : '#1711304a', 0, 0, W, H)
    for (let i = 0; i < 90; i++) {
      const a = (i * 47 - ox * 0.34 + W * 4) % W
      d(S(t + i) > 0.6 ? cream : '#baa5a9', a, (i * 79) % H, 1)
    }
  }
  ctx.save()
  ctx.translate(-ox, -oy)
  if (place.id !== 'caverns') d(ink, ox, 0, W, 600)
  interior.windows.paint(b, g, t, ox, oy, W, H)
  ctx.drawImage(interior.layer, -180, -400)
  interior.artist[1](b, g, t)
  if (place.id === 'cabin') lands?.cabinWalls(b, g, t)
  for (const gate of place.doors) {
    if (open(g, gate)) threshold(b, gate.x, gate.floor.y)
  }
  for (const link of linksIn(g.room)) {
    if (open(g, link)) staircase(b, link)
    else {
      const y = link.top.y + 16
      d(ink, ox, y, W, 450)
      // A dark foundation hides unexplored rooms behind the wall.
      for (let i = 0; i < 6; i++)
        for (let j = -1; j < W / 24; j++) {
          const x = ox - (ox % 24) + j * 24 + (i % 2) * 12
          d(i < 2 ? '#24213b' : i < 4 ? '#1c1c36' : '#151931', x, y + i * 11, 23, 10)
        }
      if (place.id === 'cabin' || place.id === 'ruins')
        for (const x of [47, 58, 284, 307, 444]) b.hanging(x, y, 6 + ((x * 13) % 19))
    }
  }
  const cast = g.room.cast
  if (cast && g.world.ticks - cast.tick < 35) {
    const { x, y, tool, hit } = cast
    const c = hit ? cream : '#9284a6'
    const h = g.hero
    if (tool === 'bobbin') b.line(c, h.x + h.dir * 7, h.y - 19, x, y)
    else for (const dy of [-3, 0, 3]) b.line(c, h.x + h.dir * 7, h.y - 19, x, y + dy)
    b.disk(ink, x, y, 4)
    b.disk(c, x, y, 3)
  }
  const target = fixture(g)
  if (target && !g.hero.climbing) {
    const height = target.dial !== undefined ? 86 : place.kind && target.unlock ? 80 : 69
    marker(b, target.x, g.room.floor.y - height, t, true)
  }
  ctx.restore()
  return { x: R(ladderX(g.hero, !t)) - ox, y: R(g.hero.y) - oy }
}
