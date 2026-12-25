// Very far behind the sheet somebody carries the other lantern. From the bench one looks through a tear in the
// paper right at him, but he only answers a light: whoever lifts hers there for a while sees his go up, held
// out to the side where the hooks are. One of them is still empty.
import { emit } from '../../../lighting/lights.js'
import { at } from '../../kit/place.js'
import { bench } from './beyond.js'

const patience = 3
/** So near the bench she has to stand. */
const seat = 44
/** Where he is seen: in the tear under the bench, a little towards the hooks. */
const place = { x: bench.x + 40, y: bench.y + 104 }

const lifts = ({ land }, h) =>
  (land.state.cloak?.held ?? 0) >= patience &&
  Math.abs(h.x - bench.x) < seat &&
  Math.abs(h.y - bench.y) < seat

const kind = {
  always: true,
  layer: -6,
  start: (it) => Object.assign(it, { raised: 0, held: false, walked: 0 }),
  step(it, w, dt) {
    const held = lifts(it, w.hero)
    if (held && !it.held) {
      w.noise('lantern-far', place.x, place.y, { range: 700 })
      w.beside = { text: 'Far away somebody lifts a lamp, to the right.', until: w.time + 6 }
      if (!w.kept(it)) {
        w.keep(it)
        w.event ??= 'found'
      }
    }
    it.held = held
    const goal = held ? 1 : 0
    it.raised = w.reduced ? goal : it.raised + Math.max(-dt, Math.min(1.3 * dt, goal - it.raised))
    if (!it.raised && !w.reduced) it.walked += dt
  },
  paint(it, b) {
    // He paces, a few steps there and a few back, until somebody lifts a light.
    const u = (it.walked * 5) % 48
    const x = place.x + Math.round(u < 24 ? u : 48 - u) - 12
    const { y } = place
    const step = it.raised ? 0 : Math.floor(it.walked * 2.4) % 2
    b.d('#2b325f', x - 2, y - 10, 5, 9)
    b.d('#05070f', x - 1, y - 9, 3, 3)
    b.d('#05070f', x - 1, y - 6, 3, 4)
    b.d('#05070f', x - 2, y - 5, 5, 3)
    b.d('#05070f', x - 1 - step, y - 2, 1, 2)
    b.d('#05070f', x + 1 + step, y - 2, 1, 2)
    const [u1, v1] = [x + 3 + Math.round(2 * it.raised), y - 4 - Math.round(8 * it.raised)]
    b.d('#05070f', x + 1, y - 5 - Math.round(4 * it.raised), 3, 1)
    b.d('#ffcc87', u1, v1, 2, 3)
    b.d('#fff3bb', u1, v1 + 1, 1, 1)
    emit(b.ctx, u1 + 1, v1 + 1, 16 + 14 * it.raised, '#ffcc87', 0.6 + 0.4 * it.raised)
  },
}

export const farLantern = at(74, 36, { kind, id: 'lantern:blank', free: true, w: 16, h: 16 })
