import { hasty } from './being.js'
import { animal, blinks } from './manners.js'
import { pose, sided, limb } from './art.js'
import { stand, face } from '../../steer.js'
import { ink, cream, plum } from '../../../../art/brush.js'

const colors = { v: '#6a6285', p: '#443f63', H: '#e79a8b' }
const body = pose(
  [
    '....KKKKK......',
    '..KKvvvVVKK....',
    '.KvvVVVVVVVK...',
    '.KvVVVVKwVVvK..',
    '.KVVVVVKKVvssRR',
    'KpVVVVVVVvsssRR',
    'KpVVVVVVVwwsKK.',
    'KpoooooVooooK..',
    'KpoooooVooGoK..',
    'KpoBoooVoooK...',
    'KpooooVVooGK...',
    'KppVVVVVVVVK...',
    '.KppVVVVVVK....',
    '.KHHHKKKHHHK...',
  ],
  { foot: 6, colors },
)
const heap = pose(
  ['.....KKKK.....', '...KKRYRRKK...', '.KKRRBRBBRRKK.', 'KRRBBPBBPBBBRK', 'KBPPBPPPPBPPBK'],
  { foot: 7 },
)

const kind = animal('digger', {
  layer: 1,
  start(it) {
    it.dug = it.caught = 0
  },
  hum: (it) => (it.caught > 0 ? null : 'mole'),
  step(it, w, dt) {
    if (!stand(w, it, dt)) return
    const h = w.hero
    const looks = (it.x - h.x) * h.dir > 0 && it.gap < it.eyes
    if (looks && !hasty(h) && w.quiet < 1) {
      // Being watched, it has a break. It has just begun, and it can prove it.
      it.caught = Math.min(3, it.caught + dt)
      if (it.caught > 0.4) face(it, h.x)
      return
    }
    it.caught = Math.max(0, it.caught - dt * 1.5)
    if (it.caught > 0) return
    it.dir = it.face ?? it.dir
    const before = it.dug
    it.dug += dt
    if (Math.floor(before / 1.1) !== Math.floor(it.dug / 1.1)) {
      w.noise('dig', it.x, it.y, { quiet: true })
      w.puff({ x: it.x + it.dir * 11, y: it.y - 3, count: 3, colors: ['#98544e', '#603449'] })
    }
  },
  paint(it, b, w, t) {
    const { x, y, dir } = it
    const d = sided(b, x, y, dir)
    heap(b, x + (it.face ?? 1) * 21, y, 1)
    const u = w.reduced ? 0.6 : (it.dug % 1.1) / 1.1
    const idle = it.caught > 0
    const bent = !idle && u < 0.45 ? 1 : 0
    body(b, x, y + bent, dir, it.dye, 14 - bent)
    if (blinks(it, t)) d('#6a6285', 1, -11 + bent, 2, 2)
    if (idle) {
      spade(d, 11, -15, 11, -3)
      limb(d, '#e79a8b', 5, -6, 9, -10, 2, 1)
      if (it.caught < 1) return
      // The watch hangs from its waistcoat, and a finger knocks on it.
      const tap = !w.reduced && Math.floor(t * 3) % 2 ? 1 : 0
      d(ink, -6, -8, 6, 6)
      d('#ffcc87', -5, -7, 4, 4)
      d(cream, -4, -6, 2, 2)
      d(ink, -3, -6, 1, 1)
      return limb(d, '#e79a8b', 1, -5, -1 - tap, -7, 2, 1)
    }
    const [a, c] = u < 0.45 ? [5, 14] : [3, 10]
    spade(d, a, u < 0.45 ? -11 : -14, c, u < 0.45 ? -1 : -7)
    limb(d, '#e79a8b', 4, -5 + bent, 8, -8 + bent, 2, 1)
  },
})

function spade(d, u, v, U, V) {
  limb(d, '#c98a5e', u, v, U, V, 1, 1)
  d(ink, U - 2, V - 2, 6, 6)
  d('#8993ae', U - 1, V - 1, 4, 3)
  d(cream, U - 1, V - 1, 1, 3)
  d(plum, U, V + 2, 2, 1)
}

/**
 * A mole at work, digging at its heap on the side it looks to (`face`). Whoever watches it from within `eyes`
 * pixels finds it leaning on its spade, and soon after pointing at its watch.
 */
export const digger = (options = {}) => ({ kind, w: 14, h: 15, shy: 0, eyes: 170, ...options })
