import { at } from '../../kit/place.js'
import { still } from '../../kit/paint/decor.js'
import { listener } from '../../kit/parts/tapes/listener.js'
import { touched } from '../puzzles/answer.js'
import { placeIn } from './thrice.js'

// A flower beside the tree. It stays a bud until the evening is a warm one, then it hums two notes to whoever
// touches it, and waits for the rest. What it hears it tells the tree.
const ink = '#0e1226'
const R = Math.round
const S = Math.sin
const home = 131

const bud = still(22, 24, ({ d, line, disk }, w, h) => {
  line('#17332f', 11, h, 11, 9, 3)
  line('#2f6b57', 11, h, 11, 9, 1)
  for (const side of [-1, 1])
    for (let n = 0; n < 6; n++) d(n < 3 ? '#2f6b57' : '#58a27a', 11 + side * (2 + n), h - 5 - n, 1, 3)
  disk(ink, 11, 7, 4, 6)
  disk('#2b2550', 11, 7, 3, 5)
  d('#584a86', 9, 4, 2, 6)
  d('#8d78b8', 9, 4, 1, 3)
  d('#17332f', 8, 11, 7, 2)
})

const flower = listener({ id: 'horn-flower', tune: 'evergreen', sets: 'evergreen' })
const { kind: base } = flower
const warm = (it, w) => w.on(it.land, 'warm') || w.on(it.land, 'evergreen')

const kind = {
  ...base,
  first: () => -4,
  touchedBy: { fork: true },
  start(it, w) {
    base.start(it, w)
    it.shook = -9
    it.opened = warm(it, w) ? -9 : null
    if (it.goal) w.set(it.land, 'evergreen', true, true)
  },
  hear(it, w, heard) {
    if (warm(it, w)) base.hear(it, w, heard)
    else if (heard.name.startsWith('tune:')) it.shook = w.time
  },
  step(it, w, dt) {
    it.x = it.land.left + (placeIn(it.land.kept.hill, home) + 0.5) * 16
    if (it.opened === null && warm(it, w)) it.opened = w.time
    const was = it.open
    base.step(it, w, dt)
    // The tree keeps what it has been told, whether the flower is there or not.
    if (was < 1 && it.open === 1) w.set(it.land, 'evergreen', true, true)
  },
  prompt: (it, w) => (warm(it, w) ? base.prompt(it, w) : w.time - it.shook < 0.8 ? null : 'Touch'),
  use(it, w) {
    const event = warm(it, w) ? base.use(it, w) : 'operate'
    if (!warm(it, w)) {
      it.shook = w.time
      w.noise('rustle', it.x, it.y - 10, { volume: 0.6 })
    }
    touched(it.land, w, it)
    return event
  },
  paint(it, b, w, t) {
    if (warm(it, w)) return base.paint(it, b, w, t)
    const age = w.time - it.shook
    // It shakes its head: not yet, and not in this cold.
    const no = age < 0.8 && !w.reduced ? R(S(age * 22) * 2 * (1 - age)) : 0
    bud(b.ctx, R(it.x) + no, R(it.y) + 1)
  },
}

export const hornFlower = at(home, 19, { ...flower, kind, era: 'now' })
