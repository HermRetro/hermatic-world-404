import { cream, ink } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { hands } from '../../kit/stance.js'
import { prompts } from '../../words.js'

// Small company: a sparrow with a whistle, a duck that is not rubber, a pigeon that is not well, and whoever lives
// behind the nailed hole.

const R = Math.round
const S = Math.sin

// ---- the guard

const waits = 20
const [comes, thinks, blows, goes] = [1.6, 3.4, 4.4, 6]

function sparrow({ d }, x, y, dir, flies, t, whistle) {
  const flap = flies ? R(3 * S(t * 26)) : 0
  d(ink, x - 5, y - 8, 11, 8)
  d('#8a5a3c', x - 4, y - 7, 9, 6)
  d('#e6cdb0', x - 3, y - 3, 7, 2)
  d('#5a3a34', x - 4 - (dir > 0 ? 0 : -3), y - 6 - Math.max(0, flap), 5, 3)
  d(ink, x + dir * 4 - 2, y - 11, 6, 5)
  d('#8a5a3c', x + dir * 4 - 1, y - 10, 4, 3)
  d(cream, x + dir * 4 + (dir > 0 ? 1 : 0), y - 10)
  d(ink, x - dir * 8 - 1, y - 6, 4, 2)
  if (!flies) for (const u of [-1, 2]) d(ink, x + u, y, 1, 2)
  if (!whistle) return
  d('#cfd6e6', x + dir * 8 - 2, y - 8, 5, 3)
  d(ink, x + dir * 8, y - 7)
}

const guard = {
  start(it) {
    it.sat = 0
    it.came = null
  },
  step(it, w, dt) {
    const h = w.hero
    const on = !h.old && h.sit > 0.6 && Math.abs(h.x - it.x) < 16 && Math.abs(h.y - it.y) < 14
    if (it.came === null) {
      it.sat = on ? it.sat + dt : 0
      if (it.sat > waits) {
        it.came = w.time
        w.noise('sparrow', it.x + 60, it.y - 60)
      }
      return
    }
    const age = w.time - it.came
    // It has carried the whistle all the way. It looks at it, and at her, and then it does it itself.
    if (age > thinks && !it.blown) {
      it.blown = true
      w.noise('whistle', it.x, it.y - 44)
      done(w, it, { x: it.x, y: it.y - 40 })
    }
    if (age < goes) return
    it.came = null
    it.sat = 0
    it.blown = false
  },
  near(it, b, w, t) {
    if (it.came === null) return
    const age = w.time - it.came
    const { load } = hands(w.hero)
    const [X, Y] = [load.x, load.y + 1]
    if (age < comes) {
      const u = w.reduced ? 1 : age / comes
      return sparrow(
        b,
        R(X + (1 - u) * 130),
        R(Y - (1 - u) * 70 - 14 * S(u * Math.PI)),
        -1,
        u < 1,
        t,
        true,
      )
    }
    if (age > blows) {
      const u = w.reduced ? 0 : (age - blows) / (goes - blows)
      return sparrow(b, R(X - u * 150), R(Y - u * 90), -1, u > 0, t, true)
    }
    const dir = age < comes + 0.8 ? -1 : 1
    sparrow(b, X, Y + (age > thinks && age % 0.2 < 0.1 ? -1 : 0), dir, false, t, true)
    if (age > thinks)
      for (let n = 0; n < 3; n++) b.d(cream, X + 13 + n * 4, Y - 10 - n * 2, 1, 4 + n * 3)
  },
}
/** Whoever sits on the chair of the guard long enough is relieved by a sparrow. */
export const relief = (options) => ({ kind: guard, w: 24, h: 24, era: 'now', free: true, ...options })

// ---- the duck

const lead = {
  start(it) {
    it.quiet = 0
  },
  step(it, w, dt) {
    if (w.on(it.land, it.sets)) return
    it.duck ??= it.land.things.find((one) => one.name === it.of)
    const { duck } = it
    const h = w.hero
    // It goes where she goes, always a little later, as if by chance.
    if (h.swimming && Math.abs(h.y - duck.y) < 170 && Math.abs(h.x - duck.x) < 330) {
      const gap = h.x - duck.x
      if (Math.abs(gap) > 26) duck.homeX = Math.max(it.from, Math.min(it.to, duck.homeX + Math.sign(gap) * 52 * dt)) // prettier-ignore
      duck.x += Math.max(-52 * dt, Math.min(52 * dt, duck.homeX - duck.x))
    }
    const ashore =
      h.ground && !h.swimming && h.sit > 0.6 && Math.abs(h.x - it.x) < 40 && Math.abs(h.y - it.y) < 24
    it.quiet = ashore && duck.x < it.from + 56 ? it.quiet + dt : 0
    if (it.quiet < 1.6) return
    w.noise('splash', duck.x, duck.y)
    w.noise('duck', it.x, it.y - 10)
    w.puff({ x: it.x, y: it.y - 8, count: 14, spread: 26, vy: -40, gravity: 160, life: 0.7, colors: ['#a5f3ee', cream] }) // prettier-ignore
    done(w, it)
  },
}
/** Takes the duck `of` along, between `from` and `to`, to the shore this lies on. */
export const landing = (options) => ({ kind: lead, w: 40, h: 16, era: 'now', ...options })

