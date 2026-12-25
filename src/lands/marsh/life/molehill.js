import { ink } from '../../../art/brush.js'
import { pose } from '../../kit/parts/creatures/art.js'
import { still } from '../../kit/paint/decor.js'
import { prompts } from '../../words.js'
import { murmurs } from '../texts.js'

// A molehill in the middle of the floor of the ticket cabin. The moles have come for the takings, and are still
// at it behind the shutter: whoever stands there quietly can hear them count.
const R = Math.round
const earth = ['#3a2338', '#5a3a44', '#7d5450']
const heap = still(34, 16, (b, w, h) => {
  for (let v = 0; v < 13; v++) {
    const half = R(15 * Math.sqrt(1 - ((12 - v) / 13) ** 2)) + 1
    b.d(ink, w / 2 - half - 1, h - 14 + v, 2 * half + 2, 2)
    b.d(earth[1], w / 2 - half, h - 13 + v, 2 * half, 1)
    b.d(earth[2], w / 2 - half, h - 13 + v, half, 1)
  }
  for (let n = 0; n < 16; n++)
    b.d(earth[n % 2 ? 0 : 2], w / 2 - 12 + b.rnd() * 24, h - 1 - b.rnd() * 9, 2, 1)
})
const mole = pose([
  '...KKKKKK...',
  '..KNVNNNNK..',
  '.KNVNNNNNNK.',
  '.KNNKNNKNNK.',
  '.KNNNrrNNNK.',
  '.KNNNrrNNNK.',
  'KCKNNNNNNKCK',
  'KCCKNNNNKCCK',
])
const kind = {
  layer: 0,
  reach: 14,
  start: (it) => Object.assign(it, { up: 0, asked: -99, next: 0 }),
  prompt: (it, w) => (w.meets(it) && w.time - it.asked > 3 ? prompts.knock : null),
  use(it, w) {
    it.asked = w.time
    w.noise('knock', it.x, it.y)
    w.noise('dig', it.x, it.y)
    return 'operate'
  },
  step(it, w, dt) {
    if (!w.meets(it)) return
    const age = w.time - it.asked
    const goal = age > 0.3 && age < 2.4 ? 1 : 0
    it.up += Math.max(-dt * 5, Math.min(dt * 4, goal - it.up))
    const h = w.hero
    if (w.line || w.paper || w.time < it.next || age < 4) return
    if (Math.abs(h.x - it.x) > 60 || Math.abs(h.y - it.y) > 60 || h.vx) return
    it.next = w.time + 36
    w.say(murmurs.takings, it, { murmur: true })
  },
  paint(it, b, w) {
    if (!w.meets(it)) return
    const [x, y] = [R(it.x), R(it.y)]
    if (it.up > 0.05) mole(b, x, y - 11 + R(8 * (1 - it.up)), 1, undefined, R(8 * it.up))
    heap(b.ctx, x, y)
    // A coin of theirs for size.
    b.d(ink, x + 9, y - 4, 5, 4)
    b.d('#efa855', x + 10, y - 3, 3, 2)
  },
}

export const molehill = (options) => ({ id: 'molehill', kind, w: 30, h: 14, ...options })
