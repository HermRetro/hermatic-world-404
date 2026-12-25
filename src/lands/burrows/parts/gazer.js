import { pose, sided } from '../../kit/parts/creatures/art.js'
import { mossAt } from './moss.js'

const colors = { h: '#c98a5e', H: '#98544e', q: '#e6b98a' }
const level = [
  '....KK.KK...',
  '...KhKKhK...',
  '...KrKKrK...',
  '...KrKKrK...',
  '...KrKKrK...',
  '...KhKKhK...',
  '...KhhhhKK..',
  '..KhhhhhhhK.',
  '..KhhhKwhhK.',
  '..KhhhKKhrK.',
  '..KHhhqwwK..',
  '...KHhqwK...',
  '..KHhhqqK...',
  '..KHhhqqK...',
  '..KHhhqqhK..',
  '.KHHhhhqhK..',
  '.KHhhhhqKK..',
  'KKHhhhhqK...',
  'wwHHhhhqK...',
  'KKHHHhhhhK..',
  '..KKKKKKKK..',
]
// Ears laid back, and all of the face to the sky.
const up = [
  '............',
  '............',
  '............',
  '.......KKK..',
  'KKK..KKhrrK.',
  'KhrKKhhKwhK.',
  '.KrrKhhKKhK.',
  '..KrrKhhqK..',
  '.KKKrKhqqK..',
  'KhrrKhhqqK..',
  '.KKKKhhqwK..',
  '...KHhqwK...',
  ...level.slice(12),
]
const [ahead, above] = [level, up].map((rows) => pose(rows, { foot: 5, colors }))
// So long he looks at whoever has sat down beside him, before he looks up again.
const looks = 2.6

const kind = {
  layer: 1,
  reach: 14,
  start(it) {
    it.dir = 1
    it.sat = 0
    it.ear = -99
  },
  prompt: () => 'Look',
  use(it, w) {
    it.sat = 0.01
    it.asked = w.time
    return 'operate'
  },
  step(it, w, dt) {
    it.y = mossAt(it, w, it.x)
    const h = w.hero
    const beside = Math.abs(h.x - it.x) < 70 && Math.abs(h.y - it.y) < 24
    if (beside && (h.sit > 0.4 || (it.asked && w.time - it.asked < looks))) it.sat += dt
    else it.sat = 0
    const turns = it.sat > 0 && it.sat < looks
    if (turns && !it.looks) w.noise('cloth', it.x, it.y - 15, { volume: 0.26, pitch: 0.68, range: 110 })
    it.looks = turns
    // For the other one, behind the roots, he puts up one ear.
    if (w.ticks % 840 === 0) it.ear = w.time
    it.dir = it.looks ? Math.sign(h.x - it.x) || 1 : 1
  },
  paint(it, b, w, t) {
    const draw = it.looks ? ahead : above
    draw(b, it.x, it.y, it.dir)
    const d = sided(b, it.x, it.y, it.dir)
    if (it.looks && !w.reduced && it.sat > 1.2 && it.sat < 1.35) d('#98544e', 1, -13, 2, 2)
    if (!it.looks && !w.reduced && t % 5.1 < 0.12) d('#98544e', 2, -16, 2, 2)
    if (!it.looks && w.time - it.ear < 0.7) {
      d('#11172f', -5, -21, 3, 5)
      d('#c98a5e', -4, -20, 1, 5)
    }
  },
}

/** A hare that stands in the light and looks up. He never runs, and he has time for one look at a time. */
export const gazer = (more = {}) => ({ kind, w: 12, h: 21, ...more })
