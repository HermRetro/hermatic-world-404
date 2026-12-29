import { exterior } from './exteriors.js'
import { hiddenDoors } from '../nature/hidden-doors.js'
import { brush, ink, peach, cream, pointer } from '../art/brush.js'
import { floorAt } from '../trails/atlas.js'
import { entrance, entrances, open } from './places.js'
import { glow, lamp, threshold } from './details.js'
import { fireflies, shard } from './rooms/trail-art.js'
export const touch = globalThis.matchMedia?.('(any-pointer: coarse)') ?? { matches: false }
const R = Math.round,
  S = Math.sin
export function marker(b, x, y, t, active, opening = false) {
  if (!active && !opening) return
  const { d } = b
  y += R(1.5 * S(t * 3))
  if (!active || touch.matches) return pointer(b, x, y, active ? cream : peach)
  d(ink, x - 9, y - 10, 19, 21)
  d(peach, x - 8, y - 9, 17, 18)
  d(ink, x - 7, y - 8, 15, 16)
  d(cream, x - 4, y - 5, 2, 11)
  for (const j of [-5, 0, 4]) d(cream, x - 3, y + j, 7, 2)
}

// At the pool the highest note of the singing bridge rises above the other door signs.
const over = (gate) => Math.round(gate.altitude) - (gate.place.kind === 'tide' ? 104 : gate.place.id==='ruins'?96:76)

export function trailDoors(ctx, g, t, ox, oy, W) {
  hiddenDoors(ctx, g, t, ox, oy, W)
  const nearby = !g.wild && entrance(g)
  for (const gate of entrances) {
    const x = gate.outside - ox,
      y = Math.round(gate.altitude) - oy
    if (x < -130 || x > W + 134 || (gate.site && (y < -32 || y > ctx.canvas.height + 151))) continue
    const b = brush(ctx, gate.outside + 5000)
    const id = gate.place.id
    // The cabin is already painted into the lake panorama.
    const active = open(g, gate)
    if (id !== 'cabin') exterior(ctx, gate, ox, oy, active)
    if (active) threshold(b, x, y, (dx) => floorAt(gate.outside + dx, gate.trail) - oy)
    if (id === 'pines') {
      fireflies(b, x, y - 34, t)
      if (g.discoveries.has('beacon')) lamp(b, x + 36, y - 69, t)
    } else if (id === 'caverns' && !gate.site) {
      for (const side of [-1, 1]) {
        const u = gate.outside + side * 29
        shard(b, u - ox, floorAt(u) - oy, 40, Math.abs(g.hero.x - gate.outside) < 67, side * 9)
      }
      glow(b, x, y - 23, 23, true)
    }
    if (!g.started && id === 'cabin' && gate !== nearby) marker(b, x, y - 76, t, false, true)
  }
  // On a slow connection she can already reach both the cabin and Moonstep Pool.
  if (nearby && !g.hero.climbing) marker(brush(ctx), nearby.outside - ox, over(nearby) - oy, t, true)
}

/** Paint only the place that answers, above any scenery in front of it. */
export function trailSign(b, g, t, { gate, site, device, jetty, lift, rope, tower }) {
  if (gate) marker(b, gate.outside, over(gate), t, true)
  if (device) marker(b, device.goal ? device.x : g.hero.x, g.hero.y - 62, t, true)
  if (jetty) marker(b, jetty, floorAt(jetty) - 66, t, true)
  if (lift) marker(b, lift, g.hero.y - 70, t, true)
  if (rope) marker(b, rope.x, rope.y - 52, t, true)
  if (tower) marker(b, tower.x, tower.y - 59, t, true)
  if (site && g.started && !g.errands.has(site.id))
    marker(b, site.x, floorAt(site.x, g.trail) - (site.rise ?? 54), t, true)
}