// ---- the pigeon on the pendulum

const seasick = {
  layer: 2,
  always: true,
  paint(it, b, w, t) {
    if (w.sky.at(it.x).night < 0.4) return
    const bob = (it.bob ??= it.land.things.find((one) => one.name === it.of))
    if (!bob) return
    const { d } = b
    const [x, y] = [R(bob.x) + 12, R(bob.y) - bob.h]
    const lean = Math.max(-2, Math.min(2, R((bob.vx ?? 0) / 40)))
    d(ink, x - 7, y - 10, 13, 10)
    d('#7f8fa6', x - 6, y - 9, 11, 8)
    d('#5d6c86', x - 6, y - 7, 7, 4)
    d(ink, x + 2 + lean, y - 16, 7, 8)
    // As green as a pigeon can be.
    d('#8fae8a', x + 3 + lean, y - 15, 5, 6)
    d('#e0a052', x + 8 + lean, y - 12, 3, 2)
    const shut = w.reduced || t % 5 > 1.2
    d(ink, x + 5 + lean, y - 13, 2, shut ? 1 : 2)
    for (const u of [-3, 1]) d('#d9655a', x + u, y, 2, 1)
  },
}
/** A pigeon spends its nights on the bob `of`, and does not feel well. */
export const nightPigeon = (options) => ({
  kind: seasick,
  w: 16,
  h: 16,
  free: true,
  era: 'now',
  ...options,
})

// ---- the nailed hole

const nailed = {
  layer: -1,
  reach: 4,
  start(it) {
    it.n = 0
    it.hit = -9
  },
  // It is one of the lowest, behind the table: she has to crouch for it.
  prompt: (it, w) => (w.hero.ground && w.hero.low && w.time - it.hit > 0.3 ? prompts.poke : null),
  wants: () => null,
  first: () => 6,
  use(it, w) {
    it.n++
    it.hit = w.time
    it.seen = it.n % 3 === 0
    w.noise(it.seen ? 'cat' : 'wood', it.x, it.y - 12)
    if (it.seen) done(w, it, { x: it.x, y: it.y - 12 })
    return 'operate'
  },
  paint(it, { d }, w) {
    const [x, y] = [R(it.x), R(it.y)]
    // The upper board has lost one of its nails, and the other is bent.
    const age = w.time - it.hit
    const far = it.seen && age < 3 ? Math.min(1, age * 5, (3 - age) * 4) : age < 0.25 ? 0.25 : 0
    // Now and then something in there blinks.
    if (!far && (w.time + 3) % 9 < 1.1 && !w.reduced)
      for (const u of [-3, 3])
        d('#ffe29c', x + u, y - 12, 2, (w.time + 3) % 9 > 0.5 && (w.time + 3) % 9 < 0.62 ? 0 : 2)
    if (!far) return
    const v = R(9 * far)
    d(ink, x - 9, y - 18, 19, v)
    if (far === 1) {
      // Two ears, two eyes, and an opinion.
      d('#6b5a78', x - 7, y - 16, 15, 7)
      for (const u of [-7, 5]) d('#6b5a78', x + u, y - 18, 3, 3)
      const lid = age % 1.7 > 1.5 ? 1 : 3
      for (const u of [-4, 3]) {
        d('#ffe29c', x + u, y - 14, 3, lid)
        d(ink, x + u + 1, y - 14, 1, lid)
      }
      d('#e8a0a0', x, y - 11, 1)
    }
    d(ink, x - 11, y - 10 + (v >> 2), 23, 5)
    d('#c57351', x - 10, y - 9 + (v >> 2), 21, 3)
  },
}
/** One of the holes that are nailed up. Three times is once too often for whoever sleeps in it. */
export const nailedHole = (options) => ({
  kind: nailed,
  w: 20,
  h: 22,
  free: true,
  era: 'now',
  ...options,
})
