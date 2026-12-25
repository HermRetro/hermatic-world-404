import { passing } from '../../kit/behind/index.js'
import { groundAt } from '../../kit/behind/stage.js'
import { smooth } from '../../kit/behind/marks.js'
import { still } from '../../kit/paint/decor.js'
import { dotAt, dotted, seenIn } from '../look/figure.js'

// What goes by over the hills, and what the sky and the hills themselves do now and then.

const shaft = still(52, 72, ({ d }) => {
  const ink = '#11172f'
  d(ink, 1, 20, 50, 50)
  d('#c57351', 2, 21, 48, 48)
  d('#ffcc87', 2, 21, 48, 2)
  for (let v = 29; v < 68; v += 8) d('#8a4d45', 2, v, 48, 1)
  d(ink, 18, 33, 16, 18)
  d('#ffdf85', 20, 35, 12, 14)
  d(ink, 25, 35, 2, 14)
  d('#e9dfc4', 2, 21, 1, 48)
  d('#e9dfc4', 49, 21, 1, 48)
  // She sits on it, and her hair stands out behind her.
  d(ink, 20, 2, 12, 10)
  d(ink, 15, 5, 8, 3)
  d('#fffdf2', 25, 6, 6, 5)
  d(ink, 28, 7, 1, 2)
  d(ink, 21, 12, 9, 8)
  d(ink, 29, 16, 7, 3)
})

/** The great square on its way home, small, along the whole horizon. */
export function rideHome(options) {
  const own = passing({ paint: () => {}, wide: 60, pace: 46, large: true, ...options })
  own.act.paint = (it, b, s) => {
    const u = it.gone / 860
    const y = s.foot - 26 - 40 * Math.sin(Math.min(1, u) * Math.PI)
    const rows = [' KW', ' K ', 'EEE', 'pop', 'ppp']
    const inks = { K: '#0b0f22', W: '#fffdf2', E: '#ffcc87', p: '#c57351', o: '#ffdf85' }
    dotted(b, s, it.land, { at: dotAt(s, it.x, y, 16), size: 16, rows, inks })
    const box = { left: it.x - 26, right: it.x + 26, top: y - 72, bottom: y }
    seenIn(s, it.land, box, () => shaft(b.ctx, it.x, y))
  }
  return own
}

/** Whoever has sat still for long before the sun or the moon sees it wink. `look/far.js` draws it. */
export const wink = (options) => ({
  act: {
    name: 'wink',
    fade: 0.1,
    begin: () => {},
    hold(it) {
      it.over = true
    },
    step(it) {
      const { age, land } = it
      land.state.wink = age < 0.4 ? age / 0.4 : age < 0.75 ? 1 : Math.max(0, 1 - (age - 0.75) / 0.5)
      if (age < 1.3) return
      land.state.wink = 0
      it.over = true
    },
    paint: () => {},
  },
  ...options,
})

// She has to fall so far for the hills to feel it.
const deep = 210
/**
 * The far hills are only leant there. When she comes down hard a piece of them slips by two dots, and after a
 * while somebody pushes it up again. Once in each visit.
 */
export const slip = (options) => ({
  act: {
    name: 'slip',
    start(it) {
      it.top = null
      it.stay = -1
    },
    hold: (it, w) => (it.land.state.slip = null),
    step(it, w) {
      const h = w.hero
      const { state } = it.land
      if (h.ground || h.ride || h.hold) {
        const fell = it.top !== null && h.ground && h.y - it.top > deep
        it.top = h.y
        if (fell && !state.slip && it.stay !== w.visits(it.land.id)) {
          it.stay = w.visits(it.land.id)
          it.since = w.time
          state.slip = { x: it.homeX, down: 0 }
          state.slip.x = (h.x - (it.land.shifted ?? 0)) * it.layer.rate
        }
      } else it.top = Math.min(it.top ?? h.y, h.y)
      if (!state.slip) return
      const age = w.time - it.since
      const down = age < 0.5 ? 0 : age < 8 ? 64 : age < 8.7 ? 32 : 0
      if (down !== state.slip.down) w.noise(down === 64 ? 'behind:thud' : 'behind:clack', h.x, h.y - 60)
      state.slip.down = down
      if (age > 9) state.slip = null
    },
    paint: () => {},
  },
  ...options,
})

const sitting = still(56, 40, ({ d }) => {
  const ink = '#11172f'
  d(ink, 4, 22, 48, 4)
  d('#b0805a', 5, 23, 46, 1)
  for (const v of [8, 14]) d('#84614f', 5, v, 46, 4)
  for (const x of [7, 46]) d(ink, x, 8, 3, 32)
  // Small, black and white, with something square in both hands.
  d(ink, 20, 2, 11, 10)
  d('#fffdf2', 25, 6, 5, 5)
  d(ink, 28, 7, 1, 2)
  d(ink, 20, 12, 10, 10)
  d(ink, 28, 20, 8, 3)
  d(ink, 34, 21, 3, 11)
  d('#8f9a86', 31, 13, 7, 6)
  d('#d6f0e0', 32, 14, 5, 3)
})

/** Somebody on a bench, very far off, once the light of the ring at the jetty has reached it. */
export const farBench = (options) => ({
  act: {
    name: 'far-bench',
    fade: 1.6,
    paint(it, b, s) {
      const foot = groundAt(it, it.x) + 2
      if (!s.w.on(it.land, 'farbench')) return
      const nod = smooth(Math.min(1, it.age / 2))
      const box = { left: it.x - 28, right: it.x + 28, top: foot - 40, bottom: foot }
      seenIn(s, it.land, box, () => sitting(b.ctx, it.x, foot))
      s.shine(it.x, foot - 20, 44, 0xffd986, 0.6 * nod)
    },
  },
  ...options,
})
