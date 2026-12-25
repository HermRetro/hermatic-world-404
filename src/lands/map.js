import { pixels } from '@hermretro/hermatic-engine/core/pixels'
import { ledges, floorAt, regions, camps } from '../trails/atlas.js'
import { floors, chamber } from '../trails/regions/lantern-hollow.js'
import { charted, namesAt, roomOf } from './charted.js'
import { pins } from './pins.js'
import { noticed } from './notices.js'
import { size, wide, tall } from './kit/tiles.js'

// The map she draws herself out of everywhere she has stood: the lands, the old road between them, the
// fires that wait for her, what can be called to a place, and what she has seen and left there.
const night = '#080f28'
const room = { w: wide * size, h: tall * size }

/** Where she is, also while she is inside a house. */
export const herPlace = (g) => (g.room ? { x: g.room.outside, y: g.room.altitude } : g.hero)

/** What a place is called: the land and the room, or the part of the old road she knows there. */
export function placeAt(g, x, y) {
  const names = namesAt(g.wild, x, y)
  if (names.length) return names.join(' · ')
  let best = null
  let gap = 160
  for (const p of ledges) {
    if (!g.seen.has(p.id) || x < p.left - gap || x > p.right + gap) continue
    const away = Math.hypot(Math.max(0, p.left - x, x - p.right), p.y - y)
    if (away < gap) [best, gap] = [p, away]
  }
  return best ? best.trail || regions[best.region].name : ''
}

// The corners of everything she knows, so the map cannot be pushed off the table.
function edges(g, lands) {
  const { x, y } = herPlace(g)
  const reach = { x: [x, x], y: [y, y] }
  const take = (x, y) => {
    reach.x = [Math.min(reach.x[0], x), Math.max(reach.x[1], x)]
    reach.y = [Math.min(reach.y[0], y), Math.max(reach.y[1], y)]
  }
  for (const { left, top, rooms } of lands)
    for (const [i, j] of rooms) {
      take(left + i * room.w, top + j * room.h)
      take(left + (i + 1) * room.w, top + (j + 1) * room.h)
    }
  for (const p of ledges)
    if (g.seen.has(p.id)) {
      take(p.left, p.y)
      take(p.right, p.y)
    }
  for (const entry of g.notes?.entries ?? []) take(entry.x, entry.y)
  return reach
}

function road(dot, g, X, Y, view, zoom) {
  const thick = Math.max(1, zoom)
  const step = size / Math.min(4, zoom)
  for (const p of ledges) {
    if (!g.seen.has(p.id) || p.right < view.left || p.left > view.right) continue
    const { accent } = regions[p.region]
    for (let x = p.left; x < p.right; x += step) dot(accent, X(x), Y(floorAt(x, p.trail)), 1, thick)
  }
  for (const floor of floors) {
    if (!('surface' in floor) || floor.right < view.left || floor.left > view.right) continue
    for (let x = floor.left; x <= floor.right; x += step) {
      const y = floor.surface(x)
      const area = chamber({ x, y })
      if (area && g.discoveries.has(area.id)) dot('#83e2cb', X(x), Y(y), 1, thick)
    }
  }
}

