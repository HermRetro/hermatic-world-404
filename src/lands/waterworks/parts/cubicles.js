import { ink } from '../../../art/brush.js'
import { toy } from '../../kit/parts/toy.js'
import { prompts } from '../../words.js'
import { cues } from '../toys/cues.js'
import { smallCap } from './crabs.js'
import { named } from './house.js'

// Six cubicles. Under one of the half doors stand two feet. Whoever opens that one finds a hook, still wet, and the
// feet stand behind another door. On the hook the first time: a bathing cap, very small.
const R = Math.round
const wood = { dark: '#0f3a41', body: '#1f5c5f', light: '#2f7f7a', rim: '#cfeadb' }
// Behind the others somebody has been, too.
const inside = [
  ({ d }, x, y) => (d('#c4545c', x - 3, y - 48, 7, 14), d('#fff3bb', x - 3, y - 42, 7, 2)),
  ({ d }, x, y) => (d('#e8c59a', x - 6, y - 47, 12, 3), d('#a8703f', x - 3, y - 51, 7, 5)),
  ({ d, disk }, x, y) => (disk(ink, x, y - 41, 6), disk('#ed965b', x, y - 41, 5), disk('#0a1f2a', x, y - 41, 2)),
  ({ d }, x, y) => { for (const v of [0, 5, 10]) d('#7fd0cf', x - 5 + v / 2, y - 48 + v, 8, 2) },
  ({ d }, x, y) => (d('#5d3560', x - 5, y - 48, 11, 17), d('#ffcc87', x, y - 45, 1, 9)),
  ({ d }, x, y) => (d('#79b8b0', x - 6, y - 44, 13, 9), d('#fff3bb', x + 2, y - 42, 2, 2), d(ink, x + 3, y - 42)),
] // prettier-ignore

const feetAt = (it, w) => (it.land.state.feet ??= (w.visits(it.land.id) * 2 + 1) % 6)
const has = (it, w) => {
  const line = named(it.land, 'crabs')
  return !(line && w.kept(line)) && !named(it.land, 'small-cap')
}

function feet({ d }, x, y, t) {
  const tap = t % 4 > 3.2 ? R(Math.abs(Math.sin(t * 8)) * 2) : 0
  for (const [n, u] of [-7, 1].entries()) {
    d(ink, x + u - 1, y - 11, 5, 9)
    d('#e8c59a', x + u, y - 11, 3, 8)
    d(ink, x + u - 1, y - 4 - (n ? tap : 0), 8, 4)
    d('#e8c59a', x + u, y - 3 - (n ? tap : 0), 6, 2)
  }
}

/** The door with the number `n` from the left, 0 to 5. */
export const cubicle = ({ n, ...more }) => {
  const sound = cues(['knock', 0], ['creak', 0.12], ['wood', 1.7])
  const door = toy({
    w: 30,
    h: 44,
    layer: -3,
    id: 'cubicle-' + n,
    word: prompts.open,
    lasts: 2,
    does(it, w) {
      sound.does(it)
      it.empty = feetAt(it, w) !== n
      if (it.empty) return
      // It hears her hand on the door.
      it.land.state.feet = (n + 2 + (it.times % 3)) % 6
      w.noise('patter', it.x, it.y)
      if (has(it, w)) w.add(it.land, smallCap(it.x + 10, it.y - 24))
    },
    lives: sound.lives,
    era: 'now',
    paint(b, x, y, u, it, t) {
      const { d } = b
      if (it.land.state.feet === n) feet(b, x, y, t)
      if (!u) return
      const open = Math.min(1, u * 8, (1 - u) * 8)
      d('#0a1f2a', x - 16, y - 44, 32, 31)
      if (it.empty) inside[n](b, x, y - 1)
      else for (const v of [0, 6, 12]) d('#7fd0cf', x, y - 40 + v + R(u * 6), 1, 3)
      const wide = R(32 * (1 - 0.8 * open))
      d(ink, x - 17, y - 44, wide + 2, 31)
      d(wood.body, x - 16, y - 43, wide, 29)
      d(wood.rim, x - 16, y - 43, wide, 1)
      d(wood.light, x - 16, y - 42, wide, 2)
    },
    ...more,
  })
  // With something in her arms she puts that down first, or the whole row would keep her from it.
  return { ...door, kind: { ...door.kind, both: true } }
}
