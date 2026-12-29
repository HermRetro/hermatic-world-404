import { since } from './being.js'
import { blinks } from './manners.js'
import { footingAt, cast, hull, limb, pose, redraw, sided } from './art.js'
import { stroller, plain } from './stroller.js'
import { ink } from '../../../../art/brush.js'

const fur = ['#c98a5e', '#98604f', '#6b4048', '#4a2d42']
const body = cast(34, 16, 19, (d) => {
  hull(
    d,
    [
      [-17, -6, -4],
      [-10, -9, -4],
      [-5, -11, -3],
      [2, -10, -3],
      [9, -11, -5],
      [11, -10, -6],
    ],
    fur,
  )
  d('#e7b980', 4, -6, 6, 2)
  d('#ffdeb0', 8, -8, 3, 3)
  d(fur[0], -7, -10, 5)
})
const face = [
  '..KKK.KKKK....',
  '.KLrKKooooKK..',
  '.KBLooooooLLK.',
  'KLLLooLLKwLLK.',
  'KLLLLLLLKKYYKK',
  'KBLLLLYYYYwwKK',
  '.KBLLYYwwwwYK.',
  '..KBLYYYKKKK..',
  '...KKYYYYKK...',
  '.....KKKK.....',
]
const head = pose(face, { foot: 5 })
const shut = pose(redraw(face, 3, 'KLLLooLLLLLLK.', 'KLLLLLLKKKYYKK'), { foot: 5 })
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
    const arch = it.pace && !w.reduced ? Math.round(Math.sin(it.gait * 0.2)) : 0
    const playing = !it.pace && act > 0.15 && it.groundAt && !w.reduced
    // The muzzle lifts to follow the stone. The paw and stone share the
    // same release point a whisker's length beyond the nose.
    const toss = playing ? Math.sin(Math.min(1, (act - 0.15) / 1.35) * Math.PI) : 0
    const lift = Math.round(toss * 3)
    for (const [n, u] of [-8, 8, -5, 5].entries()) {
      const phase = it.gait * 0.21 + (n === 1 || n === 2 ? Math.PI : 0)
      const foot = u + (it.pace ? Math.round(Math.sin(phase) * 3) : 0)
      const sole = footingAt(it, foot) - (it.pace ? Math.max(0, Math.round(2 * Math.cos(phase))) : 0)
      limb(d, n < 2 ? fur[3] : fur[2], u, -6, foot, sole - 3, 2, 1)
      d(ink, foot, sole - 2, 4, 2)
      d(fur[1], foot, sole - 2, 3)
    }
    const tip = Math.min(-2, footingAt(it, -22) - 3) - arch
    limb(d, fur[2], -16, -6 + arch, -23, tip, 2, 1)
    d(fur[0], -22, tip, 3)
    body(b, x, y + arch, dir, it.dye)
    limb(d, fur[1], 7, -9, 10, -10 - lift, 4, 1)
    if (playing) {
      limb(d, fur[2], 8, -5, 19, -4 - lift, 2, 1)
      d(fur[0], 18, -4 - lift, 3)
      stone(b, x + dir * 21, y - 4 - lift - Math.round(10 * toss), dir)
    }
    ;(blinks(it, t) ? shut : head)(b, x + dir * 11, y - 4 - lift - arch, dir, it.dye)
  },
})

/** An otter. At a place with water it lies on its back and plays with a stone, on land it lopes about. */
export const otter = (options = {}) => ({ kind, ...plain, w: 26, h: 10, range: 90, ...options })
