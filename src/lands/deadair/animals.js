import { ink } from '../../art/brush.js'
import { moths, pigeon } from '../kit/parts/creatures/index.js'
import { at } from '../kit/place.js'
import { shy } from './parts/shy.js'

// Whoever else lives here. The birds, the walkers, the goose and the dog are in the puzzles.

/** A mouse out of noise: two tones, and an ear that hears the other half of the room. */
function mouse(d, { step, looks }) {
  d(ink, -6, -6, 11, 6)
  d(ink, 1, -9, 6, 7)
  d('#d9d3e6', -5, -5, 9, 4)
  d('#d9d3e6', 1, -7, 5, 4)
  d('#d9d3e6', 1, -9 - (looks ? 1 : 0), 2, 3)
  d(ink, 4, -6, 1, 1)
  d('#d9d3e6', -10, -3 - step, 4, 1)
  d('#d9d3e6', -3 + step * 2, -1, 2, 1)
  d('#d9d3e6', 2 - step, -1, 2, 1)
}

/** What collects behind sets that nobody moves. It has two eyes. */
function dust(d, { step, looks, n }) {
  const [wide, tone] = [8 + (n % 2) * 2, n % 2 ? '#7d6a8e' : '#a48fae']
  d(ink, -wide / 2 - 1, -7 + step, wide + 2, 7 - step)
  d(tone, -wide / 2, -6 + step, wide, 5 - step)
  d(tone, -wide / 2 - 2, -3, 2, 1)
  d(tone, wide / 2, -5, 2, 1)
  d(tone, -1, -8 + step, 1, 2)
  if (looks) return
  d('#fff3bb', 0, -5 + step, 1, 2)
  d('#fff3bb', 3, -5 + step, 1, 2)
}

/** Two of them are geese. The third is flat, yellow, and only to be seen from the side. */
function gosling(d, { step, looks, n }) {
  const flat = n === 2
  const [down, light] = flat ? ['#ed965b', '#ffcc87'] : ['#c9c3da', '#fbf6e8']
  if (flat) {
    for (const [u, v] of [
      [-6, -12],
      [5, -12],
      [-8, -7],
      [7, -7],
      [-1, -15],
    ])
      d(down, u, v, 3, 2)
    d(ink, -5, -12, 11, 10)
    d(light, -4, -11, 9, 8)
    d(ink, -1, -9, 1, 2)
    d(ink, 3, -9, 1, 2)
    d(ink, 0, -5, 3, 1)
  } else {
    d(ink, -6, -8, 11, 7)
    d(down, -5, -7, 9, 5)
    d(light, -4, -7, 7, 2)
    d(ink, 1, -13 + (looks ? 2 : 0), 7, 7)
    d(light, 2, -12 + (looks ? 2 : 0), 5, 5)
    d('#ed965b', 7, -10 + (looks ? 2 : 0), 3, 2)
    d(ink, 4, -11 + (looks ? 2 : 0), 1, 1)
  }
  d('#ed965b', -2 + step * 2, -2, 2, 2)
  d('#ed965b', 2 - step, -2, 2, 2)
}

/** Two visits after the sun of the Weather was laid into the nest. */
const hatched = (w) => {
  const { brood } = w.lands.get('deadair').kept
  return !!brood && w.visits('deadair') >= brood + 2
}
export { hatched }

/** Eyes in the dark. They are there while she stands, and shut when she comes. */
const eyes = (options) => ({
  kind: {
    layer: -3,
    start(it) {
      it.calm = 0
    },
    step(it, w, dt) {
      const h = w.hero
      const near = Math.abs(h.x - it.x) < 40
      const still = Math.abs(h.vx) < 8 && Math.abs(h.vy) < 8 && !near
      it.calm = still ? it.calm + dt : 0
    },
    paint(it, { d }, w, t) {
      for (let n = 0; n < 3; n++) {
        if (it.calm < 1.6 + n * 1.3) continue
        // They blink one after the other, a long while apart.
        if (!w.reduced && (t + n * 1.9) % 5.7 < 0.25) continue
        const x = Math.round(it.x) + [-14, 6, 24][n]
        const y = Math.round(it.y) - [22, 34, 15][n]
        const way = Math.sign(w.hero.x - x)
        for (const u of [0, 6]) {
          d('#5d5d86', x + u, y, 3, 3)
          d('#d9d3e6', x + u + 1 + way, y + 1, 1, 1)
        }
      }
    },
  },
  w: 60,
  h: 40,
  ...options,
})

export const animals = [
  at(106, 93, shy({ id: 'snow-mice', draw: mouse, count: 4, range: 130, says: 'mouse' })),
  at(66, 75, shy({ id: 'hall-mice', draw: mouse, count: 2, range: 90, says: 'mouse' })),
  at(131, 71, shy({ id: 'dust', draw: dust, count: 3, range: 70 })),
  at(
    94,
    71,
    shy({ id: 'goslings', draw: gosling, page: 'nature', when: hatched, range: 34, stays: true }),
  ),
  at(95, 35, eyes({ id: 'eyes' })),
  at(126, 95, pigeon({ id: 'pigeon', dx: 10 })),
  at(94, 9, moths({ id: 'moon-moths', count: 6, keen: 90, clears: 26 })),
]
