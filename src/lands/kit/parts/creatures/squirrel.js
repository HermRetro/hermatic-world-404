import { since } from './being.js'
import { blinks } from './manners.js'
import { pose, sided } from './art.js'
import { stroller, stepOf, plain } from './stroller.js'
import { ink } from '../../../../art/brush.js'

const colors = { h: '#d06b48', H: '#98423f', q: '#f2c29a' }
const sit = pose(
  [
    '..KKKK............',
    '.KhhhhKK....K.K...',
    'KhhqqhhhK..KhKhK..',
    'KhqKKqhhhK.KhhhhK.',
    'KhhK.KqhhKKhhKwhK.',
    '.KHK..KhhhKhhKKhrK',
    '..K...KqhhKHhhqqK.',
    '.....KqhhKHhhKKK..',
    '....KqhhKHhhhhhK..',
    '....KhhhKHhhqqKK..',
    '....KHhhKHhhqqK...',
    '.....KHhHHhhhqK...',
    '......KHHHhhhhhK..',
    '.......KKKKKKKK...',
  ],
  { foot: 11, colors },
)
const dash = [
  [
    '..KKKKK.............',
    '.KhhqqhKKK....K.K...',
    'KhqqhhhhhhKKKKhKhK..',
    '.KKKHhhhhhhhhhhhKwK.',
    '....KKHHhhhhhhhhKhrK',
    '...KhHKKKHhqqqhhqqK.',
    '..KhK....KKhKKKKKK..',
    '...K......KhhK......',
  ],
  [
    '....................',
    '.KKKKKKKKK....K.K...',
    'KhhqqhhhhhKKKKhKhK..',
    '.KhhHhhhhhhhhhhhKwK.',
    '..KKKHHhhhhhhhhhKhrK',
    '......KHHKhqqqhhqqK.',
    '......KhhKKKhKKKKK..',
    '.......KKK.KK.......',
  ],
].map((rows) => pose(rows, { foot: 9, colors }))
const cone = pose(['.KK.', 'KLoK', 'KoLK', 'KLoK', '.KK.'], { foot: 2 })

const kind = stroller('squirrel', {
  pace: 70,
  run: 130,
  acts: 4,
  start: (it) => (it.cones = 0),
  hum: () => null,
  begin: (it) => it.cones++,
  paint(it, b, w, t) {
    const { x, y, dir } = it
    const act = it.mood === 'act' ? since(it) : 0
    if (it.pace) {
      dash[stepOf(it, 9)](b, x, y, dir, it.dye)
      return
    }
    // Every second cone slips away, and is looked after for a long time.
    const slips = it.cones % 2 === 0 && act > 1.4
    const nibble = act && !slips && !w.reduced ? Math.floor(act * 7) % 2 : 0
    sit(b, x, y, dir, it.dye)
    const d = sided(b, x, y, dir)
    if (blinks(it, t)) d(it.dye?.h ?? colors.h, 2, -10, 2)
    if (!w.reduced && Math.sin(t * 3.1 + it.homeX) > 0.6) {
      d(ink, -11, -9, 3, 2)
      d(it.dye?.q ?? colors.q, -10, -9)
    }
    if (!act) return
    if (!slips) return cone(b, x + dir * 6, y - 3 - nibble, dir)
    const fall = Math.min(1, (act - 1.4) / 0.25)
    const roll = Math.min(8, Math.max(0, (act - 1.65) * 10))
    cone(b, x + dir * (7 + roll), y - Math.round(4 * (1 - fall * fall)), dir)
    d(ink, 5, -4, 2, 1)
  },
})

/** A squirrel. It darts about, sits up with a cone and gnaws; every second one it drops and looks after. */
export const squirrel = (options = {}) => ({ kind, ...plain, range: 110, stays: 1.6, h: 13, ...options })
