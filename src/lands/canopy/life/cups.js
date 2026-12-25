import { cream, ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { toy } from '../../kit/parts/toy.js'

// Two cups on the back of the bench at the tip of the bough, from the evening on. Since a letter has come from the
// wheat fields the one at the outer end steams, and it stays out in the morning.
const R = Math.round
const rail = 25
const late = (w) => w.hour() >= 17 && w.hour() < 23
const written = (w) => w.found.has('sent:ash')
const out = {
  first: (w) => late(w),
  second: (w) => late(w) || written(w),
}

function cup(b, x, y, tones) {
  b.d(ink, x - 5, y - 8, 9, 8)
  b.d(tones[0], x - 4, y - 7, 7, 6)
  b.d(tones[1], x - 4, y - 7, 2, 6)
  b.d(cream, x - 4, y - 7, 7, 1)
  b.d(ink, x + 4, y - 6, 2, 4)
}
const glazes = { first: ['#4d7a56', '#8fae62'], second: ['#2f7f97', '#a5d8d8'] }

const one = (which, aside, lives = null) =>
  at(
    175,
    26,
    toy({
      id: 'cup-' + which,
      w: 10,
      h: 10,
      free: true,
      layer: 3,
      reach: 9,
      when: out[which],
      word: 'Tap',
      lasts: 1.2,
      does: (it, w) => void w.noise('glass-note', it.x, it.y, { note: aside > 0 ? 2 : 0, volume: 0.6 }),
      lives(it, w) {
        it.stands ??= it.land.things.find((thing) => thing.id === it.land.id + '/bench')
        const y = it.stands.kind.floor(it.stands, it.homeX, w)
        if (y !== null) it.y = y - rail
        lives?.(it, w)
      },
      paint(b, x, y, u, it, t) {
        cup(b, x + R(Math.sin(u * 25) * (1 - u)), y, glazes[which])
        if (which !== 'second' || !it.warm) return
        for (let n = 0; n < 3; n++) {
          const up = (t * 0.5 + n / 3) % 1
          b.d(cream, x - 2 + n * 2 + R(Math.sin(t * 2 + n)), y - 10 - R(up * 9), 1, up < 0.6 ? 2 : 1)
        }
      },
      dx: aside,
    }),
  )

// Warm only while somebody waits for it to be drunk.
const steams = (it, w) => void (it.warm = written(w) && late(w))
export const cups = [one('first', 17), one('second', -17, steams)].flat()
