import { source } from '../sound/source.js'
import { fires } from '../fires.js'

// Whoever stands still at a fire for a while sits down by herself, takes the headphones off, and hears what else
// there is. Every fire has three things to listen to: somebody on the grass, some water, and something below.
const patience = 3
const sitter = {
  always: true,
  start: (it) => (it.still = 0),
  step(it, w, dt) {
    const h = w.hero
    const busy =
      h.ride || h.climbing || h.hold || h.sit || w.carried || w.paper || w.line || h.vx || !h.ground
    it.still = busy ? 0 : it.still + dt
    if (it.still < patience || !w.sky.restful(h)) return
    it.still = 0
    h.settled = true
  },
}

// Where it comes from beside each fire, from the shore to the east and then to the west.
const around = {
  18: [
    ['hop', -72, 0, 2.7],
    ['lapping', 158, 40, 4.1],
    ['dig', 26, 74, 5.3],
  ],
  752: [
    ['hop', -78, 0, 2.7],
    ['drip', 118, 30, 2.3],
    ['far-train', 20, 90, 9],
  ],
  1815: [
    ['cricket', -60, 0, 2.2],
    ['pour', -122, 30, 4.4],
    ['gears', 86, 60, 5.1],
  ],
  2708: [
    ['hop', 84, 0, 2.7],
    ['drip', 60, -70, 3.1],
    ['tock', -30, 96, 2],
  ],
  3825: [
    ['purr', -90, 0, 5],
    ['drip', 72, 20, 2.9],
    ['kettle', -20, 84, 7],
  ],
  4335: [
    ['bat', 70, -90, 3.7],
    ['bubble', 120, 20, 3.3],
    ['pop', -20, 90, 6],
  ],
  5335: [
    ['bat', -70, -90, 3.7],
    ['drip', 40, -60, 2.6],
    ['knock', -10, 96, 4],
  ],
  6215: [
    ['goat', -110, 0, 7],
    ['wind', 60, -80, 6],
    ['tick', 110, 60, 1],
  ],
  7095: [
    ['owl', 90, -70, 6.4],
    ['settle', -70, 0, 4.7],
    ['tock', 40, 90, 2],
  ],
  7975: [
    ['owl', -100, -70, 6.4],
    ['ice-creak', 100, 0, 5.6],
    ['far-train', 0, -240, 8],
  ],
  8855: [
    ['wind', -90, -70, 6],
    ['drip', 80, 0, 3.4],
    ['whale', 60, 150, 12],
  ],
  '-904': [
    ['owl', 90, -60, 6.4],
    ['bee', -60, 0, 5],
    ['shovel', 80, 60, 3.2],
  ],
  '-1674': [
    ['hop', 70, 0, 2.7],
    ['creak', 40, -80, 6],
    ['dig', -30, 80, 4.4],
  ],
  '-2585': [
    ['frog', -90, 10, 2.4],
    ['frog', -140, 10, 3.1],
    ['lapping', -120, 30, 4.8],
  ],
}

const heard = fires
  .filter(({ land }) => land === 'road')
  .flatMap(({ name, x, y }) =>
    (around[x] ?? []).map(([sound, dx, dy, every], n) =>
      source({ id: name + '/' + n, sound, every, hidden: true, x: x + dx, y: y + dy, w: 16, h: 16 }),
    ),
  )

export const fireside = [{ kind: sitter, id: 'sitter', x: 18, y: 233 }, ...heard]
