import { since } from './being.js'
import { blinks } from './manners.js'
import { pose, redraw, sided } from './art.js'
import { stroller, stepOf, plain } from './stroller.js'

const colors = { h: '#c98a5e', H: '#98544e', q: '#e6b98a' }
const upright = [
  '....KK.KK...',
  '...KhKKhK...',
  '...KrKKrK...',
  '...KrKKhK...',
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
  '..KHhqqqhK..',
  '.KHHhhqhhK..',
  '.KHhhhhqKK..',
  'KKHhhhhqK...',
  'wwHhhhqqK...',
  'KKHHHhhhhK..',
  '..KKKKKKKK..',
]
// One ear is pulled down with both paws and washed, and then let go.
const washing = redraw(
  upright,
  0,
  '...KK.......',
  '..KhK.......',
  '..KrK.......',
  '..KrK.......',
  '..KrK.......',
  '..KhKKKKK...',
  '...KhhhhhK..',
  '..KhhhhhhhK.',
  '..KhhhKwhhKK',
  '..KhhhKKhrhK',
  '..KHhhqwwKrK',
  '...KHhqwhKrK',
  '..KHhhqhhKrK',
  '..KHhhqqhhKK',
)
const loaf = [
  '....KKKK........',
  '...KhrrhKK......',
  '....KKhrrhKK....',
  '......KKKhhhKK..',
  '...KKKKKhhhhhhK.',
  '.KKhhhhhhhhKwhK.',
  'KwKhhhhhhhhKKhrK',
  'KwHhhhHhhhhhqwK.',
  '.KHHhHhhhhqqKK..',
  '.KHHHHhhqqqhK...',
  '..KKKKKKKKKKK...',
]
const running = [
  [
    '....KKKKKK..........',
    '...KhrrrrhKKK.......',
    '....KKKKKhhhhKK.....',
    '..KKKKKKKhhhKwhK....',
    'KwKhhhhhhhhhKKhrK...',
    'KwHhhhhhhhhhhqwK....',
    '.KHHhhhhhqqqKKhKK...',
    'KHHKKKKqqKKhhK.KhhK.',
    'KhK...KKK..KKhK.KKK.',
    '.K...........KK.....',
  ],
  [
    '......KKKKK.........',
    '.....KhrrrhKKK......',
    '...KKKKKKhhhhhK.....',
    '..KhhhhhhhhhKwhK....',
    'KwKhhhhhhhhhKKhrK...',
    'KwHHhhhhhhhhhqwK....',
    '.KKHHhhhqqqqKKK.....',
    '...KKHhhKhhK........',
    '....KKhKKhK.........',
    '......KK.K..........',
  ],
]
const stands = pose(upright, { foot: 5, colors })
const washes = pose(washing, { foot: 5, colors })
const rests = pose(loaf, { foot: 7, colors })
const sleeps = pose(redraw(loaf, 5, '.KKhhhhhhhhhhhK.', 'KwKhhhhhhhKKKhrK'), { foot: 7, colors })
const runs = running.map((rows) => pose(rows, { foot: 8, colors }))

const kind = stroller('hare', {
  pace: 34,
  run: 150,
  acts: 2.6,
  start: (it) => (it.hid = 0),
  hum: () => null,
  shelter: (it, w) =>
    it.den === undefined ? it.homeX + Math.sign(it.x - w.hero.x) * it.range : it.homeX + it.den,
  arrives(it) {
    if (it.den !== undefined) it.hid = 4
  },
  leads(it, w, dt) {
    if (it.hid <= 0) return false
    // First come the ears, and if those hear nothing, the rest.
    if (it.fear > 0.1) it.hid = Math.min(4, it.hid + dt * 3)
    else it.hid -= dt
    return true
  },
  paint(it, b, w, t) {
    const { x, y, dir } = it
    if (it.hid > 0) {
      const shown = it.hid > 1.6 ? 0 : it.hid > 0.5 ? 6 : Math.round(20 - it.hid * 28)
      return stands(b, x, y, dir, it.dye, Math.max(0, shown))
    }
    if (it.pace) {
      const air = w.reduced
        ? 0
        : (it.leapHeight ?? Math.abs(Math.sin(it.gait * 0.13)) * (it.pace > 60 ? 6 : 4))
      return runs[stepOf(it, 12)](b, x, y - Math.round(air), dir, it.dye)
    }
    const act = it.mood === 'act' ? since(it) : 0
    if (it.dreams) return sleeps(b, x, y, dir, it.dye)
    if (act > 0.3 && act < 2.2) {
      const rub = !w.reduced && Math.floor(act * 4) % 2 ? 1 : 0
      return washes(b, x, y, dir, it.dye, 21 - rub)
    }
    const listens = it.gap < 200 || w.lit(x, y - 10) > 0.6 || it.awe > 0
    const blink = blinks(it, t)
    ;(listens ? stands : blink ? sleeps : rests)(b, x, y, dir, it.dye)
    if (listens && blink) sided(b, x, y, dir)(it.dye?.h ?? colors.h, 1, -13, 2)
  },
})
/**
 * A hare. In the light and when somebody is near it stands upright and listens; alone it washes an ear. Noise
 * and running feet make it run, and with `den: dx` it goes down there until it has been quiet for a while,
 * ears first. A rabbit is the same in `dye: rabbit`.
 */
export const hare = (options = {}) => ({ kind, ...plain, h: 20, range: 90, ...options })
