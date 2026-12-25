import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { hole } from '../../kit/parts/squares/hole.js'
import { at } from '../../kit/place.js'
import { duskLamp, glasshouse } from '../furniture/dusklamp.js'
import { boards, lying, standing } from '../furniture/wood.js'
import { dusky } from '../parts/sight.js'
import { onlyIf } from './onlyif.js'

// The four gaps of the marsh, and what each of them does once its square is back.
const home = (art) => (w) => w.found.has('home:' + art)

// The first jetty has a post for a lamp that nobody ever finished: a board is missing under it.
const jettyLamp = duskLamp({
  color: undefined,
  id: 'jetty-lamp',
  w: 36,
  h: 72,
  glass: { x: 0, y: -56 },
  radius: 104,
  burns: (it, w) => home('marsh-1')(w) && dusky(it.land, w),
  paint(b, w, h, lit) {
    const x = w / 2
    standing(b, x - 3, h - 48, 48, 6)
    lying(b, x - 8, h - 5, 16, 4)
    lying(b, x - 10, h - 49, 20, 3)
    glasshouse(b, x - 6, h - 62, 13, 13, lit)
    for (let v = 0; v < 6; v++) {
      b.d(ink, x - 3 - v * 1.4, h - 69 + v, 7 + v * 2.8, 2)
      b.d(v > 3 ? boards.dark : boards.face, x - 2 - v * 1.4, h - 69 + v, 5 + v * 2.8, 1)
    }
  },
})

// The missing pane of the round window. Behind this one the marsh always lies in clear weather, whatever it does
// outside.
const clearPane = {
  layer: 3,
  paint(it, b, w, t) {
    const [x, y] = [Math.round(it.x) - 8, Math.round(it.y) - 16]
    b.d(ink, x, y, 16, 16)
    for (const [v, color] of ['#5f8fa3', '#8fb8b4', '#c9d9b8', '#f0dfae'].entries()) b.d(color, x + 1, y + 1 + v * 2, 14, 2) // prettier-ignore
    b.d('#fff9e0', x + 9, y + 5, 3, 3)
    b.d('#44634f', x + 1, y + 9, 14, 1)
    b.d('#66a6a2', x + 1, y + 10, 14, 5)
    b.d('#f0dfae', x + 9, y + 11, 3, 1)
    b.d('#f0dfae', x + 10 + (w.reduced ? 0 : Math.round(Math.sin(t))), y + 13, 2, 1)
    for (const [u, tall] of [[2, 5], [4, 7], [13, 4]]) b.d('#27443f', x + u, y + 10 - tall, 1, tall) // prettier-ignore
    b.d('#8d5a50', x + 6, y + 7, 2, 2)
    emit(b.ctx, x + 8, y + 7, 30, '#dff2d2', 0.6)
  },
}

export const patches = [
  at(324, 28, hole({ art: 'marsh-1' })),
  at(322, 27, jettyLamp),
  at(206, 25, hole({ art: 'marsh-2' })),
  at(8, 23, hole({ art: 'samehill-2' })),
  at(99, 14, hole({ art: 'sleeper-3', page: 'house' })),
  at(99, 14, {
    ...onlyIf(home('sleeper-3'), { id: 'clear-pane', kind: clearPane, w: 16, h: 16 }),
    page: 'house',
    free: true,
  }),
]
