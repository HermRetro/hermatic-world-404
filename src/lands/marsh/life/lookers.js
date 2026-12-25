import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { label } from '../../kit/parts/notes/label.js'
import { prompts } from '../../words.js'
import { bedAt } from '../look/below.js'
import { drawn } from '../parts/smalllight.js'
import { labels } from '../texts.js'

// Where the small lights sleep (furniture/sleepers.js) one hook is always free: whoever hangs there is out. If
// somebody sits down among them some come down, one after the other, to see what kind of light she is. Only when
// they all have looked does anybody else dare to come to her.
const R = Math.round
const S = Math.sin
const each = 1.15
const stays = 0.9
const ease = (u) => u * u * (3 - 2 * u)

const kind = {
  layer: 5,
  reach: 30,
  start(it) {
    it.beds = it.places.flatMap(([col, n]) => bedAt(col, n) ?? [])
    Object.assign(it, { sat: 0, looked: 0, woken: -99, seen: false })
  },
  prompt: (it, w) => (w.time - it.woken < 3 ? null : prompts.touch),
  // The nearest one flares up a little, and the others tell it to be quiet.
  use(it, w) {
    it.woken = w.time
    w.noise('hush', it.x, it.y - 40)
    return 'operate'
  },
  step(it, w, dt) {
    const h = w.hero
    const near = Math.abs(h.x - it.x) < 190 && Math.abs(h.y - it.y) < 70
    if (it.seen) return
    it.sat = near && h.sit > 0.6 ? it.sat + dt : Math.max(0, it.sat - dt * 3)
    const before = it.looked
    it.looked = Math.max(it.looked, Math.min(it.beds.length, Math.floor(it.sat / each)))
    if (it.looked !== before) w.noise('hush', h.x, h.y - 30, { volume: 0.35 })
    if (it.looked < it.beds.length || it.sat < it.beds.length * each + stays) return
    it.seen = true
    it.land.state.lookedAt = true
    w.noise('glass-chime', it.x, it.y - 40)
  },
  paint(it, b, w, t) {
    const h = w.hero
    const time = w.reduced ? 0 : t
    const age = w.time - it.woken
    for (const [n, hung] of it.beds.entries()) {
      // Its turn: down to her, a look, and back.
      const u = it.seen ? 0 : (it.sat - n * each) / (each + stays)
      const goes = u > 0 && u < 1 ? ease(Math.min(1, 3 * Math.min(u, 1 - u))) : 0
      const shine = Math.max(goes, age < 2.4 ? 1 - age / 2.4 : 0)
      if (shine < 0.05) continue
      const x = hung.x + (h.x + h.dir * 18 - hung.x) * goes
      const y = hung.y + (h.y - 34 - hung.y) * goes + S(time * 0.9 + n * 1.7) * 2
      drawn(b, R(x), R(y), shine, time + n)
      emit(b.ctx, x, y, 26 + 22 * shine, '#dff2d2', shine * 0.9)
    }
  },
}

/** `beds` lists where those who come are at home, as columns and numbers of `bedAt`. */
export const lookers = ({ beds, ...rest }) => ({
  id: 'lookers',
  kind,
  places: beds,
  w: 40,
  h: 60,
  free: true,
  ...rest,
})

/** The hook with a name under it and nobody on it. */
export const freeHook = [
  {
    id: 'free-hook',
    kind: {
      layer: -1,
      paint(it, b) {
        const [x, y] = [R(it.x), R(it.y) - 50]
        b.d(ink, x - 6, y - 3, 13, 5)
        b.d('#6d6262', x - 5, y - 2, 11, 3)
        b.d(ink, x - 1, y, 3, 9)
        b.d('#978677', x, y, 1, 8)
        b.d('#978677', x, y + 8, 4, 1)
        b.d('#978677', x + 4, y + 5, 1, 3)
      },
    },
    w: 14,
    h: 50,
  },
  label({ text: labels.hook, look: 'brass', up: 24 }),
]
