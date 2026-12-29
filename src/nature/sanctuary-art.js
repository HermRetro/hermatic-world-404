import { tide, tideLife, spring, springLife } from '../trails/hollow/details/water.js'
import { glade, gladeLife, den, denLife } from '../trails/hollow/details/woodland.js'
import { dial, dialLife, prism, prismLife, orbit, orbitLife } from '../trails/hollow/details/sky.js'
import { rim } from '../trails/hollow/details/craft.js'
import { ink, peach, rose } from '../art/brush.js'
import { experiment } from './trial-art.js'
import { emblem } from './emblems.js'
import { star } from '../interiors/details.js'
import { emit } from '../lighting/lights.js'

const S = Math.sin,
  C = Math.cos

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

const reaches = { tide: {}, spring: { left: -42 } }

export function sanctuary(b, place) {
  // Ground goes on past both sides of the widest picture. Planks end over their water, but the rock around the
  // way out needs them beneath its whole base.
  const [low, high] = place.floors
  const ground = { ...low, ...(reaches[place.kind] ?? { left: -180, right: 880 }) }
  rooms[place.kind][0](b, { ...place, floors: [ground, high] })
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
  emblem(b, kind, x, y, color, lit)
  if (!lit) experiment(b, g.room, t)
  emit(b.ctx, x, y, lit ? 106 : 51, rgb, lit ? 1.7 : 0.81)
  if (lit) {
    b.d(color, x - 2, y + 21, 5, 18)
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + t * 0.7
      star(b, x + C(a) * 23, y + S(a) * 21, 1, color)
    }
  }
}
