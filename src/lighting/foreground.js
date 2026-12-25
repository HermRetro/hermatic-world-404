import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { floorAt, regions, regionAt, left, right } from '../trails/atlas.js'
import { places } from '../lands/road/blocks/places.js'
import { approach } from '../trails/scenery/clearings.js'
import { pressed, wearOf } from '../trails/scenery/grass.js'
import { brush, ink } from '../art/brush.js'
import { noise } from './air.js'
import { east, west, basin, pool } from '../trails/regions/lantern-hollow.js'

const S = Math.sin
// The native canvas crosses the script boundary on every brush stroke.
// Reuse a small ring of wind poses there, keeping the original continuous
// animation on the browser canvas. Camera position and fading stay live.
function plant(draw, width, height, limit) {
  const cache = new Map()
  const cx = width / 2
  const base = height - 8
  return (b, x, y, size, tint, wind) => {
    if (!b.ctx.canvas?.dispose) return draw(b, x, y, size, tint, wind)
    const shift = Math.round(wind * 2)
    const key = size + '/' + Number(tint) + '/' + shift
    let image = cache.get(key)
    if (!image) {
      if (cache.size === limit) {
        const oldest = cache.keys().next().value
        image = cache.get(oldest)
        cache.delete(oldest)
        image.getContext('2d').clearRect(0, 0, width, height)
      } else image = canvas(width, height)
      draw(brush(image.getContext('2d')), cx, base, size, tint, shift / 2)
      cache.set(key, image)
    }
    b.ctx.drawImage(image, Math.round(x) - cx, Math.round(y) - base)
  }
}

const fronds = plant(drawFern, 100, 36, 96)
const pine = plant(drawTree, 88, 172, 24)

function fern(b, x, y, size, t, blue, bend = 0) {
  fronds(b, x, y, size, blue, S(t * 1.6 + size) * 1.4 + bend)
}

function drawFern(b, x, y, size, blue, wind) {
  for (let i = -3; i <= 3; i++) {
    const dx = i * size * 0.36 + wind
    const h = size * (1 - Math.abs(i) * 0.16)
    b.line(ink, x, y, x + dx, y - h, 2)
    b.line(blue ? '#337286' : '#3a6262', x, y - 1, x + dx, y - h - 1)
    for (let j = 1; j <= 3; j++) {
      const a = x + (dx * j) / 4,
        v = y - (h * j) / 4
      b.d(blue ? '#30576c' : '#264657', a - 3, v, 7, 2)
      b.d(blue ? '#5fbab5' : '#6b9473', a - 3, v, 2)
    }
  }
}

function tree(b, x, y, h, t, snow, gust) {
  pine(b, x, y, h, snow, 2.5 * S(h + t * 0.87) + gust * 3)
}

function drawTree(b, x, y, h, snow, wind) {
  const { d } = b
  d('#0d142b', x - 3, y - h, 7, h + 6)
  d('#292340', x + 1, y - h, 2, h + 4)
  for (const sign of [-1, 1]) {
    b.line('#10172d', x, y - 9, x + sign * 12, y - 2, 3)
    b.line('#292340', x, y - 8, x + sign * 11, y - 2)
  }
  for (let j = 0; j < 7; j++) {
    const width = 8 + 3 * j
    const top = y - h + (j * (h - 37)) / 7
    for (let k = 0; k < 24; k++) {
      const w = Math.round(width * (k / 24) ** 1.4 + noise(k + 17 * j) * 2)
      const u = x - w + wind * (1 - j * 0.13)
      d('#10172d', u, top + k, w * 2 + 1, 2)
      if (k % 4 === 0 && k > 3) d(snow ? '#7e99bf' : '#3f5067', u + w * 2 - 2, top + k, 3, 1)
      if (k > 16) d('#16213a', u + 3, top + k, w * 0.7, 1)
    }
  }
}

// Tall silhouettes frame clearings. Keep the approaches to the doors, the
// race loft, the greenhouse pipe and the moving freight car in clear view.
export const foregroundPines = [
  [-2430, 113],
  [-758, 131],
  [-462, 105 + noise(-8) * 52],
  [6271, 118],
  [7034, 102],
  [7150, 129],
  [7677, 116],
]

