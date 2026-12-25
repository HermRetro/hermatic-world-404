import { cream, ink, peach } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { at } from '../../kit/place.js'
import { toward } from '../../kit/numbers.js'
import { prompts } from '../../words.js'

// Three things on the long floor that do what they were made for, and nothing else.
const R = Math.round

const standing =
  (kind, id, w, h) =>
  (col, dx = 0) =>
    at(col, 33, { kind: { layer: -1, reach: 15, ...kind }, id, era: 'now', free: true, dx, w, h })

// ---- The hand brake of the Guard's Van. It goes round and round, and catches on nothing.

const spin = 2.4
const column = still(30, 46, ({ d }, w, h) => {
  d(ink, 10, 12, 10, h - 12)
  d('#4d5a86', 11, 12, 8, h - 13)
  d('#8993ae', 11, 12, 2, h - 13)
  d(ink, 4, h - 6, 22, 6)
  d('#303a63', 5, h - 5, 20, 4)
  for (const x of [6, 21]) d('#c57351', x, h - 4, 3, 2)
})

export const handBrake = standing(
  {
    start(it) {
      it.angle = it.pace = 0
    },
    prompt: () => prompts.turn,
    use(it, w) {
      it.pace = Math.min(2 * spin, it.pace + spin)
      it.clicked = 0
      w.noise('ratchet', it.x, it.y - 34)
      return 'operate'
    },
    step(it, w, dt) {
      if (!it.pace) return
      it.pace = toward(it.pace, 0, dt * 1.3)
      const before = Math.floor(it.angle * 2)
      it.angle += it.pace * dt * 3
      if (Math.floor(it.angle * 2) !== before) w.noise('tick', it.x, it.y - 34, { volume: 0.5 })
    },
    paint(it, b, w) {
      column(b.ctx, it.x, it.y)
      const [x, y] = [R(it.x), R(it.y) - 36]
      // The wheel lies nearly flat: one sees its rim from the side, and the knob go round on it.
      b.disk(ink, x, y, 14, 5)
      b.disk('#c75b55', x, y, 13, 4)
      b.disk(ink, x, y, 9, 2)
      b.d('#ffcc87', x - 8, y - 4, 15, 1)
      const turn = w.reduced ? R(it.angle) : it.angle
      const [u, v] = [R(x + 11 * Math.cos(turn)), R(y + 3 * Math.sin(turn))]
      b.d(ink, u - 2, v - 7, 5, 8)
      b.d('#ffcc87', u - 1, v - 6, 3, 6)
    },
  },
  'hand-brake',
  30,
  46,
)

// ---- The chest of the Cold Van. In it burns a small light, and it snows as long as the lid is up.

const box = still(52, 28, ({ d }, w, h) => {
  d(ink, 0, 4, w, h - 4)
  d('#7fb6c6', 1, 5, w - 2, h - 7)
  d('#a9d3d8', 1, 5, w - 2, 2)
  d('#3f7f97', 1, h - 6, w - 2, 4)
  for (const x of [5, w - 9]) d('#f0f6ee', x, 5, 4, h - 8)
  d(ink, 22, 10, 9, 7)
  d('#c57351', 23, 11, 7, 5)
})
const flakes = ['#f0f6ee', '#a9d3d8', '#ffffff']

export const iceChest = standing(
  {
    layer: -2,
    start(it) {
      it.lid = it.fell = 0
      it.open = false
    },
    light: (it) => (it.lid > 0.4 ? { x: it.x, y: it.y - 26, radius: 40 } : null),
    prompt: (it) => (it.open ? prompts.close : prompts.open),
    use(it, w) {
      it.open = !it.open
      w.noise('creak', it.x, it.y - 24)
      return 'operate'
    },
    step(it, w, dt) {
      const goal = Number(it.open)
      if (it.lid !== goal) {
        it.lid = w.reduced ? goal : toward(it.lid, goal, dt * 3)
        if (!it.open && it.lid === 0) w.noise('knock', it.x, it.y - 24, { soft: true })
      }
      it.fell += it.lid === 1 ? dt : 0
      if (it.fell < 0.35 || w.reduced) return
      it.fell = 0
      w.puff({ x: it.x, y: it.y - 26, vy: -22, spread: 40, count: 1, life: 1.6, colors: flakes })
    },
    paint(it, { d, ctx }) {
      const [x, y] = [R(it.x), R(it.y)]
      const up = R(20 * it.lid)
      // The lid stands up against the wall, white on its inner side.
      d(ink, x - 27, y - 27 - up, 54, 5 + up)
      d(up ? '#f0f6ee' : '#a9d3d8', x - 26, y - 26 - up, 52, 3 + up)
      if (up > 6) {
        d('#a9d3d8', x - 22, y - 23 - up, 44, up - 4)
        d('#fff3bb', x - 25, y - 25, 50, 2)
      }
      box(ctx, it.x, it.y)
      if (up > 6) d('#fff3bb', x - 25, y - 24, 50, 1)
    },
  },
  'ice-chest',
  54,
  48,
)

// ---- The stamp of the Mail Van. It marks every letter the same, and there is always one more.

const cycle = 0.7
const most = 7
const desk = still(44, 30, ({ d }, w, h) => {
  d(ink, 0, 8, w, 6)
  d('#c57351', 1, 9, w - 2, 4)
  d('#ffcc87', 1, 9, w - 2, 1)
  for (const x of [4, w - 9]) {
    d(ink, x, 14, 5, h - 14)
    d('#7c4650', x + 1, 14, 3, h - 14)
  }
  d('#7c4650', 6, 22, w - 12, 2)
})

export const stamper = standing(
  {
    start(it) {
      it.t = cycle
      it.letters = 2
    },
    prompt: (it) => (it.t < cycle ? null : prompts.press),
    use(it, w) {
      it.t = 0
      w.call('thud', it.x, it.y - 26, it, 90)
      return 'operate'
    },
    step(it, w, dt) {
      if (it.t >= cycle) return
      it.t += dt
      if (it.t < cycle) return
      it.letters = (it.letters % most) + 1
      w.noise('paper', it.x + 12, it.y - 26)
    },
    paint(it, { d, ctx }) {
      desk(ctx, it.x, it.y)
      const [x, y] = [R(it.x), R(it.y) - 22]
      for (let n = 0; n < it.letters; n++) {
        d(ink, x + 4, y - 2 - n * 2, 15, 2)
        d(n % 3 ? cream : '#a9d3d8', x + 5, y - 2 - n * 2, 13, 1)
      }
      const { t } = it
      // One under the stamp, on its way to the pile once it is marked.
      const slid = t < 0.35 || t >= cycle ? 0 : R((26 * (t - 0.35)) / 0.35)
      d(ink, x - 19 + slid, y - 2, 15, 2)
      d(cream, x - 18 + slid, y - 2, 13, 1)
      if (t < cycle && t > 0.1) d('#c75b55', x - 9 + slid, y - 2, 3, 1)
      const down = t < 0.1 ? R(80 * t) : t < 0.35 ? 8 - R(32 * (t - 0.1)) : 0
      d(ink, x - 21, y - 26, 4, 26)
      d('#8993ae', x - 20, y - 25, 2, 25)
      d(ink, x - 21, y - 27, 15, 4)
      d('#4d5a86', x - 13, y - 23, 4, 9 + down)
      d(ink, x - 16, y - 15 + down, 10, 5)
      d('#c75b55', x - 15, y - 14 + down, 8, 3)
      d(peach, x - 13, y - 30 + down, 5, 4)
    },
  },
  'stamp',
  44,
  48,
)
