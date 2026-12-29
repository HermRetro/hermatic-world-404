import { followRoom } from '../../src/interiors/render.js'
import { width } from '../../src/frontier/routes.js'

// Atlas and the live Studio both paint local views at the same native
// resolution. Ordinary voyage panoramas use the full width instead.
const layout = { W: 640, H: 320 }
const { W, H } = layout

// The room painter places a walking character 69% down the screen.
export const roomAnchor = (y) => y + (0.69 - 0.5) * H

export function roomCenter(place, x, lastFloor) {
  const view = { x: 0, y: 0 }
  const hero = { x, vx: 0, lastFloor }
  followRoom(view, { hero, room: { place }, warp: 1 }, 0, layout, true)
  return { x: Math.round(view.x) + W / 2, y: Math.round(view.y) + H / 2 }
}

export function voyageCenter(x) {
  const left = Math.round(Math.max(0, Math.min(width - W, x - W / 2)))
  return { x: left + W / 2, y: H / 2 }
}

export function localBounds({ x, y }) {
  return { left: x - W / 2, top: y - H / 2, right: x + W / 2, bottom: y + H / 2 }
}
