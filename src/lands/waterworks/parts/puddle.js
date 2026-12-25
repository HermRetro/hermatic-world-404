import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { jack } from '../../kit/parts/sockets/flow.js'
import { socket } from '../../kit/parts/sockets/socket.js'

// A puddle with a bulb lying in it, and beside the bulb a pin of bare copper. Water is a wire: nobody says it,
// but anybody can light it.
const R = Math.round
const half = 30

const kind = {
  ...jack,
  layer: 2,
  prompt: () => null,
  use: undefined,
  paint(it, b, w) {
    const { d } = b
    const [x, y] = [R(it.x), R(it.y)]
    const on = it.warm
    d('#160f1c', x - half - 1, y - 1, 2 * half + 2, 5)
    d('#17486a', x - half, y, 2 * half, 3)
    d(on > 0.5 ? '#fff3bb' : '#5fb7c6', x - half + 3, y, 2 * half - 8, 1)
    // Rings run out from the pin while it is live.
    if (on > 0.1)
      for (let n = 0; n < 3; n++) {
        const u = w.reduced ? n / 3 : (w.time * 0.7 + n / 3) % 1
        for (const side of [-1, 1]) {
          const at = x - 14 + side * R(u * 40)
          if (Math.abs(at - x) < half - 2) d('#fff3bb', at, y, 3, 1)
        }
      }
    // The pin on its wire.
    d(ink, x - 16, y - 10, 4, 12)
    d('#a85c50', x - 15, y - 9, 2, 11)
    d('#ed965b', x - 15, y - 9, 1, 11)
    // The bulb lies on its side, its thread in the wet.
    b.disk(ink, x + 14, y - 5, 7)
    b.disk(on > 0.3 ? '#ffcc87' : '#30465e', x + 14, y - 5, 6)
    b.disk(on > 0.3 ? '#fff3bb' : '#42596f', x + 15, y - 6, 3)
    d(ink, x + 3, y - 8, 6, 7)
    d('#7a4348', x + 4, y - 7, 5, 5)
    d('#ed965b', x + 4, y - 7, 5, 1)
    if (on > 0.05) emit(b.ctx, x + 14, y - 5, 60 * on, undefined, 0.9 * on)
  },
}

export const puddle = (more = {}) => ({
  ...socket({ takes: 'power', ...more }),
  kind,
  w: 2 * half,
  h: 14,
})
