import { drawStranger } from '../look/stranger.js'
import { chalk, ink, silk } from '../look/tones.js'

// Since there is a bridge they come to see the evening. One more sits at the end of the road each time she
// returns, up to five. They lift no hats, for they are busy looking.
const R = Math.round
const S = Math.sin
const most = 5
const unseen = 420
// Where each sits, in pixels from the first, and what he has brought.
const seats = [
  { u: 8 },
  { u: -14, brings: 'rug' },
  { u: -126, brings: 'flask' },
  { u: -106, small: true },
  { u: -152, brings: 'chair' },
]

const brought = {
  rug({ d }, x, y) {
    d(ink, x - 12, y - 2, 30, 3)
    for (let n = 0; n < 7; n++) d(n % 2 ? silk[1] : chalk[0], x - 11 + n * 4, y - 1, 4, 1)
  },
  flask({ d }, x, y) {
    d(ink, x - 13, y - 12, 6, 12)
    d(silk[1], x - 12, y - 11, 4, 10)
    d(chalk[0], x - 12, y - 11, 4, 2)
  },
  // Out of the queue.
  chair({ line, d }, x, y) {
    line(ink, x - 8, y, x + 8, y - 11, 3)
    line(ink, x + 8, y, x - 8, y - 11, 3)
    line(ink, x - 8, y - 11, x - 11, y - 28, 3)
    line(silk[2], x - 9, y - 12, x - 11, y - 27)
    d(silk[1], x - 9, y - 12, 17, 2)
  },
}

const kind = {
  always: true,
  layer: 1,
  start: (it) => (it.looks = 0),
  // One more for each time she comes back, and never while anybody is looking.
  step(it, w) {
    const { kept } = it.land
    const now = w.visits(it.land.id)
    if (kept.guests >= most || kept.came === now || !w.on(it.land, 'bridge')) return
    if (Math.abs(w.hero.x - it.x) < unseen) return
    kept.guests++
    kept.came = now
    w.save()
  },
  hear(it, w, { name }) {
    if (name === 'bell') it.looks = w.time + 2.5
  },
  paint(it, b, w, t) {
    for (const [n, { u, brings, small }] of seats.slice(0, it.land.kept.guests).entries()) {
      const [x, y] = [R(it.x) + u, R(it.y)]
      brought[brings]?.(b, x, y)
      const up = brings === 'chair' ? 11 : 0
      const { ctx } = b
      ctx.save()
      ctx.translate(x, y - up)
      if (small) ctx.scale(0.75, 0.75)
      // A bell, and for a moment they look the other way.
      const away = w.time < it.looks && n % 2 === 0
      const nod = !w.reduced && S(t * 0.5 + n * 2) > 0.9 ? 0.12 : 0
      drawStranger(b, 0, 0, { dir: away ? -1 : 1, sits: 1, bow: nod, wears: false })
      ctx.restore()
    }
  },
}

/** The last seat by the drop. How many there are is `land.kept.guests`. */
export const visitors = () => ({ kind, era: 'now', free: true, w: 200, h: 40 })
