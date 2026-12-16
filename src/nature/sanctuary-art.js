import { tide, tideLife, spring, springLife } from '../hollow/details/water.js'
import { glade, gladeLife, den, denLife } from '../hollow/details/woodland.js'
import { dial, dialLife, prism, prismLife, orbit, orbitLife } from '../hollow/details/sky.js'
import { rim } from '../hollow/details/craft.js'
import { exterior } from '../interiors/exteriors.js'
import { east } from '../regions/lantern-hollow.js'
import { forecastAt } from './simulation.js'
import { ink, cream, peach, rose, violet, brush } from '../brush.js'
import { star } from '../interiors/details.js'
import { shard, fireflies } from '../interiors/rooms/trail-art.js'
import { emit } from '../lighting/lights.js'
import { thresholds, revealed, nearbySecret } from './secrets.js'
import { floorAt } from '../atlas.js'

const S = Math.sin,
  C = Math.cos
export function hiddenDoors(ctx, g, t, ox, oy, W, marker) {
  const b = brush(ctx),
    { d, disk, line } = b
  const near = nearbySecret(g)
  for (const gate of thresholds) {
    const { place, outside, altitude } = gate
    const { kind, color } = place
    const x = outside - ox,
      y = altitude - oy
    if (x < -130 || x > W + 130 || y < 0 || y > ctx.canvas.height + 114) continue
    const active = revealed(g, place)
    if (kind === 'tide') {
      if (!active) continue
      for (let i = -3; i <= 3; i++) {
        const u = x + i * 18,
          v = 273 - oy + S(i + t) * 2
        disk('#46557e', u, v, 8, 3)
        d(color, u - 6, v - 2, 12, 1)
      }
      for (let j = 0; j < 31; j++) {
        const a = (Math.PI * j) / 30
        d(color, x + 23 * C(a), y - 7 - 47 * S(a), 2, 2)
      }
    } else if (kind === 'spring') {
      const water = Math.round(forecastAt(g.world, outside).wet * 28)
      for (let i = -2; i <= 2; i++) {
        const u = x + i * 10
        const base = Math.round(east.surface(outside + i * 10 + 5)) - oy
        const top = base - 32
        for (let j = 0; j < 10; j++) {
          const floor = Math.round(east.surface(outside + i * 10 + j)) - oy
          d('#1d3650', u + j, top, 1, floor - top)
          if (water) d('#398798', u + j, base - water, 1, Math.max(0, floor - base + water))
        }
        d('#6296a0', u, base - 33, 9, 3)
      }
    } else if (kind === 'glade') {
      if (active) for (let j = -2; j <= 2; j++) fireflies(b, x + j * 44, y - 21 + 7 * S(j), t + j, 9, 27)
    } else if (kind === 'den') {
      if (active)
        for (let j = -7; j <= 7; j++) {
          const v = floorAt(outside + j * 13) - oy
          d('#76809f', x + j * 13, v - 2, 5, 2)
          d('#b4cfeb', x + j * 13 + 4, v - 4, 2, 2)
        }
    } else if (kind === 'prism') {
      for (const i of [-1, 1]) shard(b, x + i * 22, floorAt(outside + i * 22) - oy, 38, active, i * 8)
    } else if (kind === 'dial') {
      // A stone dial beside the arch, with its own footing on the slope.
      const u = x + 34,
        v = floorAt(outside + 34) - oy - 55
      for (let i = -6; i <= 6; i++) {
        const base = floorAt(outside + 34 + i) - oy
        d(ink, u + i, v + 47, 1, base - v - 47)
      }
      d(violet, u - 3, v + 3, 7, 45)
      d(rose, u - 2, v + 4, 2, 44)
      d(rose, u - 6, v + 47, 13, 2)
      disk(ink, u, v, 10)
      disk(rose, u, v, 8)
      disk(violet, u, v, 6)
      for (let i = 0; i < 12; i++)
        d(peach, u + Math.round(C((i * Math.PI) / 6) * 7), v + Math.round(S((i * Math.PI) / 6) * 7))
      line(active ? cream : peach, u, v, u - 3, v - 5, 2)
      disk(active ? cream : rose, u, v, 2)
    } else {
      for (let i = 0; i < 9; i++)
        star(b, x + 29 * C(i * 0.7), y - 39 + 25 * S(i * 0.7), 1, active ? color : violet)
    }
    if (!active) continue
    if (kind !== 'tide') exterior(ctx, gate, ox, oy)
    const lit = g.discoveries.has(place.id + ':lit')
    star(b, x, y - 28, lit ? 6 : 3, lit ? cream : color)
    emit(ctx, x, y - 27, 57, parseInt(color.slice(1), 16), lit ? 1.4 : 0.85)
    if (g.trail === place.trail && !g.hero.climbing) marker(b, x, y - 73, t, gate === near)
  }
}

// The room renderer keeps the current cutaway. Leave lights and moving parts
// out of that layer so a newly awakened sanctuary responds on the same frame.
const rooms = {
  tide: [tide, tideLife],
  glade: [glade, gladeLife],
  spring: [spring, springLife],
  dial: [dial, dialLife],
  prism: [prism, prismLife],
  den: [den, denLife],
  orbit: [orbit, orbitLife],
}

export function sanctuary(b, place) {
  rooms[place.kind][0](b, place)
  const { d, disk } = b
  const { x, floor } = place.devices[0],
    y = floor.y
  d(ink, x - 14, y - 27, 29, 27)
  d('#633a51', x - 11, y - 24, 23, 22)
  d(rose, x - 10, y - 22, 4, 19)
  for (const a of [y - 29, y - 6]) {
    d(ink, x - 19, a, 39, 6)
    d(rose, x - 18, a + 1, 37, 4)
    d(peach, x - 17, a + 1, 34)
  }
  disk(ink, x, y - 46, 18)
  rim(b, x, y - 46, 17, rose, 3)
  rim(b, x, y - 46, 14, place.color)
  for (const side of [-1, 1]) d(peach, x + side * 17 - 2, y - 49, 5, 7)
}

export function sanctuaryLife(b, g, t) {
  const { kind, devices, color } = g.room.place
  const { x, unlock, floor } = devices[0],
    y = floor.y - 46
  const lit = g.discoveries.has(unlock)
  rooms[kind][1](b, t, lit, g)
  const rgb = parseInt(color.slice(1), 16)
  star(b, x, y, lit ? 9 : 5, lit ? cream : color)
  emit(b.ctx, x, y, lit ? 106 : 51, rgb, lit ? 1.7 : 0.81)
  if (lit) {
    b.d(color, x - 2, y + 21, 5, 18)
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + t * 0.7
      star(b, x + C(a) * 23, y + S(a) * 21, 1, color)
    }
  }
}
