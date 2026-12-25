import { exterior } from '../interiors/exteriors.js'
import { east } from '../trails/regions/lantern-hollow.js'
import { forecastAt } from './simulation.js'
import { ink, cream, peach, brush } from '../art/brush.js'
import { emblem } from './emblems.js'
import { star } from '../interiors/details.js'
import { shard, fireflies } from '../interiors/rooms/trail-art.js'
import { emit } from '../lighting/lights.js'
import { thresholds, revealed } from './secrets.js'
import { floorAt } from '../trails/atlas.js'

const S = Math.sin,
  C = Math.cos
export function hiddenDoors(ctx, g, t, ox, oy, W) {
  const b = brush(ctx)
  const { d, disk, line } = b
  for (const gate of thresholds) {
    const { place, outside, altitude } = gate
    const { kind, color } = place
    const x = outside - ox,
      y = Math.round(altitude) - oy
    if (x < -110 || x > W + 110 || y < -32 || y > ctx.canvas.height + 151) continue
    const active = revealed(g, place)
    if (kind === 'tide') {
      // At moonrise the far edge of the bridge reflects a path down to the pool.
      if (!active) continue
      for (let i = 0; i < 12; i++) {
        const u = x + Math.round(3 * S(t + i * 1.7))
        const v = y + 4 + i * 3
        const w = 4 + i + Math.round(2 * S(t * 1.8 + i))
        d(i % 3 ? '#74a9bf' : color, u - w, v, w * 2, (i % 2) + 1)
      }
      for (let i = -2; i <= 2; i++) {
        const v = y + 4 + Math.abs(i) * 5
        disk('#354367', x + i * 16, v, 7, 3)
        d(color, x + i * 16 - 5, v - 2, 10)
      }
    } else {
      exterior(ctx, gate, ox, oy, active)
      if (kind === 'spring') {
        const wet = forecastAt(g.world, outside).wet
        for (let i = 0; i < 5; i++) {
          const u = x - 36 + i * 4
          const v = Math.round(east.surface(outside - 36 + i * 4)) - oy
          const h = 15 + i * 3
          d('#245064', u, v - h, 3, h)
          if (wet) d('#75c6c2', u, v - h + ((t * 24 + i * 9) % (h - 4)), 1, 4)
        }
      } else if (kind === 'prism') {
        for (const i of [-1, 1]) {
          const u = outside + i * 36
          shard(b, u - ox, floorAt(u) - oy, i < 0 ? 49 : 33, active, i * 8)
        }
      } else if (kind === 'dial') {
        // Sundial carved into the sunward slab, flush with its face.
        const u = x - 34,
          v = y - 31
        disk(ink, u, v, 11)
        disk('#9c6058', u, v, 9)
        disk('#583848', u, v, 7)
        for (let i = 0; i <= 6; i++) d(peach, u + C((i * Math.PI) / 6) * 8, v - S((i * Math.PI) / 6) * 8)
        line(active ? cream : peach, u, v, u - 3, v - 5, 2)
      }
      if (!active) continue
      if (kind === 'glade') fireflies(b, x, y - 25, t, 10, 38)
      if (kind === 'orbit')
        for (const [a, h] of [
          [-28, 31],
          [-9, 62],
          [18, 51],
        ])
          star(b, x + a, y - h, 1, color)
    }
    const lit = g.discoveries.has(place.id + ':lit')
    // Tie the moon to the bridge rope. The tarpaulin can cover the reflection.
    const center = kind === 'tide' ? (lit ? y - 11 : y + 14) : y - 21
    if (lit && kind === 'tide') {
      d(peach, x - 2, y - 23, 5, 4)
      disk(color, x, center, 11)
    }
    if (lit) emblem(b, kind, x, center, color, true)
    emit(ctx, x, center, 52, parseInt(color.slice(1), 16), lit ? 1.2 : 0.65)
  }
}
