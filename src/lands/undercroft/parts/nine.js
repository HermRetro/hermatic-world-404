import { cream, ink, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { is } from '../../kit/parts/folk/beats.js'
import { takeFrom } from '../../kit/parts/folk/gifts.js'
import { tones } from '../../kit/paint/oldpage.js'
import { prompts } from '../../words.js'
import { telling } from './teller.js'

// Number 9. Nobody has ever seen more of whoever lives there than one hand in a knitted cuff. Once there is glass
// in the lower wall again it can put something down, and that is a bowl.

const R = Math.round
const S = Math.sin
const [sleeve, knit, skin] = ['#4a7a72', '#9fc7b0', '#f0c4a0']
const comes = 0.7
const shows = 1.5
/** How long whoever drank from the bowl steams, in seconds. */
export const steams = 60

// Where the sill is, from the floor of the lane.
const sill = 29

function bowl({ d }, x, y, t, reduced) {
  d(ink, x - 8, y - 7, 17, 7)
  d('#d4c4b0', x - 7, y - 6, 15, 3)
  d('#a9a0bd', x - 6, y - 3, 13, 2)
  // Flowers round it, and the chip on the left.
  for (let u = -5; u < 7; u += 4) d('#b8645f', x + u, y - 5, 2, 2)
  d(ink, x - 7, y - 7, 2, 2)
  d('#c57351', x - 5, y - 7, 12)
  for (let v = 0; v < 12; v++)
    if ((v + R((reduced ? 0 : t) * 6)) % 6 < 3)
      d('#e6e8e6', x + R(2 * S(v * 0.6 - (reduced ? 0 : t) * 2)), y - 9 - v)
}

const kind = {
  layer: -1,
  reach: 10,
  start(it, w) {
    it.knocked = -99
    it.asked = false
    it.out = false
    it.speaks = telling(it.says)
    it.speaks.start(it)
    // What was left on the sill is gone when she comes back, and the bowl is clean.
    const { kept } = it.land
    if (kept.loaf && kept.loaf < w.visits(it.land.id)) w.set(it.land, 'loaf-eaten', true, true)
  },
  prompt(it, w) {
    // Under this window she jumps for something else, so it answers only while she stands.
    if (!w.hero.ground) return null
    if (it.out) return prompts.take
    return w.time - it.knocked < comes + shows ? null : prompts.knock
  },
  wants(it, w, load) {
    return w.hero.ground && is(load, 'loaf') && !it.land.kept.loaf ? prompts.give : null
  },
  use(it, w) {
    if (w.carried) {
      takeFrom(w, it.id + '/has/loaf')
      it.land.kept.loaf = w.visits(it.land.id)
      it.knocked = w.time - comes
      it.takes = w.time
      w.noise('cloth', it.x, it.y - sill)
      w.say(it.lines.loaf, it)
      w.save()
      return 'drop'
    }
    if (it.out) {
      it.out = false
      it.land.kept.soups = (it.land.kept.soups ?? 0) + 1
      w.noise('sip', w.hero.x, w.hero.y - 24)
      w.set(it.land, 'soup', true)
      it.land.state.soup = w.time
      return 'take'
    }
    it.knocked = w.time
    it.asked = true
    w.call('knock', it.x, it.y - sill, it, 120)
    return 'operate'
  },
  step(it, w) {
    if (w.on(it.land, 'soup') && w.time - (it.land.state.soup ?? -99) > steams)
      w.set(it.land, 'soup', false)
    if (!it.asked || w.time - it.knocked < comes) return
    it.asked = false
    w.noise('cloth', it.x, it.y - sill - 10)
    const words = it.speaks.next(it, w)
    if (words) w.say(words, it)
    if (!w.on(it.land, 'home:undercroft-1')) return
    it.out = true
    w.noise('porcelain', it.x, it.y - sill)
  },
  paint(it, b, w, t) {
    const { d } = b
    const [x, y] = [R(it.x), R(it.y) - sill]
    const age = w.time - it.knocked
    // The curtain is drawn aside, a hand's breadth, and falls again.
    const wide = age > comes && age < comes + shows ? R(9 * S(((age - comes) / shows) * Math.PI)) : 0
    for (let u = 0; u < 12; u++) d(u % 4 ? '#7d8fb3' : '#5d6c94', x - 13 + (wide * (12 - u)) / 14 - wide / 2, y - 30, 2, 26) // prettier-ignore
    if (it.out) bowl(b, x + 2, y, t, w.reduced)
    if (age < comes || age > comes + shows) return
    const u = (age - comes) / shows
    const far = w.reduced ? 1 : S(u * Math.PI)
    const down = y - 4 + R(3 * far)
    const from = x + 13
    const long = R(12 * far)
    d(ink, from - long - 2, down - 6, long + 3, 9)
    d(sleeve, from - long + 3, down - 5, Math.max(0, long - 2), 7)
    for (let v = 0; v < 3; v++) d(v % 2 ? sleeve : knit, from - long - 1 + v * 2, down - 5, 2, 7)
    d(ink, from - long - 7, down - 4, 6, 6)
    d(skin, from - long - 6, down - 3, 5, 4)
    if (it.takes && w.time - it.takes < shows) {
      d(ink, from - long - 17, down - 5, 12, 7)
      d('#d48a59', from - long - 16, down - 4, 10, 5)
    }
  },
}

/**
 * The sill of Number 9: a knock, a hand, and with `home:undercroft-1` a bowl.
 *
 * - `lines` its words by name, `says` the order they come in, see `telling`
 */
export const nine = (options) => ({ kind, w: 26, h: 34, era: 'now', ...options })

// ---- she steams

const steam = {
  always: true,
  layer: 4,
  near(it, { d }, w, t) {
    if (!w.on(it.land, 'soup')) return
    const h = w.hero
    const age = w.time - (it.land.state.soup ?? -99)
    const left = Math.min(1, (steams - age) / 10)
    const now = w.reduced ? 0 : t
    for (let v = 0; v < R(16 * left); v++)
      for (const side of [-4, 3])
        if ((v + side + R(now * 6)) % 9 < 4)
          d(v < 8 ? '#e6e8e6' : '#a9b4bd', R(h.x + side + 2 * S(v * 0.5 - now * 2)), R(h.y) - 38 - v)
  },
}
/** For a minute after the soup she steams wherever she goes. */
export const warmth = () => ({ kind: steam, w: 1, h: 1, free: true })

// ---- then

const [dark, dim, pale, light] = tones

const washing = {
  layer: 1,
  reach: 10,
  start(it) {
    it.speaks = telling(it.says)
    it.speaks.start(it)
  },
  prompt: (it, w) => (w.hero.ground ? prompts.talk : null),
  use(it, w) {
    const words = it.speaks.next(it, w)
    if (words) w.say(words, it)
    return 'talk'
  },
  paint(it, b, w, t) {
    const { d, disk, ctx } = b
    const [x, y] = [R(it.x), R(it.y) - sill]
    d(dark, x - 17, y - 40, 34, 41)
    d(light, x - 15, y - 38, 30, 37)
    d(pale, x - 15, y - 38, 30, 12)
    // Pans on a rail, and she with her back to the lane, up to her elbows in it.
    for (const [n, u] of [-11, 7].entries()) {
      d(dark, u + x, y - 36, 1, 4)
      disk(dark, u + x, y - 30, 4 - n)
    }
    const rub = w.reduced ? 0 : R(2 * S(t * 5))
    d(dark, x - 8, y - 17, 17, 16)
    d(dim, x - 7, y - 16, 15, 15)
    d(light, x - 1, y - 16, 2, 15)
    d(light, x - 7, y - 5, 15, 2)
    for (const side of [-1, 1]) {
      d(dark, x + side * 9 - 2 + (side > 0 ? rub : -rub), y - 14, 5, 12)
      d(dim, x + side * 9 - 1 + (side > 0 ? rub : -rub), y - 13, 3, 10)
    }
    disk(dark, x, y - 23, 7)
    disk(dim, x, y - 23, 6)
    disk(dark, x, y - 30, 4)
    disk(dim, x, y - 30, 3)
    d(dark, x - 18, y - 2, 36, 5)
    d(pale, x - 17, y - 1, 34, 2)
    for (const [u, long] of [[-15, 6], [-9, 4], [8, 7]]) d(pale, x + u, y + 3, 2, long) // prettier-ignore
    emit(ctx, x, y - 20, 26, 0xa8f4cb, 0.25)
  },
}
/** A whole woman at the window of Number 9, then. She has not turned round yet. */
export const nineThen = (options) => ({ kind: washing, w: 30, h: 40, era: 'then', ...options })

// ---- what the hall mirrors of it: a small flower that somebody waters

/** The flowerpot on the sill, from the day the lower window is whole. */
export const pot = (options) => ({
  kind: {
    layer: -1,
    paint(it, { d }, w) {
      if (!w.meets(it)) return
      const [x, y] = [R(it.x), R(it.y)]
      d(ink, x - 4, y - 7, 8, 7)
      d('#b8645f', x - 3, y - 6, 6, 5)
      d('#4a9392', x - 1, y - 12, 2, 6)
      d(peach, x - 2, y - 14, 4, 3)
      d(cream, x - 1, y - 13, 2, 1)
    },
  },
  w: 10,
  h: 14,
  era: 'now',
  free: true,
  ...options,
})
