import { at } from '../../kit/place.js'
import { decor } from '../../kit/paint/decor.js'

/**
 * Something that belongs to a carriage and has no task: the middle of its foot stands in a column on a floor,
 * `up` pixels above it if it is fixed to the wall. On the old page there are others.
 * With `top` she can get up on it: its height, and how much narrower that is on each side.
 * @param {number} col @param {number} floor @param {number} w @param {number} h @param {any} paint
 * @param {{ up?: number, dx?: number, top?: number[], [more: string]: any }} options
 */
export function set(col, floor, w, h, paint, { up = 0, dx = 0, top = null, ...more } = {}) {
  const kind = decor({ w, h, paint, ...more })
  if (top) Object.assign(kind, seat(w, top))
  return at(col, floor - 1, { kind, w, h, dx, dy: -up, free: true, era: 'now' })
}

/**
 * Whatever somebody comes down on complains a little.
 * @param {number} w @param {number[]} top
 */
const seat = (w, [high, aside]) => ({
  box: (it) => ({
    left: it.x - w / 2 + aside,
    right: it.x + w / 2 - aside,
    top: it.y - high,
    bottom: it.y - high + 4,
    ledge: true,
  }),
  landed(it, w, body, speed) {
    if (speed < 90) return
    w.noise('creak', it.x, it.y - high)
    w.puff({
      x: body.x,
      y: it.y - high,
      vy: -16,
      spread: 24,
      count: 4,
      life: 0.5,
      colors: ['#a08090', '#77708c'],
    })
  },
})

/**
 * A board with a dark outline, lit along its upper edge.
 * @param {any} d @param {string} ink @param {number} x @param {number} y @param {number} w @param {number} h
 * @param {string[]} tones its light, and its face
 */
export function plank(d, ink, x, y, w, h, [light, face]) {
  d(ink, x - 1, y - 1, w + 2, h + 2)
  d(face, x, y, w, h)
  d(light, x, y, w, 1)
}
