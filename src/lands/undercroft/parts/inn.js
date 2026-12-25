import { ink } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { tones } from '../../kit/paint/oldpage.js'
import { hands } from '../../kit/stance.js'
import { prompts } from '../../words.js'
import { dim, wood } from '../furniture/piece.js'
import { paperHat } from './crowd.js'
import { telling } from './teller.js'

// The inn has twelve places and eleven guests. The twelfth is a little stool, and it is still there.

const R = Math.round
/** @type {[string, string, string]} */
const paper = [ink, '#f4e3d2', '#b8645f']
// So long after she got up they still know who has sat there.
const warm = 20

const stool = {
  layer: 0,
  start: (it) => (it.sat = -99),
  touch(it, w, h) {
    if (!h.old && h.sit > 0.5) it.sat = w.time
  },
  step(it, w) {
    const h = w.hero
    const near = Math.abs(h.x - it.x) < 130 && Math.abs(h.y - it.y) < 50
    if (!h.old || !near || w.time - it.sat > warm || !w.on(it.land, 'supper')) return
    it.sat = -99
    const party = it.land.things.find((one) => one.name === it.party)
    party.toasted = w.time
    w.noise('glasses', it.x, it.y - 40)
    w.noise('applause', it.x, it.y - 40)
    w.set(it.land, 'toasted', true, true)
    done(w, it)
  },
  paint(it, b, w) {
    const { d } = b
    const [x, y] = [R(it.x), R(it.y)]
    // Lower than the chairs, and somebody has polished it.
    for (const u of [-6, 4]) {
      d(ink, x + u - 1, y - 8, 4, 8)
      d(dim[3], x + u, y - 8, 2, 7)
    }
    d(ink, x - 9, y - 11, 19, 4)
    d(wood[3], x - 8, y - 10, 17, 2)
    d(w.kept(it) ? '#fff3bb' : wood[4], x - 8, y - 10, 17)
  },
}
/** The stool. Whoever sits on it today is seen at supper then: the glasses of `party` go up. */
export const littleStool = (options) => ({ kind: stool, w: 20, h: 12, era: 'now', ...options })

// ---- the hat

const hat = {
  passing: true,
  layer: 1,
  reach: 10,
  always: true,
  start: (it) => (it.on = false),
  prompt: (it, w) => (it.on || !w.hero.ground ? null : prompts.take),
  wants: () => null,
  use(it, w) {
    it.on = true
    w.set(it.land, 'hat', true)
    w.noise('paper', it.x, it.y)
    return 'operate'
  },
  step(it, w) {
    // It stays on until she leaves the land. Then it is on its plate again.
    if (!it.on || w.plane.landAt(w.hero.x, w.hero.y - 8) === it.land) return
    it.on = false
    w.set(it.land, 'hat', false)
  },
  paint(it, b) {
    if (it.on) return
    const [x, y] = [R(it.x), R(it.y)]
    b.d(ink, x - 11, y - 3, 22, 3)
    b.d('#cfc5d2', x - 10, y - 3, 20, 2)
    paperHat(b, x, y - 3, paper)
  },
  near(it, b, w) {
    const h = w.hero
    if (!it.on || h.old || w.carried || h.ride) return
    const { load } = hands(h)
    b.ctx.save()
    b.ctx.translate(R(load.x), R(load.y) + 5)
    if (h.turned) b.ctx.scale(1, -1)
    paperHat(b, 0, 0, paper)
    b.ctx.restore()
  },
}
/** The paper hat of the twelfth guest, on its plate at the edge of the table. She may wear it here. */
export const guestHat = (options) => ({ kind: hat, w: 22, h: 14, era: 'now', free: true, ...options })

// ---- the boy

const [dark, mild, pale, light] = tones
const stares = 4

const boy = {
  layer: 2,
  reach: 12,
  keen: 400,
  start(it) {
    it.speaks = telling(it.says)
    it.speaks.start(it)
    it.rung = 0
    it.saw = -99
  },
  prompt: (it, w) => (w.hero.ground && w.time - it.saw > stares ? prompts.talk : null),
  use(it, w) {
    const words = it.speaks.next(it, w)
    if (words) w.say(words, it)
    return 'talk'
  },
  // A bell out of her pocket turns the hour like a page. Twice he thinks nothing of it.
  hear(it, w, call) {
    if (call.name !== 'bell' || call.note !== undefined || call.by !== w.hero) return
    if (++it.rung % 3) return
    it.saw = w.time
    w.noise('noticed', it.x, it.y - 30)
    done(w, it, { x: it.x, y: it.y - 24 })
  },
  paint(it, b, w, t) {
    const { d, disk } = b
    const [x, y] = [R(it.x), R(it.y)]
    const sees = w.time - it.saw < stares
    const supper = w.on(it.land, 'supper')
    // At market he polishes, at supper he carries.
    const rub = w.reduced || sees || supper ? 0 : R(5 * Math.sin(t * 6))
    const way = sees ? Math.sign(w.hero.x - it.x) || 1 : -1
    for (const u of [-4, 1]) {
      d(dark, x + u - 1, y - 9, 5, 9)
      d(pale, x + u, y - 8, 3, 7)
      d(dark, x + u - 2, y - 2, 6, 2)
    }
    d(dark, x - 7, y - 23, 14, 15)
    d(mild, x - 6, y - 22, 12, 13)
    // The cloth of an apron, tied twice round him.
    d(light, x - 4, y - 17, 9, 11)
    d(dark, x - 6, y - 17, 12)
    disk(dark, x, y - 29, 7)
    disk(light, x, y - 29, 6)
    d(dark, x - 6, y - 36, 12, 4)
    d(mild, x - 5, y - 35, 10, 3)
    for (const u of [-5, 0, 4]) d(dark, x + u, y - 38, 2, 3)
    if (sees) for (const u of [-3, 2]) d(dark, x + u + way, y - 30, 2, 3)
    else for (const u of [-4, -1]) d(dark, x + u, y - 28, 1, 2)
    if (supper) {
      d(dark, x - 15, y - 22, 12, 4)
      d(light, x - 14, y - 21, 10, 2)
      disk(dark, x - 9, y - 26, 5, 4)
      disk(pale, x - 9, y - 26, 4, 3)
      return
    }
    d(dark, x - 14 + rub, y - 32, 10, 5)
    d(light, x - 13 + rub, y - 31, 8, 3)
    d(mild, x - 8, y - 25, 4, 4)
  },
}
/** The boy with the cloth, and at supper with the soup. `says` as for `telling`. */
export const innBoy = (options) => ({ kind: boy, w: 16, h: 36, era: 'then', ...options })
