import { ink } from '../../../art/brush.js'
import { trifle, hop } from './trifle.js'

// Somebody is at home behind all six windows of the great root, and each has another way of saying so. The
// windows are part of the bark; this draws only what moves in them, `up` pixels over the floor.
const R = Math.round
const [amber, warm] = ['#e08a4c', '#ffb45e']

/** The pane alone, dark or lit, `y` being the foot of the picture of the window. */
function pane(b, x, y, tone, core) {
  b.disk(tone, x, y - 24, 8, 12)
  b.d(tone, x - 8, y - 24, 17, 13)
  if (core) b.disk(core, x - 1, y - 24, 6, 9)
  b.d(ink, x, y - 36, 1, 25)
  b.d(ink, x - 8, y - 24, 17, 1)
}

/** A nose with two eyes over a sill. */
function face(b, x, y, up, small = false) {
  const h = R((small ? 6 : 11) * up)
  if (h < 1) return
  const half = small ? 3 : 6
  b.d(ink, x - half - 1, y - h - 1, 2 * half + 2, h + 1)
  b.d('#6b5f8c', x - half, y - h, 2 * half, h)
  if (h < 5) return
  b.d('#fff3bb', x - half + 2, y - h + 2, 1, 2)
  b.d('#fff3bb', x + half - 3, y - h + 2, 1, 2)
  b.d('#f39b9b', x - 1, y - h + 4, 3, 2)
}

const acts = {
  /** A curtain moves, and hangs still so quickly that it must be guilty. */
  curtain: {
    art(b, x, y, { since, calm }) {
      if (since > 1.1) return
      const open = calm ? 1 : Math.sin((since / 1.1) * Math.PI)
      for (let u = 0; u < 7; u++)
        b.d(u % 2 ? '#a04a68' : '#7a3458', x - 9 + u + R(5 * open), y - 35, 1, 22)
      if (open > 0.4) b.d('#fff3bb', x - 7 + R(3 * open), y - 22, 1, 2)
    },
    answer: (it, w) => w.noise('cloth', it.x, it.y - it.up, { soft: true }),
    after: 0.5,
  },
  /** A hand puts a bottle for the milk out. It has been knocked at that window only once a day so far. */
  bottle: {
    art(b, x, y, { since, n }) {
      if (!n) return
      const reach = since < 0.4 ? since / 0.4 : since < 0.8 ? 1 : Math.max(0, 1 - (since - 0.8) / 0.4)
      if (since > 0.4) {
        b.d(ink, x + 5, y - 21, 7, 11)
        b.d('#c9d7e8', x + 6, y - 20, 5, 9)
        b.d(ink, x + 6, y - 24, 5, 4)
        b.d('#eef6e6', x + 7, y - 23, 3, 3)
      }
      if (reach > 0) {
        b.d(ink, x - 2, y - 17, R(9 * reach) + 2, 5)
        b.d('#9f514b', x - 1, y - 16, R(6 * reach), 3)
        b.d('#f39b9b', x - 1 + R(6 * reach), y - 16, 3, 3)
      }
    },
    answer: (it, w) => w.noise('glass-tap', it.x, it.y - it.up),
    after: 0.4,
  },
  /** The light goes out. Nobody is in. It comes on again when she has gone away. */
  dark: {
    art(b, x, y, { it }) {
      if (it.dark) pane(b, x, y, '#2a1830', null)
    },
    does(it, w) {
      it.dark = true
      w.noise('switch', it.x, it.y - it.up, { soft: true })
    },
    runs(it, w) {
      if (it.dark && Math.abs(w.hero.x - it.x) > 110) it.dark = false
    },
  },
  /** Every knock comes back, and always one more than hers. */
  more: {
    does(it, w) {
      if (w.time - (it.last ?? -9) > 2.2) it.count = 0
      it.last = w.time
      it.count = Math.min(8, it.count + 1)
      it.owes = 0
    },
    runs(it, w) {
      if (!it.count || w.time - it.last < 1.1 + 0.28 * (it.owes ?? 0)) return
      it.owes++
      it.beat = w.time
      w.call('knock', it.x, it.y - it.up - 20, it, 200)
      if (it.owes > it.count) it.count = 0
    },
    art(b, x, y, { it, w }) {
      const u = w.time - (it.beat ?? -9)
      if (u < 0.2) b.d('#fff3bb', x - 5, y - 27, 3, 3)
      if (u < 0.6) face(b, x + 3, y - 11, 0.7)
    },
  },
  /** Nobody. But the kettle stops, and that is an answer as well. */
  kettle: {
    runs(it, w) {
      if (w.time - it.at < 9) return
      if (w.ticks % 200 === 0) w.noise('kettle', it.x, it.y - it.up - 20, { soft: true, range: 150 })
      if (w.ticks % 26 === 0) w.puff({ x: it.x + 5, y: it.y - it.up - 34, count: 1, vy: -16, spread: 5, life: 1.3, colors: ['#ffcc87', '#dfeee0'] }) // prettier-ignore
    },
  },
  /** In the window a smaller window opens, and somebody looks out who is smaller than either. */
  smaller: {
    art(b, x, y, { since, calm }) {
      if (since > 2.4) return
      const open = calm ? 1 : Math.min(1, since * 5, (2.4 - since) * 5)
      b.d(ink, x + 1, y - 22, 8, 10)
      b.d(warm, x + 2, y - 21, 6, 8)
      b.d('#9f514b', x + 2 + R(6 * open), y - 22, 2, 10)
      face(b, x + 5, y - 13, open, true)
    },
    answer: (it, w) => w.noise('mouse', it.x, it.y - it.up - 16, { soft: true }),
    after: 0.6,
  },
}

/**
 * Whoever lives behind a window of the great root: `does` 'curtain', 'bottle', 'dark', 'more', 'kettle' or 'smaller'.
 * She knocks at the bark below; `up` is how high the window sits over that floor.
 */
export function atHome({ does, up, ...more }) {
  const act = acts[does]
  return trifle({
    word: 'Knock',
    noise: 'knock',
    w: 22,
    h: 20,
    layer: -3,
    ...act,
    up,
    art(b, x, y, state) {
      // The bark gives a little where she knocks.
      if (hop(state, 0.25) > 0.2) b.d('#ffcc87', x - 4, y - 24, 3, 1)
      act.art?.(b, x, y - up, state)
    },
    ...more,
  })
}
export { amber }
