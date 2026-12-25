import { ink, rose, red, peach, cream } from '../../../../art/brush.js'
import { plot } from './pictures.js'
import { load } from './load.js'
import { tones } from './gnome.js'

const R = Math.round

const spines = ['...K..K..K......', '.KKRKKRKKRKK....', '.KYRKYRKYRRRKK..', 'KRMRRMRRMRRSSSK.']
const nose = ['KKK..', 'SSKK.', 'KSSSK', 'SSSKK', 'SSKK.']

function paintHatbox({ d }, w, h) {
  d(ink, 0, 4, w, h - 4)
  d('#c98f86', 1, 6, w - 2, h - 7)
  for (const x of [2, 6, 10, 14]) d('#f3d3b0', x, 6, 2, h - 7)
  d('#8f5a67', 13, 6, 2, h - 7)
  d(ink, 0, 4, w, 3)
  d(peach, 1, 5, w - 2)
  d(red, 7, 6, 2, h - 7)
  d(ink, 5, 8, 6, 3)
  d('#cf6a5d', 5, 8, 2, 2)
  d('#cf6a5d', 9, 8, 2, 2)
  d(cream, 7, 8, 2, 2)
}

/**
 * A hat box with a hedgehog asleep in it. A bump or any noise nearby wakes it: it puts its
 * nose out for a moment (`it.awake` counts the seconds down) and then sleeps on.
 */
export const hatbox = (more = {}) =>
  load({
    name: 'hatbox',
    w: 16,
    h: 14,
    paint: paintHatbox,
    start: (it) => (it.awake = 0),
    step: (it, w, dt) => (it.awake = Math.max(0, it.awake - dt)),
    hear: (it, w, { by }) => by !== it && (it.awake = 2.4),
    onLand: (it, w, speed) => speed > 110 && (it.awake = 3.2),
    live(it, b, w, t, x, y) {
      const up = it.awake > 0
      const breath = up || (!w.reduced && Math.sin(t * 1.7 + it.homeX) > 0.2) ? 1 : 0
      plot(b, spines, tones, x - 8, y - 14 - breath)
      if (breath) b.d(rose, x - 6, y - 10, 9)
      if (up) plot(b, nose, tones, x + 3, y - 14)
      if (up && it.awake % 1.6 > 0.2) b.d(ink, x + 4, y - 13)
      if (up || w.reduced) return
      const n = (t * 0.45 + it.homeX * 0.1) % 1
      if (n < 0.7) b.d('#8993ae', x + 5 + R(3 * n), y - 15 - R(n * 14), n < 0.35 ? 1 : 2)
    },
    ...more,
  })
