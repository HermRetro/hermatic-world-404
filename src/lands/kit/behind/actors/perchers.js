import { speck } from '../../paint/raster.js'
import { airs } from '../tones.js'
import { poses, stamp } from '../marks.js'
import { behindOf, groundAt } from '../stage.js'
import { loud } from './eyes.js'

const R = Math.round
const S = Math.sin

const bird = {
  sit: ['..KK..', '.KKKr.', '.KKK..', 'KKKK..', 'KKKK..', 'KKK...', 'KK....', 'K.....'],
  up: ['KK...KK', '.KKKKK.', '..KKKr.', '...K...'],
  down: ['..KKK..', '.KKKKr.', 'KK.K.KK', 'K.....K'],
}
const flights = Object.keys(bird)

/**
 * A row of birds on a wire between two poles. All of them look at her, wherever she goes; when she sits
 * still they all look at the `hint`. Something loud sends them up, and they come back one by one. The poles
 * go `foot` pixels into the ground of their layer, more where that is the top of a wood.
 *
 * @param {{ many?: number, wide?: number, high?: number, foot?: number, air?: any, [more: string]: any }} [options]
 */
export function perchers({
  many = 9,
  wide = 130,
  high = 58,
  foot = 9,
  air = airs.dusk.near,
  ...rest
} = {}) {
  const ink = '#0f1229'
  const show = poses(
    12,
    12,
    (b, n) => {
      const rows = bird[flights[n]]
      stamp(b, rows, { K: ink, r: air.rim }, -3, -rows.length)
    },
    11,
  )
  const sag = (u) => 7 * 4 * u * (1 - u)
  return {
    act: {
      name: 'perchers',
      start(it) {
        it.fled = -99
        it.dir = 1
      },
      hear(it, name, w) {
        if (loud.has(name)) it.fled = w.time
      },
      step(it, w) {
        const goal = it.hint && w.quiet >= 1 ? it.hint : w.hero
        it.dir = behindOf(it, w, goal).x < it.x ? -1 : 1
        it.since = w.time - it.fled
      },
      paint(it, { ctx, d }, s) {
        const left = it.x - wide / 2
        const top = it.y - high
        for (const x of [left, left + wide]) {
          d(ink, x - 1, top - 5, 3, R(groundAt(it, x)) + foot - top)
          d(air.rim, x - 1, top - 4, 1, high * 0.7)
          d(ink, x - 6, top - 2, 13, 2)
        }
        for (let u = 0; u <= 1; u += 3 / wide) d(ink, left + u * wide, top + sag(u), 3)
        for (let n = 0; n < many; n++) {
          const u = (n + 0.6 + 0.5 * speck(n, 3, 8)) / (many + 0.3)
          const x = left + u * wide
          const y = top + sag(u) + 2
          // Up in a loose cloud, round once, and down again, the bravest first.
          const back = 7 + 9 * speck(n, 5, 8)
          const since = it.since ?? 99
          if (since > back) {
            const hop = s.t && (s.t * 0.4 + speck(n, 7, 8) * 9) % 9 < 0.12 ? 2 : 0
            show(ctx, x, y - hop, 0, it.dir < 0)
            continue
          }
          const p = since / back
          const away = S(p * Math.PI)
          const a = p * 7 + n
          const fx = x + away * (90 * Math.cos(a * 0.8) + 30 * (u - 0.5))
          const fy = y - away * (70 + 26 * S(a))
          show(ctx, fx, fy, Math.floor(since * 5 + n * 0.7) % 2 ? 1 : 2, Math.cos(a) < 0)
        }
      },
    },
    ...rest,
  }
}
