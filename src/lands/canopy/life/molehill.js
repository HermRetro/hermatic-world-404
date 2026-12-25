import { ink } from '../../../art/brush.js'
import { pose } from '../../kit/parts/creatures/art.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { at } from '../../kit/place.js'
import { prompts } from '../../words.js'

// The only molehill there is in a tree. He looks out, looks at the view, looks at her, and shuts the lid.
const R = Math.round
const earth = ['#5a3a44', '#85564f', '#b98567']
const heap = still(34, 14, (b, w, h) => {
  for (let v = 0; v < 11; v++) {
    const half = R(15 * Math.sqrt(1 - ((10 - v) / 11) ** 2)) + 1
    b.d(ink, w / 2 - half - 1, h - 12 + v, 2 * half + 2, 2)
    b.d(earth[1], w / 2 - half, h - 11 + v, 2 * half, 1)
    b.d(earth[2], w / 2 - half, h - 11 + v, half, 1)
  }
  for (let n = 0; n < 14; n++)
    b.d(earth[n % 2 ? 0 : 2], w / 2 - 12 + b.rnd() * 24, h - 1 - b.rnd() * 8, 2)
})
const front = pose([
  '...KKKKKK...',
  '..KNVNNNNK..',
  '.KNVNNNNNNK.',
  '.KNNKNNKNNK.',
  '.KNNNrrNNNK.',
  '.KNNNrrNNNK.',
  'KCKNNNNNNKCK',
  'KCCKNNNNKCCK',
])
const aside = pose([
  '...KKKKK....',
  '..KNVNNNKK..',
  '.KNVNNNKNNK.',
  '.KNNNNNNNrrK',
  '.KNNNNNNNNK.',
  '.KNNNNNNNK..',
  'KCKNNNNNNKCK',
  'KCCKNNNNKCCK',
])
const lasts = 4.4

const kind = {
  layer: 0,
  reach: 14,
  start: (it) => void Object.assign(it, { up: 0, asked: -99 }),
  prompt: (it, w) => (!w.carried && w.time - it.asked > lasts ? prompts.knock : null),
  use(it, w) {
    it.asked = w.time
    w.noise('knock', it.x, it.y)
    w.noise('dig', it.x, it.y)
    done(w, it, { sets: 'mole' })
    return 'operate'
  },
  step(it, w, dt) {
    const age = w.time - it.asked
    const goal = age > 0.4 && age < 3.6 ? 1 : 0
    const before = it.up
    it.up += Math.max(-dt * 6, Math.min(dt * 4, goal - it.up))
    if (before > 0 && it.up <= 0) w.noise('shut', it.x, it.y, { volume: 0.5 })
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    const age = w.time - it.asked
    const h = w.hero
    if (it.up > 0.05) {
      const draw = age > 2.4 ? front : aside
      const shown = R(8 * it.up)
      draw(b, x, y - 9 + R(8 * (1 - it.up)), age < 1.5 ? -1 : age < 2.4 ? 1 : Math.sign(h.x - x) || 1, undefined, shown) // prettier-ignore
    }
    heap(b.ctx, x, y)
    // The lid: a slice of bark on a hinge of root.
    const tilt = R(7 * it.up)
    b.line(ink, x - 8, y - 11, x + 8 - tilt, y - 11 - tilt * 1.6, 4)
    b.line('#9f514b', x - 7, y - 11, x + 7 - tilt, y - 11 - tilt * 1.6, 2)
  },
}
export const molehill = at(95, 12, { kind, id: 'molehill', w: 30, h: 14 })
