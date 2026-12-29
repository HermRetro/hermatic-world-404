import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { chain } from '../../kit/parts/rides/art.js'
import { done } from '../../kit/parts/finds/done.js'
import { brass } from '../pieces/metal.js'

// A diver's lamp as large as a barrel under the glass floor, with a cord that hangs down to where somebody can
// reach it. Under water it only coughs bubbles. Lit once while the room is dry, it burns there ever after.
const R = Math.round
const metal = { light: '#ed965b', face: '#a85c50', dark: '#6d3945', deep: '#3a2530' }
const reach = 230
const cord = 18
const wet = (it, w) => w.levelAt(R(it.x), R(it.y - 6)) !== null
const hub = (it) => it.y - it.h + it.drop

const kind = {
  touchedBy:{ bobbin:true,key:true },
  reach: 16,
  layer: -3,
  sign: { x: cord, rise: 59 },
  grip: (it, h) => [it.x + cord, Math.max(hub(it) + 2, Math.min(it.y - 18, h.y - 16))],
  mark: (it, w) => (w.kept(it) ? null : 'left'),
  start(it, w) {
    it.on = w.kept(it)
    it.bright = it.on ? 1 : 0
    it.pulled = it.tried = -9
  },
  prompt: (it) => (it.on ? null : 'Pull'),
  use(it, w) {
    it.pulled = w.time
    const y = hub(it)
    w.noise('switch', it.x, it.y - 20)
    if (wet(it, w)) {
      it.tried = w.time
      w.noise('bubble', it.x, y)
      w.puff({ x: it.x, y: y + 12, wide: 10, vy: -60, count: 14, life: 1.6, size: 2, colors: ['#a5f3ee', '#5fb7c6'] }) // prettier-ignore
      return 'locked'
    }
    it.on = true
    w.call('clank', it.x, y, it, 300)
    return 'operate'
  },
  step(it, w, dt) {
    if (!it.on) return
    it.bright = Math.min(1, it.bright + dt / 1.6)
    if (it.bright > 0.55) done(w, it, { y: hub(it) })
  },
  light: (it) =>
    it.bright > 0.3 ? { x: it.x, y: hub(it), radius: reach * it.bright, hot: false } : null,
  paint(it, b, w) {
    const { d, disk } = b
    const [x, top, y] = [R(it.x), R(it.y - it.h), R(hub(it))]
    const age = w.time - it.pulled
    const give = age < 0.3 ? 5 : 0
    chain(b, x, top, y - 22, 0, metal)
    // Its cord, down to a ring one can take hold of.
    const u = x + cord,
      v = it.y - 18 + give
    d(ink, u - 1, y + 2, 3, v - y - 6)
    d('#d9bb8c', u, y + 2, 1, v - y - 6)
    disk(ink, u, v, 7)
    disk(brass.rim, u, v, 6)
    disk(ink, u, v, 4)
    d('#fff3bb', u - 3, v - 5, 4, 2)
    // A cap, the glass in its cage, and a foot.
    d(ink, x - 5, y - 24, 11, 6)
    d(brass.light, x - 4, y - 23, 9, 4)
    d(ink, x - 20, y - 18, 41, 8)
    d(brass.body, x - 19, y - 17, 39, 6)
    d(brass.rim, x - 19, y - 17, 39, 1)
    disk(ink, x, y + 3, 18, 17)
    // It tries, twice, and gives up.
    const cough = w.time - it.tried
    const spark = !it.on && !w.reduced && ((cough > 0.1 && cough < 0.4) || (cough > 0.9 && cough < 1.1))
    const glass = it.bright > 0.5 ? '#ffcc87' : it.bright > 0.05 || spark ? '#a85c50' : '#1f424d'
    disk(glass, x, y + 3, 16, 15)
    disk(it.bright > 0.5 ? '#fff3bb' : '#2f6167', x - 3, y, it.bright > 0.5 ? 9 : 5)
    for (const u of [-9, 0, 9]) {
      const tall = R(16 * Math.sqrt(1 - (u / 18) ** 2))
      d(ink, x + u - 1, y + 3 - tall, 3, 2 * tall)
      d(brass.light, x + u, y + 3 - tall, 1, 2 * tall)
    }
    d(ink, x - 18, y + 1, 37, 4)
    d(brass.light, x - 17, y + 2, 35, 2)
    d(ink, x - 8, y + 18, 17, 6)
    d(brass.body, x - 7, y + 19, 15, 4)
    d(brass.rim, x - 7, y + 19, 15, 1)
    if (it.bright) emit(b.ctx, x, y + 3, reach * it.bright, '#ffb46a', 0.95 * it.bright)
  },
}

/** Its square is the one its cord ends in, `tall` squares under the roof; the lamp hangs `drop` pixels down. */
export const tankLamp = ({ tall, drop = 92, ...more }) => ({
  kind,
  w: 30,
  h: tall * 16,
  drop,
  ...more,
})
