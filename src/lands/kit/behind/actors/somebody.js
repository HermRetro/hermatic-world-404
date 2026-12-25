import { airs } from '../tones.js'
import { poses, stamp } from '../marks.js'
import { toward } from '../../numbers.js'
import { behindOf, groundAt } from '../stage.js'

const R = Math.round
const S = Math.sin
const ink = '#0f1229'

const heads = {
  cap: ['.KKKK..', 'KcccKK.', '.KffK..', '.KffK..'],
  hat: ['..KKK..', '..KKK..', 'KKKKKKK', '.KffK..', '.KffK..'],
  bare: ['.KKKK..', '.KKffK.', '.KfffK.', '..KKK..'],
}
const coat = ['.KKKKK.', 'KcccLK.', 'KcccLK.', 'KcccLK.', 'KccccLK', 'KccccLK', 'KKKKKKK']

// What somebody has with them, painted round the hand and looking right.
const things = {
  suitcase({ d }) {
    d(ink, -3, -1, 8, 6)
    d('#9f514b', -2, 0, 6, 4)
    d('#ffcc87', -2, 0, 6, 1)
    d(ink, 0, -2, 2, 1)
  },
  ladder({ d }) {
    d(ink, -16, -13, 34, 2)
    d(ink, -16, -8, 34, 2)
    d('#bf7161', -16, -13, 34, 1)
    for (let x = -13; x < 17; x += 5) d(ink, x, -12, 1, 5)
  },
  umbrella({ d }) {
    for (let y = 0; y < 5; y++) d(ink, -3 - y * 2, -21 + y, 7 + y * 4, 1)
    for (let y = 1; y < 4; y++) d('#a45658', -2 - y * 2, -21 + y, 5 + y * 4, 1)
    d(ink, 0, -17, 1, 18)
  },
  broom({ d }) {
    d('#bf7161', 1, -10, 1, 16)
    d(ink, -1, 5, 5, 4)
    d('#ffcc87', 0, 6, 3, 2)
  },
}

/**
 * A small person far away who has something to do. They walk between their place and `to` (a place in the
 * world), stay there for `stays` seconds and come back.
 * - `walks` when: `always`, `with` her (only while she walks), `against` her (only while she does not)
 * - `sits` what they do while she sits still: `sits`, `waves`, `looks` (towards the `hint`) or nothing
 * - `carries` suitcase, ladder, umbrella, broom, or a painter `(b) => ...` round the hand
 * - `head` cap, hat or bare; `pace` pixels a second; `size` 1 is 20 pixels high, 2 twice that
 * With reduced motion they stand at one end and then at the other.
 */
export function somebody({
  to = null,
  walks = 'always',
  sits = 'looks',
  stays = 3,
  carries = null,
  head = 'cap',
  pace = 11,
  size = 1,
  air = airs.dusk.near,
  ...rest
} = {}) {
  const inks = { K: ink, c: air.rim, L: '#a86a5a', f: '#d99a72' }
  // 0 to 3 walking, 4 standing, 5 sitting, 6 and 7 waving.
  const body = poses(
    24,
    30,
    (b, n) => {
      const { d } = b
      const low = n === 5 ? 4 : 0
      const feet = [
        [-3, 2],
        [-1, 1],
        [2, -3],
        [1, -1],
      ][n] ?? [-2, 1]
      if (n === 5) d(ink, -2, -3, 8, 3)
      else for (const [k, x] of feet.entries()) d(ink, x, -4, 2, n === (k ? 3 : 1) ? 3 : 4)
      stamp(b, coat, inks, -3, -11 + low - (n < 4 ? n % 2 : 0))
      const rows = heads[head]
      stamp(b, rows, inks, -3, -10 - rows.length + low - (n < 4 ? n % 2 : 0))
      // The arm goes up from the shoulder, and its hand from side to side.
      if (n > 5)
        for (let y = 0; y < 7; y++) d(ink, 3 + (n === 6 ? R(y * 0.3) : R(y * 0.7)), -9 - y, 2, 2)
    },
    29,
  )
  const thing = typeof carries === 'function' ? carries : things[carries]
  return {
    act: {
      name: 'somebody',
      start(it) {
        it.dir = 1
        it.walked = it.rest = it.calm = 0
        it.back = false
        it.pose = 4
      },
      goal: (it) => (it.back || !to ? it.homeX : to.x * it.layer.rate),
      hold(it, w) {
        it.back = Math.floor(w.time / 12) % 2 === 0
        it.x = this.goal(it)
        it.pose = this.calmly(it, w) ?? 4
      },
      // How they sit, wave or look round while she sits, or undefined.
      calmly(it, w) {
        if (!sits || w.quiet < 0.8) return undefined
        if (it.hint) it.dir = Math.sign(behindOf(it, w, it.hint).x - it.x) || 1
        return { sits: 5, waves: w.reduced ? 6 : 6 + (Math.floor(w.time * 2.5) % 2), looks: 4 }[sits]
      },
      step(it, w, dt) {
        const calm = this.calmly(it, w)
        const moving = Math.abs(w.hero.vx) > 20
        const may = walks === 'always' || (walks === 'with') === moving
        const gap = this.goal(it) - it.x
        const arrived = Math.abs(gap) < 1
        const going = calm === undefined && may && !arrived
        it.v = toward(it.v ?? 0, going ? Math.sign(gap) * pace : 0, 60 * dt)
        it.x += Math.sign(it.v) * Math.min(Math.abs(it.v * dt), Math.abs(gap))
        it.walked += Math.abs(it.v) * dt
        if (going) it.dir = Math.sign(gap)
        if (arrived && to && (it.rest += dt) > stays) {
          it.rest = 0
          it.back = !it.back
        }
        const walking = Math.abs(it.v) > 2
        it.pose = calm !== undefined && !walking ? calm : walking ? Math.floor(it.walked / 4) % 4 : 4
      },
      paint(it, b, s) {
        const { ctx } = b
        const low = it.pose === 5 ? 3 : 0
        const swing = it.pose < 4 ? 0 : R(0.6 * S(s.t * 1.1))
        ctx.save()
        ctx.translate(R(it.x), R(groundAt(it, it.x)) + 1)
        ctx.scale(size * it.dir, size)
        if (thing) {
          ctx.save()
          ctx.translate(5, -6 + low + swing)
          thing(b)
          ctx.restore()
        }
        body(ctx, 0, 0, it.pose)
        ctx.restore()
      },
    },
    ...rest,
  }
}
