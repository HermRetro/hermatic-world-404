import { done } from '../../kit/parts/finds/done.js'
import { ring } from '../../kit/ring.js'
import { sneezeAll } from './root.js'

const R = Math.round
// What tickles him, how often he tries, and how long each try takes.
const light = 0.25
const [tries, each, holds] = [3, 0.95, 0.7]

// So far around his nose it tickles. Whoever faces him sets it down behind herself, on the side of his ear.
const [before, behind] = [42, 90]

const tickles = (one) => one.what !== undefined && one.weight <= light && !one.gone

/** Something light that lies or sinks about his nose. */
const found = (it, w) =>
  w.awake.find((one) => tickles(one) && one !== w.carried && one.x > it.x - before && one.x < it.x + behind && one.y > it.y - it.h && one.y < it.y + 6) // prettier-ignore

/** Whoever stands before it is blown back a few steps, up on his beard. */
function gust({ nostril }, w) {
  const h = w.hero
  if (h.ride || h.hold || Math.hypot(h.x - nostril.x, h.y - nostril.y) > 110) return
  Object.assign(h, { vx: 190, vy: -210, dir: -1, ground: null, flung: true })
}

const kind = {
  layer: 3,
  start(it) {
    it.nostril = { x: it.x + it.hole[0], y: it.y + it.hole[1] }
    it.t = -1
    it.one = null
    it.sniffed = 0
    // How far his face is screwed up, from 0 to 1.
    it.screwed = 0
  },
  step(it, w, dt) {
    it.screwed = it.t < 0 ? Math.max(0, it.screwed - dt * 2) : Math.min(1, it.t / (tries * each))
    if (!w.meets(it) || w.kept(it)) return
    if (it.t < 0) {
      const one = found(it, w)
      if (one) {
        it.one = one
        it.t = 0
        it.breath = 0
        one.gone = true
        return
      }
      // He has noticed what she brings, and his nose moves a little towards it.
      const { carried, hero } = w
      if (
        !carried ||
        !tickles(carried) ||
        Math.hypot(hero.x - it.x, hero.y - it.y) > 90 ||
        w.time < it.sniffed
      )
        return
      it.sniffed = w.time + 2.4
      w.noise('sigh', it.x, it.y, { pitch: 1.8, soft: true })
      ring(w, it.land, it.nostril.x, it.nostril.y, { from: 3, to: 14, lasts: 0.7 })
      return
    }
    it.t += dt
    if (it.t < tries * each) {
      if (it.t < it.breath * each) return
      it.breath++
      w.call('sigh', it.nostril.x, it.nostril.y, it, 200)
      ring(w, it.land, it.nostril.x, it.nostril.y, { from: 4 + 4 * it.breath, to: 3, lasts: 0.6 })
      return
    }
    if (it.t < tries * each + holds) return
    const { one } = it
    it.t = -1
    it.one = null
    one.gone = false
    w.begin(one)
    w.call('sneeze', it.nostril.x, it.nostril.y, it, 900)
    w.puff({ ...it.nostril, vx: 60, vy: -150, spread: 120, count: 26, life: 1.1, colors: ['#eef6e6', '#fff3bb', '#d08a5c'] }) // prettier-ignore
    if (!w.reduced) w.shake = 0.35
    for (const n of [1, 2, 3]) ring(w, it.land, it.nostril.x, it.nostril.y, { from: 10 * n, to: 70 * n, lasts: 0.5 + 0.3 * n }) // prettier-ignore
    gust(it, w)
    sneezeAll(it.land, w)
    done(w, it, it.nostril)
  },
  paint(it, b, w) {
    if (it.t < 0) return
    // It dances before the hole, in with every small breath and nearly out again.
    const n = Math.min(tries, it.t / each)
    const phase = n % 1
    const near = it.t > tries * each ? 1 : 0.4 + 0.5 * Math.sin(phase * Math.PI)
    const x = R(it.nostril.x + 13 * (1 - near) + (w.reduced ? 0 : 2 * Math.sin(it.t * 21) * near))
    const y = R(it.nostril.y - 12 * (1 - near))
    for (let u = 0; u < 12; u++) {
      const v = R(2 * Math.sin((u / 12) * Math.PI) + u * 0.4)
      b.d(u % 4 ? '#eef6e6' : '#8993ae', x + u, y - v - 1, 1, u < 3 ? 1 : 3)
    }
  },
}

/**
 * His nose. Anything of 0.25 at most that lies or sinks near it tickles: three small breaths, and then every
 * root of the land blows at once. `hole` is where the nostril is, from the foot of this.
 */
export const nose = ({ sets, hole, ...more }) => ({
  kind,
  id: 'nose',
  sets,
  hole,
  when: '!giant',
  w: 2 * before,
  h: 104,
  ...more,
})
