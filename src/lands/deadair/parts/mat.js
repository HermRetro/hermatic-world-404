import { ink } from '../../../art/brush.js'
import { load } from '../../kit/parts/loads/load.js'
import { belongs } from './belongs.js'

const coir = ['#7f4a40', '#c98462', '#e8b27c']
const flat = ({ d }) => {
  d(ink, -4, 0, 28, 5)
  d(coir[1], -3, 1, 26, 3)
  d(coir[2], -3, 0, 26, 1)
  for (let x = -3; x < 23; x += 2) d(coir[0], x, 3, 1, 2)
  // From the side a word is only eight dark marks.
  for (let x = -1; x < 22; x += 3) d(coir[0], x, 1, 2, 1)
}
// Over her headphones it hangs down at both ends.
const draped = ({ d }) => {
  for (let i = 0; i < 28; i++) {
    const down = Math.max(0, Math.abs(i - 13.5) - 6) * 0.8
    const y = Math.round(down) - 5
    d(ink, i - 4, y - 1, 1, 7)
    d(coir[1], i - 4, y, 1, 4)
    d(coir[2], i - 4, y, 1, 1)
    if (i % 2) d(coir[0], i - 4, y + 4, 1, 2)
  }
}

/** The doormat of the Serial. `ruffle` seconds long somebody wipes his feet on it. */
export const mat = ({ from, fixed, ...more }) =>
  belongs(
    {
      ...load({
        name: 'mat',
        w: 20,
        h: 5,
        weight: 0.3,
        paint: [flat, draped],
        start(it) {
          it.ruffle = 0
          it.called = -Infinity
        },
        // The invitation belongs to this doorway. Dot's previous position
        // can be a whole mountain away after loading a campfire.
        hear(it, w, { name, by }) {
          if (name !== 'whistle' || by !== w.hero || !it.under || w.carried === it || w.hero.old) return
          it.called = w.time
          it.ruffle = 0.45
        },
        step(it, w, dt) {
          it.pose = w.carried === it ? 1 : 0
          if (!it.ruffle) return
          it.ruffle = Math.max(0, it.ruffle - dt)
          it.slipX = w.reduced ? 0 : Math.round(Math.sin(w.time * 13) * 2)
          if (w.ticks % 10) return
          w.puff({
            x: it.x,
            y: it.y - 3,
            wide: 12,
            spread: 30,
            vy: -18,
            count: 2,
            life: 0.4,
            colors: ['#fff8e0', '#8d9cc4'],
          })
          if (w.ticks % 40 === 0) w.call('rustle', it.x, it.y - 4, it, 160)
        },
        ...more,
      }),
      clears: 24,
    },
    { from, fixed },
  )
