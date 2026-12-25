import { behindOf, sound } from '../../kit/behind/stage.js'
import { living } from '../../kit/screen/effects.js'
import { noisy } from '../look/ghosts.js'
import { lookOf, names } from './where.js'

// On the hour every programme makes room for the clock. Five short tones and a long one, and it is gone.
const [size, half] = [152, 76]
const face = noisy(size, size, ({ d, disk }) => {
  disk(7, half, half, 74)
  disk(2, half, half, 68)
  disk(1, half, half, 50)
  for (let n = 0; n < 60; n += 5) {
    const a = (n / 30) * Math.PI
    const r = 59
    const long = n % 15 ? 4 : 8
    d(9, half + Math.sin(a) * r - long / 2, half - Math.cos(a) * r - long / 2, long, long)
  }
})
const pips = 6
function hand({ d }, x, y, turn, long, wide, tone) {
  const a = turn * Math.PI * 2
  for (let r = -8; r < long; r += 2)
    d(tone, x + Math.sin(a) * r - wide / 2, y - Math.cos(a) * r - wide / 2, wide, wide)
}

export const clock = {
  on: 'air',
  rooms: [names.hall, names.snow, names.store],
  // The first minutes of every hour.
  comes: { when: (w) => w.hour() % 1 < 0.1 && w.quiet < 3, rest: 60 },
  act: {
    name: 'station-clock',
    large: true,
    passes: true,
    begin(it, w) {
      Object.assign(it, behindOf(it, w, { x: w.hero.x - w.hero.dir * 120, y: w.hero.y - 96 }))
      it.pip = 0
    },
    step(it, w) {
      if (it.age > it.pip + 1 && it.pip < pips) {
        it.pip++
        const last = it.pip === pips
        sound(it, w, last ? 'chime' : 'plip', { note: last ? 5 : 3, volume: 0.6 })
      }
      if (it.age > pips + 3) it.over = true
    },
    paint(it, b, { w }) {
      const look = lookOf(it, w)
      face(b.ctx, it.x, it.y + half, { look })
      const hour = w.hour()
      const tone = look === 'colour' ? '#e6e4ea' : living[1]
      hand(b, it.x, it.y, hour / 12, 32, 6, tone)
      hand(b, it.x, it.y, hour % 1, 50, 4, tone)
      // The third hand goes from second to second until it stands at the top.
      hand(
        b,
        it.x,
        it.y,
        (Math.min(pips, Math.floor(it.age)) - pips) / 60,
        60,
        2,
        look === 'colour' ? '#c57351' : tone,
      )
    },
  },
}
