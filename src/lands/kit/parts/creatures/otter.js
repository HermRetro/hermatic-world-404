import { since } from './being.js'
import { blinks } from './manners.js'
import { cast, hull, limb, pose, sided } from './art.js'
import { stroller, plain } from './stroller.js'
import { ink } from '../../../../art/brush.js'

const fur = ['#c98a5e', '#98604f', '#6b4048', '#4a2d42']
const body = cast(40, 14, 22, (d) => {
  hull(
    d,
    [
      [-20, -5, -3],
      [-12, -7, -3],
      [-5, -10, -3],
      [3, -9, -3],
      [9, -10, -4],
    ],
    fur,
  )
})
const head = pose(
  ['..KKKK...', '.KLKLLKK.', 'KLLLLLLLK', 'KLLKwLLKK', 'KBLKKLwwK', '.KBLwwwK.', '..KKKKK..'],
  { foot: 3 },
)
// On its back: a face, two paws, a stone, and toes.
const floating = pose(
  [
    '....KKKK..............KK..',
    '...KLLLLK...KKKK.....KLLK.',
    '..KKLKLLKK.KLwwLKK.KKKLK..',
    '.KLrKwwLLKKLwwwwwLKLLLKKKK',
    '.KLKwwwLwwwwwwwwwwwwLLBBBK',
    '..KKLLLwwwwwwwwwwwwLLBKKK.',
    '....KKKLLLLLLLLLLLLBKK....',
    '.......KKKKKKKKKKKK.......',
  ],
  { foot: 13 },
)
const stone = pose(['.KKKK.', 'KsswgK', 'KgsggK', '.KKKK.'], { foot: 3 })

const kind = stroller('otter', {
  swims: true,
  pace: 30,
  run: 80,
  acts: 3.2,
  hum: () => null,
  paint(it, b, w, t) {
    const { x, y, dir } = it
    const act = it.mood === 'act' ? since(it) : 0
    if (it.afloat) {
      const bob = w.reduced ? 0 : Math.round(Math.sin(t * 1.4 + it.homeX))
      floating(b, x, y + 4 + bob, dir, it.dye)
      // It throws its stone a hand high and catches it, nearly always on its paws.
      const toss = act && !w.reduced ? Math.abs(Math.sin((act / 1.6) * Math.PI)) * 11 : 0
      stone(b, x + dir, y - 1 + bob - Math.round(toss), dir)
      b.d('#99e3ca', x - 17, y + 2, 5, 1)
      b.d('#99e3ca', x + 13, y + 2, 5, 1)
      return b.d('#4a9392', x - 8, y + 5, 16, 1)
    }
    const d = sided(b, x, y, dir)
    const arch = it.pace && !w.reduced ? Math.round(Math.sin(it.gait * 0.2) * 1.5) : 0
    for (const [n, u] of [-7, -4, 4, 7].entries()) {
      const swing = it.pace ? Math.sin(it.gait * 0.2 + (u < 0 ? 0 : 1.6) + n * 0.4) * 3 : 0
      limb(d, fur[2], u, -4, u + swing, -2, 2, 1)
    }
    limb(d, fur[2], -18, -6 + arch, -25, -3 - arch, 2, 1)
    body(b, x, y - 1 + arch, dir, it.dye)
    head(b, x + dir * 12, y - 5 - arch, dir, it.dye)
    d(ink, 17, -9 - arch, 1, 1)
    if (blinks(it, t)) d('#98544e', 12, -9 - arch, 2, 1)
  },
})

/** An otter. At a place with water it lies on its back and plays with a stone, on land it lopes about. */
export const otter = (options = {}) => ({ kind, ...plain, w: 26, h: 10, range: 90, ...options })
