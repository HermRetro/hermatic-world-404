// Whoever brings the missing pane back leaves the light on: from then on the window of the House shines,
// whether anybody is in or not.
import { emit } from '../../../lighting/lights.js'
import { homeWindow } from '../look/places.js'

const lit = (w) => w.found.has('home:waterworks-3')
const middle = { x: homeWindow.x + 17, y: homeWindow.y + 17 }

const kind = {
  layer: -5,
  light: (it, w) => (lit(w) ? { ...middle, radius: 60, hot: false } : null),
  paint(it, b, w) {
    if (!lit(w)) return
    for (const [u, v] of homeWindow.panes) {
      const [x, y] = [homeWindow.x + u, homeWindow.y + v]
      b.d('#ffcc87', x, y, 16, 16)
      b.d('#ffdc94', x, y, 16, 9)
      b.d('#fff3bb', x + 3, y + 2, 8, 3)
    }
    emit(b.ctx, middle.x, middle.y, 60, '#ffcc87', 0.5)
  },
}
export const evening = (more) => ({ kind, w: 38, h: 38, ...more })
