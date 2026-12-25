import { xOf, yOf } from './where.js'

// The windows in the papered walls. `walls.js` draws them, and `parts/outside.js` what goes on behind their glass.
/** How high a window begins over the floor of its house, and how high it is. */
export const [sill, tall] = [38, 34]

/**
 * On which side the floor was, the columns or rows where floors are, how the windows follow each other, and the
 * columns and rows of the wall.
 *
 * @type {Record<string, { floor: 'up' | 'down' | 'left' | 'right', storeys: number[], every: number, from: number, wide: number, area: number[] }>}
 */
export const houses = {
  three: { floor: 'down', storeys: [16, 10], every: 112, from: 34, wide: 26, area: [89, 3, 109, 16] },
  post: { floor: 'left', storeys: [88], every: 96, from: 20, wide: 30, area: [88, 22, 113, 37] },
  eleven: { floor: 'up', storeys: [4, 13], every: 104, from: 40, wide: 28, area: [6, 2, 31, 18] },
  school: { floor: 'right', storeys: [152], every: 112, from: 18, wide: 40, area: [120, 0, 153, 17] },
  inn: { floor: 'down', storeys: [76], every: 144, from: 52, wide: 34, area: [121, 63, 157, 76] },
  shop: { floor: 'down', storeys: [56], every: 176, from: 60, wide: 44, area: [120, 41, 151, 56] },
}

/**
 * Every pane of a house as `{ x, y, w, h }` in the world, its upper left corner first.
 *
 * @param {typeof houses[string]} house
 */
export function panes({ floor, storeys, every, from, wide, area: [c0, r0, c1, r1] }) {
  const flat = floor === 'up' || floor === 'down'
  const [left, top, right, bottom] = [xOf(c0), yOf(r0), xOf(c1 + 1), yOf(r1 + 1)]
  const all = []
  const [a0, a1] = flat ? [left, right] : [top, bottom]
  for (const one of storeys)
    for (let k = Math.floor(a0 / every); k * every < a1; k++) {
      const along = k * every + from
      const line = flat ? yOf(one) : xOf(one)
      const across = floor === 'up' || floor === 'left' ? line + sill : line - sill - tall + 1
      const pane = flat
        ? { x: along, y: across, w: wide, h: tall }
        : { x: across, y: along, w: tall, h: wide }
      if (pane.x >= left && pane.y >= top && pane.x + pane.w <= right && pane.y + pane.h <= bottom)
        all.push(pane)
    }
  return all
}
