import { groundAt } from '../../kit/behind/stage.js'
import { speck } from '../../kit/paint/raster.js'
import { laneOf } from '../look/breeze.js'
import { gustIn } from '../parts/wind.js'

// A gust runs over the sea of crowns before it is in the Street: the leaves out there turn up their pale side, a
// band of light that comes nearer. It is the same wind, a second and a half earlier.
const R = Math.round
const early = 420

const act = {
  name: 'breezes',
  paint(it, { d }, s) {
    const { land } = it
    const lane = laneOf(land, s.w.hero.y)
    if (!lane) return
    const from = Math.floor(s.left / 7)
    for (let n = from; n * 7 < s.right; n++) {
      // Where in the world this lies behind, from where one looks.
      const gust = gustIn(lane, n * 7 + s.dx + lane.dir * early)
      if (gust < 0.1) continue
      for (let m = 0; m < 3; m++) {
        if (speck(n, m, 121) > gust * 0.9) continue
        const deep = m * 22 + speck(n, m, 122) * 20
        const y = groundAt(it, n * 7) + deep - 4
        if (y > s.bottom) break
        const long = 3 + R(speck(n, m, 123) * 7 * gust)
        d(m ? '#a9685f' : '#d48a59', n * 7 + lane.dir * gust * 4, y, long, 1)
        if (m === 0 && gust > 0.6) d('#e0a070', n * 7 + long * 0.5, y - 1, 3, 1)
      }
    }
  },
}

/** Wind on the crowns of the layer `on`. */
export const breezes = (options) => ({ act, ...options })
