import { cream, ink } from '../../../art/brush.js'
import { pattern } from '../../kit/parts/folk/figure.js'
import { prompts } from '../../words.js'

// A hat that belongs to nobody, and it does not lie quite flat: somebody is under it.
const R = Math.round
const rolls = 150
const G = 620
const cap = pattern(-10, -9, [
  '.....KKKKKKKK.....',
  '...KKMMMMTTTTKK...',
  '..KMMMMMMTTTTTtK..',
  '..KMMMMTTTTTTTtK..',
  '..KVVVVVVVVVVVPK..',
  '..KVVVVVVVVVVVPK..',
  'KKKKKKKKKKKKKKKKKK',
  'KMMMMMMMTTTTTTTttK',
  '.KKKKKKKKKKKKKKKK.',
])

const kind = {
  layer: 2,
  touchedBy:{bobbin:true, umbrella:true},
  acceptsTool:it=>!it.open,
  reach: 13,
  start(it, w) {
    it.open = !!w.on(it.land, it.sets)
    it.t = it.turn = 0
    it.v = it.vy = 0
    if (it.open) Object.assign(it, { x: it.to, y: it.floor })
  },
  prompt: (it) => (it.open ? (it.t > 1.4 ? prompts.tap : null) : prompts.lift),
  use(it, w) {
    if (it.open) {
      it.t = 1
      w.noise('knock', it.x, it.y, { soft: true })
      return 'operate'
    }
    it.open = true
    it.t = 0
    w.set(it.land, it.sets, true, true)
    w.call('rustle', it.x, it.y, it, 120)
    w.puff({ x: it.x, y: it.y - 8, vy: -24, count: 6, colors: ['#c9a0a8', cream] })
    return 'operate'
  },
  step(it, w, dt) {
    it.t += dt
    if (!it.open || (it.x === it.to && it.y === it.floor)) return
    // Along the rack on its brim, over the edge and down on the bench.
    if (it.x > it.edge) {
      it.x = Math.max(it.edge, it.x - rolls * dt)
      it.turn += rolls * dt
      return
    }
    it.x = Math.max(it.to, it.x - 40 * dt)
    it.vy += G * dt
    it.y = Math.min(it.floor, it.y + it.vy * dt)
    if (it.y < it.floor) return
    it.x = it.to
    it.t = 0
    w.noise('thud', it.x, it.y)
    w.puff({ x: it.x, y: it.y, vy: -16, spread: 20, count: 5, colors: ['#a08090', '#77708c'] })
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    // Somebody under it cannot keep quite still.
    if (!it.open) {
      const lift = !w.reduced && w.time % 3.1 < 0.2 ? 2 : 0
      b.d(ink, x - 7, y - 9 - lift, 15, 9 + lift)
      b.d('#5a3158', x - 6, y - 9 - lift, 13, 8 + lift)
      b.d('#8a62a0', x - 6, y - 2, 13, 1)
      // Two eyes in the shadow of the brim.
      if (w.time % 4.3 > 0.15) for (const u of [-4, 2]) b.d(cream, x + u, y - 6 - lift, 2, 2)
      return cap(b, x, y - 9 - lift)
    }
    if (it.y === it.floor || w.reduced)
      return cap(b, x, it.floor - (it.t < 0.3 && !w.reduced ? R(3 * (1 - it.t / 0.3)) : 0))
    // Rolling, it is a wheel with a dent in it.
    b.disk(ink, x, y - 9, 9)
    b.disk('#8a62a0', x, y - 9, 8)
    b.disk('#5a3158', x, y - 9, 5)
    const a = -it.turn / 9
    b.d(cream, x + R(6 * Math.cos(a)), y - 9 + R(6 * Math.sin(a)), 2, 2)
  },
}

/**
 * The third hat on a rack. Lifted, it rolls to world x `edge`, drops, and lies on the bench at `to`, `floor`.
 * `sets` is kept, and what was under it waits for that.
 * @param {{ edge: number, to: number, floor: number, sets: string, [more: string]: any }} options
 */
export const hiding = (options) => ({ kind, w: 18, h: 12, free: true, ...options })
