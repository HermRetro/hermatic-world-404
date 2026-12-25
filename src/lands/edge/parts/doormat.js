import { still } from '../../kit/paint/decor.js'
import { plot } from '../../kit/parts/loads/pictures.js'
import { load } from '../../kit/parts/loads/load.js'
import { done } from '../../kit/parts/finds/done.js'

// What somebody has put where the road comes down: a mat, an iron for the heels, and one boot.
const R = Math.round
const ink = '#2b2b48'

const weave = still(80, 6, ({ d }) => {
  d(ink, 0, 1, 80, 5)
  d('#7c5a68', 1, 2, 78, 4)
  for (let x = 1; x < 79; x += 3) d('#a67a78', x, 2 + ((x >> 1) % 2), 2, 2)
  d('#c9a08f', 1, 1, 78, 1)
  d('#c57351', 6, 2, 3, 4)
  d('#c57351', 71, 2, 3, 4)
  for (let y = 2; y < 6; y += 2) for (const x of [0, 79]) d('#ead0b4', x, y)
})
const dust = ['#fff3e2', '#cfbcc2', '#a998ab']

const matKind = {
  layer: -5,
  reach: 6,
  start: (it) => (it.beaten = -9),
  prompt: (it, w) =>
    w.boxes.some((b) => b.top === it.y - 16 && b.left < it.x && b.right > it.x) ? null : 'Beat',
  wants: () => null,
  use(it, w) {
    it.beaten = w.time
    w.call('cloth', it.x, it.y, it, 160)
    w.puff({ x: it.x, y: it.y - 3, wide: 36, count: 16, vy: -34, spread: 26, life: 1.4, colors: dust })
    return 'operate'
  },
  paint(it, b, w) {
    const up = !w.reduced && w.time - it.beaten < 0.18 ? 2 : 0
    weave(b.ctx, it.x, it.y - up)
  },
}
/** It lies exactly where the road lands. E beats the dust out of it. */
export const mat = (more) => ({ kind: matKind, w: 80, h: 6, ...more })

const iron = still(20, 14, ({ d }) => {
  for (const x of [3, 15]) {
    d(ink, x - 1, 3, 4, 11)
    d('#7c7290', x, 3, 1, 10)
  }
  d(ink, 1, 6, 18, 4)
  d('#a998ab', 2, 7, 16, 1)
  d('#cfbcc2', 5, 5, 7, 1)
})
/** An iron to scrape heels on. */
export const scraper = (more) => ({
  kind: { layer: -2, paint: (it, b) => iron(b.ctx, it.x, it.y) },
  w: 20,
  h: 14,
  ...more,
})

const leather = [
  '..KKKKKK......',
  '.KHHHHHKK.....',
  '.KLBBBBDK.....',
  '.KLBBBBDK.....',
  '.KLBBBBDK.....',
  '.KLBBBBDK.....',
  '.KLBBBBBKKK...',
  '.KLBBBBBBBBKK.',
  'KKLBBBBBBBBBDK',
  'KBBBBBBBBBBBDK',
  'KKKKKKKKKKKKKK',
  '.KKK.....KKKK.',
]
const tones = { K: ink, H: '#ead0b4', L: '#c9a08f', B: '#7c5a68', D: '#5e4659' }
/** One boot. It is light and flies well, and a bell does not mind what strikes it. */
export const boot = (more) =>
  load({ name: 'boot', w: 14, h: 12, weight: 0.5, paint: (b) => plot(b, leather, tones), ...more })

const wayKind = {
  always: true,
  layer: -6,
  step(it, w) {
    if (w.kept(it)) return
    const slab = (it.slab ??= it.land.things.find((one) => one.name === it.of))
    if (slab.mode === 'homing') it.coming = w.rests(w.hero?.ground, slab)
    else if (slab.mode === 'home' && it.coming) done(w, it, { x: slab.x, y: slab.y })
    else it.coming = false
  },
  // The marks of its way stay in the air of the shaft for good, and a bell under them, scratched into the wall.
  paint(it, { d, line }, w) {
    if (!w.kept(it)) return
    const [x, top] = [R(it.x), R(it.y) - it.h]
    for (let y = top + 28; y < it.y - 40; y += 24) {
      d('#a998ab', x - 1, y, 3, 3)
      d('#fff6ea', x - 1, y, 2, 2)
    }
    const y = it.y - 26
    for (const at of [
      [0, -9, -8, 5],
      [0, -9, 8, 5],
      [-8, 5, 5, 5],
    ])
      line('#cfbcc2', x + at[0], y + at[1], x + at[2], y + at[3])
  },
}
/** What stays once a slab, by its name `of`, has been called home with her on it. */
export const wayHome = (more) => ({ kind: wayKind, w: 80, h: 160, ...more })
