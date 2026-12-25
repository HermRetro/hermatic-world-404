import { halo } from '../../kit/behind/marks.js'

// The day the great wheel turns, the lamps on the far pillars catch, one after another, outward from where she
// stands, and stay lit for good. That is when one sees how large it is down here.
const [tempo, spread] = [260, 0.5]

/** `bay` and `thick` as in the arcade of its layer, `rows` how high the lamps hang over its floor. */
export const kindled = ({ bay, thick, rows, radius = 15, ...options }) => ({
  act: {
    name: 'kindled',
    start(it, w) {
      // -1 long ago, null not yet.
      it.at = w.on(it.land, 'main') ? -1 : null
    },
    hold(it, w) {
      this.step(it, w)
    },
    step(it, w) {
      if (it.at !== null || !w.on(it.land, 'main')) return
      it.at = w.reduced ? -1 : w.time + 0.8
      it.from = w.hero.x * it.layer.rate
    },
    paint(it, { ctx, d }, s) {
      if (it.at === null) return
      const y0 = s.foot
      for (let k = Math.floor((s.left - radius) / bay); k * bay < s.right + radius; k++) {
        const x = k * bay + (thick >> 1)
        for (const [n, up] of rows.entries()) {
          const age = it.at < 0 ? 9 : s.w.time - it.at - Math.abs(x - it.from) / tempo - n * spread
          if (age < 0) continue
          const y = y0 - up
          if (y < s.top - radius || y > s.bottom + radius) continue
          // For a moment each is larger than it will be.
          const flares = age < 0.7
          halo(ctx, x, y, flares ? radius + 7 : radius, '#ffb46a')
          d('#6d3945', x - 4, y - 6, 9, 12)
          d('#ffb46a', x - 3, y - 5, 7, 10)
          d('#fff3bb', x - 1, y - 3, 3, 6)
          if (n < 2) s.shine(x, y, radius * 2.2, 0xffb46a, flares ? 0.75 : 0.5)
        }
      }
    },
  },
  x: 0,
  y: 0,
  ...options,
})
