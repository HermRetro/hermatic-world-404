import { poses, smooth } from '../../kit/behind/marks.js'
import { seen, sound } from '../../kit/behind/stage.js'

// Things fall past here all the time, that is how the needles came by them. Only that a while later the same
// thing comes up again, just as slowly, and nobody holds it.
const S = Math.sin
const R = Math.round
const dark = '#1b1733'
const [wood, light, cool, pale] = ['#5f3f58', '#a86a5a', '#4d5a86', '#a58ba0']

const things = [
  // A chair, the right way up.
  ({ d }) => {
    d(dark, -10, -30, 4, 30)
    d(light, -9, -29, 1, 28)
    d(wood, -8, -29, 1, 28)
    for (const v of [-28, -23]) d(wood, -8, v, 3, 3)
    d(dark, -10, -15, 21, 5)
    d(light, -9, -14, 19, 1)
    d(wood, -9, -13, 19, 2)
    d(dark, 7, -11, 3, 11)
    d(wood, 8, -11, 1, 10)
  },
  // A teapot that has kept its lid.
  ({ d, disk, line }) => {
    line(dark, 9, -8, 18, -15, 5)
    disk(dark, -12, -10, 6, 7)
    disk('#33284b', -12, -10, 3, 4)
    disk(dark, 0, -9, 12, 10)
    disk(cool, 0, -9, 11, 8)
    disk('#6f7ba6', -3, -12, 5, 3)
    line(cool, 9, -8, 17, -15, 3)
    d(dark, -5, -21, 11, 4)
    d(pale, -4, -20, 6, 1)
    d(dark, -1, -24, 3, 3)
  },
  // A door with its frame, shut.
  ({ d }) => {
    d(dark, -13, -48, 27, 48)
    d(light, -12, -47, 25, 2)
    d(wood, -12, -45, 2, 45)
    d(wood, 11, -45, 2, 45)
    d('#3d4a78', -9, -44, 19, 44)
    d(cool, -9, -44, 2, 44)
    for (const v of [-40, -20]) d('#2c3560', -5, v, 12, 15)
    d('#ffcc87', 6, -24, 2, 3)
  },
  // One boot.
  ({ d }) => {
    d(dark, -7, -20, 10, 20)
    d(dark, -7, -8, 18, 8)
    d(wood, -6, -19, 8, 17)
    d(wood, -5, -6, 15, 4)
    d(light, -6, -19, 2, 14)
    d(pale, -7, -20, 10, 2)
  },
]
const show = poses(52, 56, (b, n) => things[n](b), 52)

const act = {
  name: 'faller',
  passes: true,
  fade: 0.9,
  lasts: 8,
  start(it) {
    it.turn = 0
  },
  begin(it, w) {
    it.way = it.turn % 2 ? -1 : 1
    it.what = Math.floor(it.turn / 2) % things.length
    it.turn++
    // In front of her or behind her, but not in her place.
    const side = Math.floor(it.turn / 2) % 2 ? 1 : -1
    if (it.way > 0) it.x = w.hero.x * it.layer.rate + side * 130
    it.y = w.hero.y * it.layer.rate - it.way * 250
    it.age = 0
    if (w.reduced) it.y = w.hero.y * it.layer.rate - 40
  },
  hold() {},
  step(it, w, dt) {
    it.y += it.way * 46 * smooth(it.age / 2) * dt
    if (seen(it, w).y * it.way > 280 || Math.abs(seen(it, w).y) > 700) {
      it.over = true
      // Down there nothing is ever heard of it.
      if (it.way < 0) sound(it, w, 'creak', { volume: 0.2 })
    }
  },
  paint(it, { ctx }, s) {
    show(ctx, it.x + (s.w.reduced ? 0 : R(6 * S(it.age * 0.8))), it.y, it.what)
  },
}

export const faller = (options) => ({
  act,
  comes: { after: 5, chance: 0.8, rest: 34 },
  ...options,
})
