import { marker, touch } from './trail.js'
import { sanctuary, sanctuaryLife } from '../nature/sanctuary-art.js'
import { clamp, lerp } from '@hermretro/hermatic-engine/core/math'
import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink, peach, cream } from '../brush.js'
import { fixture, fixtures, open } from './places.js'
import { arch, glow, lamp, staircase } from './details.js'
import { buildings, buildingLife } from './buildings.js'
import { forest, forestLife, caverns, lakeLife } from './wilds.js'
import { ruins, ruinsLife } from './ruins.js'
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
  const b = brush(ctx)
  const artist = place.kind ? bonus : artists[place.id]
  artist[0](b, place, night)
  for (const gate of place.doors) {
    if (place.id !== 'pines') arch(b, gate.x, gate.floor.y, place.id !== 'cabin' && place.id !== 'mill')
  }
  return { layer, place, night, artist }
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
  view.y = lerp(view.y, h.lastFloor - H * 0.69, blend)
  view.warp = g.warp
}
export function paintInterior(ctx, view, g, layout, t) {
  const { W, H, night } = layout
  const { place, scope } = g.room
  const b = brush(ctx)
  if (scope !== null) {
    lens(ctx, b, layout, g, t)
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
  ctx.drawImage(interior.layer, -180, -400)
  interior.artist[1](b, g, t)
  for (const gate of place.doors) glow(b, gate.x, gate.floor.y - 34, 31)
  for (const link of place.links) {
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
      for (let i = 0; i < 16; i++) b.hanging(24 + i * 36, y, 5 + ((i * 13) % 24))
    }
  }
  for (let i = 0; i < 34; i++) {
    const x = 32 + ((i * 71) % 540) + S(t + i) * 6,
      y = ((i * 31 - t * 5) % 420) - 190
    d('#ffe4ad75', x, y)
  }
  const target = fixture(g)
  if (!g.hero.climbing) {
    for (const p of fixtures(g)) {
      const active = target?.x === p.x
      const y = g.room.floor.y - (active ? 69 : p.label === 'Down' ? 24 : p.label === 'Pull' ? 91 : 80)
      marker(b, p.x, y, t, active)
    }
  }
  ctx.restore()
  return { x: R(g.hero.x) - ox, y: R(g.hero.y) - oy }
}
