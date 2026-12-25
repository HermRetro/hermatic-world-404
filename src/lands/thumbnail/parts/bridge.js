import { ink, peach, cream } from '../../../art/brush.js'
import { corner } from '../lattice.js'
import { fine } from '../rooms/index.js'
import { done } from '../../kit/parts/finds/done.js'
import { lensRing } from '../../kit/parts/instruments/index.js'
import { trace } from '../../kit/parts/instruments/ray.js'

// A bridge of two planks between Luz's ledge and the great pier. In the dark all of it is too thin. A brass ring
// on the ledge sends the light of her lamp along it, if somebody lends the ring a glass.
const size = 16
const R = Math.round
const [pier, ledge] = [110, 125]
const posts = [111, 114, 117, 120, 124]

// The light goes by what the land is, not by what is to be seen of it just now.
const rock = (x, y) =>
  '#&@%=+'.includes(fine[Math.floor((y - corner[1]) / size)][Math.floor((x - corner[0]) / size)])

export const ledgeRing = lensRing({
  id: 'ring-1',
  aim: 'left',
  wide: 128,
  long: 40,
  stops: 'rock',
  rock,
})

/** @param {any} b */
const post = ({ d }, x, y, solved) => {
  d(ink, x - 2, y - 24, 5, 24)
  d('#9b4c40', x - 1, y - 23, 3, 23)
  d('#ef9954', x - 1, y - 23, 1, 23)
  d(ink, x - 3, y - 27, 7, 5)
  // Since there is a bridge again each post has a drop of Luz's blue on top.
  d(solved ? '#6fb6bd' : '#c9744c', x - 2, y - 26, 5, 3)
  d(solved ? '#d6f0e0' : peach, x - 2, y - 26, 3, 1)
}

const kind = {
  layer: -4,
  always: true,
  start(it) {
    it.ring = it.land.things.find((one) => one.name === 'ring-1')
  },
  step(it, w) {
    if (w.kept(it) || !it.ring.glass || !w.awake.includes(it)) return
    const { on, run } = it.ring.shaft
    if (on && it.ring.x - run < corner[0] + pier * size) done(w, it, { x: it.x, y: it.y - 20 })
  },
  paint(it, b, w) {
    const y = R(it.y)
    const solved = w.kept(it)
    const xOf = (col) => corner[0] + col * size
    const thick = w.found.has('home:thumbnail-1')
    const seen = (col) =>
      thick || col <= pier + 1 || col === ledge - 1 || w.plane.pageAt(xOf(col) + 8, y - 8) === 'now'
    for (let col = pier; col <= ledge - 1; col++) {
      if (!seen(col)) continue
      const x = xOf(col)
      const bar = (v, tone, light) => {
        b.d(ink, x, y - v - 1, size, 4)
        b.d(tone, x, y - v, size, 2)
        b.d(light, x, y - v, size, 1)
      }
      bar(22, '#c9744c', peach)
      bar(11, '#9b4c40', '#c9744c')
      // Both ends begin nowhere: the metal is broken off as clean as a biscuit.
      if (!seen(col + 1) || !seen(col - 1)) b.d(cream, seen(col + 1) ? x : x + size - 1, y - 22, 1, 2)
    }
    for (const col of posts) if (seen(col)) post(b, xOf(col) + 8, y, solved)
  },
}

/** The light needs a moment along the bridge. Whoever loads the game on it finds it there, for `start`. */
export function shine(land, w) {
  const find = (name) => land.things.find((one) => one.name === name)
  const ring = find('ring-1')
  if (!ring.glass || !find('lamp-c').lit) return
  const { reach } = trace(w, ring.shaft)
  Object.assign(ring.shaft, { on: true, level: 1, reach, run: reach })
  ring.fed = w.time
}

/** The handrail. Its ends stand on the pier and on the ledge, also while there is nothing between them. */
export const rails = { id: 'rails', sets: 'bridge', kind, w: 240, h: 30, dy: -16, free: true }
