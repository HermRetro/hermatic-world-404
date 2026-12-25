import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { iron } from '../../kit/parts/rides/art.js'

// A telescope of tin on the east balcony. It shows the other balcony, over the whole hall. Once, when she looks
// on a later day, somebody sits there on the bench, and lifts a hand; when she takes her eye away nobody does.
const R = Math.round
const looks = 2.6

const kind = {
  layer: -1,
  reach: 14,
  start(it) {
    it.at = -99
    it.sat = false
  },
  prompt: (it, w) => (w.time - it.at < looks + 0.4 ? null : 'Look'),
  use(it, w) {
    it.at = w.time
    it.sat = w.visits(it.land.id) > 1 && !w.kept(it)
    if (it.sat) w.keep(it)
    w.glance(it.to.x, it.to.y, looks)
    w.noise('close', it.x, it.y - 20)
    return 'look'
  },
  paint(it, b) {
    const [x, y] = [R(it.x), R(it.y)]
    for (const u of [-8, 0, 8]) {
      b.line(ink, x, y - 18, x + u, y - 2, 4)
      b.line(iron.dark, x, y - 18, x + u, y - 2, 2)
    }
    // It looks to the west, and a little down.
    b.line(ink, x + 11, y - 27, x - 14, y - 21, 8)
    b.line(iron.face, x + 11, y - 26, x - 14, y - 20, 5)
    b.line(iron.light, x + 11, y - 26, x - 14, y - 20, 1)
    b.d(ink, x - 17, y - 24, 5, 11)
    b.d('#4fb8c9', x - 16, y - 22, 2, 7)
    b.d('#d8fbff', x - 16, y - 21, 1, 2)
    for (const u of [-3, 6]) b.d('#cfa766', x + u, y - 25 - (u > 0 ? 1 : 0), 2, 6)
  },
}
/** `to` the place in the world it looks at. The bench there has a `sitter` with the id of this telescope. */
export const telescope = (options) => ({ kind, w: 26, h: 30, ...options })

const sitting = {
  layer: 1,
  paint(it, b, w) {
    const glass = (it.glass ??= it.land.things.find((one) => one.name === it.of))
    const past = w.time - glass.at
    if (!glass.sat || past > looks) return
    const [x, y] = [R(it.x), R(it.y)]
    const up = past > 1.2 ? 1 : 0
    // No more than a shape, with a lamp between the feet that lights it from below.
    const dark = '#1b2047'
    b.d(ink, x - 7, y - 40, 13, 13)
    b.d(dark, x - 6, y - 39, 11, 11)
    b.d(ink, x - 9, y - 41, 17, 4)
    b.d('#4a4a86', x + 3, y - 38, 2, 9)
    b.d(ink, x - 8, y - 28, 16, 14)
    b.d(dark, x - 7, y - 27, 14, 12)
    b.d('#4a4a86', x + 5, y - 27, 2, 11)
    b.d(ink, x + 1, y - 16, 14, 5)
    b.d(dark, x + 2, y - 15, 12, 3)
    b.d(ink, x + 10, y - 13, 5, 13)
    b.line(ink, x + 6, y - 24, x + 13, up ? y - 38 : y - 17, 4)
    b.d('#4a4a86', x + 12, up ? y - 40 : y - 18, 3, 3)
    b.d(ink, x + 18, y - 10, 8, 10)
    b.d('#ffcc87', x + 20, y - 8, 4, 6)
    emit(b.ctx, x + 22, y - 6, 46, 0xffcc87, 1)
  },
}
export const sitter = (options) => ({ kind: sitting, w: 30, h: 42, ...options })