// From far away a sign is only as large as it must be to be told from the others.
const signs = {
  fire(dot, x, y, far, here) {
    if (far) {
      dot(night, x - 2, y - 3, 4, 4)
      return dot(here ? '#fff3bb' : '#fa9964', x - 1, y - 2, 2, 2)
    }
    dot(night, x - 3, y - 6, 7, 7)
    dot(night, x - 2, y - 8, 4, 2)
    dot('#fa9964', x - 2, y - 5, 5, 5)
    dot(here ? '#fff3bb' : '#ffcc87', x - 1, y - 7, 2, 5)
  },
  // A post with a small roof, where something stops.
  stop(dot, x, y, far) {
    if (far) return dot('#86d8d0', x - 1, y - 2, 2, 2)
    dot(night, x - 4, y - 9, 9, 10)
    dot('#86d8d0', x - 3, y - 8, 7, 2)
    dot('#e4f4ec', x - 2, y - 8, 5, 1)
    dot('#86d8d0', x, y - 6, 1, 6)
    dot('#86d8d0', x - 1, y - 1, 3, 1)
  },
  // The outline of a square that is not quite shut.
  left(dot, x, y, far) {
    if (far) return dot('#fff3bb', x, y - 2, 2, 2)
    dot(night, x - 4, y - 8, 8, 8)
    dot('#fff3bb', x - 3, y - 7, 6, 1)
    dot('#fff3bb', x - 3, y - 7, 1, 6)
    dot('#fff3bb', x - 3, y - 2, 6, 1)
    dot('#fff3bb', x + 2, y - 4, 1, 3)
  },
  // A bar across the road, on two posts.
  bar(dot, x, y, far) {
    if (far) return dot('#e2564f', x - 2, y - 2, 4, 2)
    dot(night, x - 6, y - 8, 13, 9)
    dot('#cbc6de', x - 4, y - 7, 1, 7)
    dot('#cbc6de', x + 4, y - 7, 1, 7)
    dot('#e2564f', x - 5, y - 6, 11, 3)
    for (const u of [-3, 1, 5]) dot('#fff3bb', x + u, y - 6, 1, 3)
  },
}

/**
 * Draws the world around a place into a canvas.
 * @param {{ x: number, y: number, zoom: number }} look world pixels in the middle, map pixels per square
 */
export function worldMap(g, cv, look, selection = {}) {
  const w = g.wild
  const { zoom } = look
  const { width, height } = cv
  const ctx = cv.getContext('2d')
  const dot = pixels(ctx)
  const scale = zoom / size
  const known = charted(w)
  const reach = edges(g, known)
  for (const axis of ['x', 'y'])
    look[axis] = Math.max(reach[axis][0], Math.min(reach[axis][1], look[axis]))
  const X = (x) => Math.round(width / 2 + (x - look.x) * scale)
  const Y = (y) => Math.round(height / 2 + (y - look.y) * scale)
  const view = { left: look.x - width / 2 / scale, right: look.x + width / 2 / scale }
  const far = zoom < 1
  ctx.imageSmoothingEnabled = false
  dot(night, 0, 0, width, height)
  for (let i = 0; i < (width * height) / 1600; i++)
    dot('#1c2348', (i * 71 + 13) % width, (i * 47 + (i >> 3) * 29) % height, 2, 1)

  const unknown = []
  for (const land of known) {
    const { left, top, tint, rooms } = land
    for (const [i, j] of rooms) {
      const [x, y] = [X(left + i * room.w), Y(top + j * room.h)]
      const across = X(left + (i + 1) * room.w) - x
      const along = Y(top + (j + 1) * room.h) - y
      if (x + across < 0 || x > width || y + along < 0 || y > height) continue
      const drawn = far ? null : roomOf(w, land, i, j)
      if (drawn) {
        ctx.drawImage(drawn.picture, i * wide, j * tall, wide, tall, x, y, across, along)
        unknown.push(...drawn.leads)
      } else {
        // Too small for its squares, or its rooms are not here yet. The place is.
        ctx.globalAlpha = far ? 0.85 : 0.4
        dot(tint, x, y, Math.max(1, across - 1), Math.max(1, along - 1))
        ctx.globalAlpha = 1
      }
    }
  }
  road(dot, g, X, Y, view, zoom)

  for (const [x, y] of unknown) dot('#ffcc87', X(x) - 1, Y(y) - 1, 3, 3)
  const waiting = [...noticed(w)]
  for (const sort of ['bar', 'left', 'stop', 'fire'])
    for (const one of waiting)
      if (one.sort === sort)
        signs[sort](dot, X(one.x), Y(one.y), far, w.rest?.x === one.x && w.rest?.y === one.y)
  for (const p of camps)
    if (g.fires.has(p.id)) signs.fire(dot, X(p.fire.x), Y(p.fire.y), far, p === g.checkpoint)

  const { x, y } = herPlace(g)
  for (let j = 0; j < 9; j++) dot(night, X(x) - 8 + j, Y(y) - 14 + j, 17 - 2 * j, 1)
  for (let j = 0; j < 7; j++) dot('#ffffff', X(x) - 6 + j, Y(y) - 13 + j, 13 - 2 * j, 1)
  return pins(g, cv, X, Y, selection)
}