function trees(ctx, b, { ox, oy, W, H, t, hero, g }, clearing) {
  for (const [u, h] of foregroundPines) {
    const x = u - ox
    if (x < -35 || x > W + 35) continue
    const y = floorAt(u) - oy
    if (y <= 0 || y >= H + h + 8) continue
    // A small cut stump tells where the timber for the seat came from.
    if (clearing?.(u)) {
      b.d(ink, x - 7, y - 4, 15, 9)
      b.d('#693945', x - 6, y - 3, 13, 7)
      b.d('#c57754', x - 5, y - 3, 11, 3)
      b.d('#f7b372', x - 3, y - 2, 6)
      continue
    }
    const i = regionAt(u)
    if (hero && hero.y <= y + 34 && hero.y > y - h)
      ctx.globalAlpha = Math.max(0.25, Math.min(1, Math.abs(x - hero.x) / 32))
    tree(b, x, y + 4, h, t, regions[i].terrain === 'snow', g.world.zones[i].wind)
    ctx.globalAlpha = 1
  }
}

// Keep the fronds below Nell's thread. After the obstacle is cleared
// the plants can grow back to their usual height.
const detours = Object.entries(places).map(
  ([
    id,
    {
      round: [a, b],
    },
  ]) => ({
    left: Math.min(a, b) - 18,
    right: Math.max(a, b) + 18,
    key: 'road/' + id,
  }),
)

export function foreground(ctx, scene) {
  const { ox, oy, W, H, t, hero, room } = scene
  if (room) return
  const b = brush(ctx)
  const clearing = scene.g.wild?.lands?.get('road')?.state.clearing
  const wear = wearOf(scene.g)
  trees(ctx, b, scene, clearing)
  for (let i = Math.floor((ox - 40) / 61); i * 61 < ox + W + 35; i++) {
    const u = i * 61 + Math.round(noise(i * 23) * 28),
      x = u - ox
    // Past its ends the old road has no ground for anything to grow on.
    if (u < left || u > right) continue
    const y = floorAt(u) - oy
    const type = regions[regionAt(u)].terrain
    const c = scene.g.world.zones[regionAt(u)]
    let bend = c.wind * 2
    for (const a of scene.g.world.animals[regionAt(u)]) {
      if (a.mode !== 'sleep' && Math.abs(a.x - u) < 16 && Math.abs(a.y - oy - y) < 20) bend += a.dir * 3
    }
    const forest = type === 'forest'
    const near = hero && Math.abs(x - hero.x) < 32 && hero.y <= y + 34 && hero.y > y - 158
    if (y > 0 && y < H + 178 && !approach(u)) {
      if (forest || type === 'cave' || (u > 416 && u < 808)) {
        const trimmed =
          clearing?.(u) ||
          detours.some((d) => u >= d.left && u <= d.right && !scene.g.wild?.found?.has(d.key))
        fern(
          b,
          x,
          y + 4,
          trimmed ? 6 : 12 + Math.floor(noise(i + 9) * 12) - 3 * pressed(wear, u),
          t,
          type === 'cave',
          bend + (near ? (x - hero.x) * 0.25 : 0),
        )
      }
    }
    if (u < west.left || u > east.right) continue
    for (const floor of [east, west, basin]) {
      if (u < floor.left || u > floor.right || (floor === basin && u >= pool.left && u <= pool.right))
        continue
      const v = floor.surface(u) - oy
      if (v < 0 || v > H + 26) continue
      const h = 6 + Math.round(noise(i * 16) * 10)
      if (i % 3 === 0) fern(b, x, v + 4, h + 3, t, true)
      else {
        b.d('#3c6275', x - 1, v - h, 3, h + 5)
        b.disk('#1c4859', x, v - h, h / 2, 4)
        b.disk('#47999b', x, v - h - 1, h / 2, 2)
        b.d('#96efd7', x - 2, v - h - 3, 4)
      }
    }
  }
}
