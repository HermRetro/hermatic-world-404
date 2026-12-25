import { still } from '../../paint/decor.js'
import { emit } from '../../../../lighting/lights.js'
import { embers, drop, drowned, spread, flame, sparks } from './flames.js'
import { prompts } from '../../../words.js'

const R = Math.round

const tick = still(16, 12, (b) => {
  b.line('#332039', 1, 5, 5, 9, 4)
  b.line('#332039', 5, 9, 12, 1, 4)
  b.line('#ed903c', 2, 7, 5, 10, 2)
  b.line('#ed903c', 6, 9, 12, 3, 2)
  b.line('#ffda56', 2, 6, 5, 9, 2)
  b.line('#ffda56', 6, 8, 12, 2, 2)
  b.line('#fff9bf', 7, 6, 12, 1)
})

/**
 * A campfire where she rests: the first time she comes near it lights, and from then on the game
 * goes on from here. Sitting down beside it does the same again. E takes a burning stick from it.
 *
 *     f: campfire({ n: 2 })     // the second fire of this land in `lands/fires.js`
 *
 * It is called `fire:<land>-<n>` in the save. With `cold: true` it stays unlit until somebody brings a
 * flame. With `when` there is no fire, nor its wood, before that signal is on. Under water it does not burn, but
 * does again once that has fallen. Sitting beside it and holding Up lets the hours go by.
 * @param {{ n?: number, id?: string, cold?: boolean, [more: string]: any }} options
 */
export function campfire({ n, id = 'fire-' + n, cold: waits = false, ...more }) {
  const nameOf = (it) => 'fire:' + it.land.id + '-' + (n ?? id)
  const rest = (it, w) => {
    w.rest = { land: it.land.id, x: it.x, y: it.y }
    it.at = w.time
    w.found.add(nameOf(it))
    w.event = 'camp'
  }
  const burns = (it, w) => it.lit && !it.drowned && w.meets(it)
  const cold = (it, w) => !it.lit && !it.drowned && w.meets(it)
  const light = (it, w) => {
    it.lit = true
    w.call('pop', it.x, it.y - 8, it, 120)
    w.puff({ x: it.x, y: it.y - 10, vy: -60, spread: 30, count: 12, glow: true, colors: embers })
    rest(it, w)
  }
  return {
    ...more,
    id,
    w: 24,
    h: 24,
    margin: 10,
    kind: {
      layer: 1,
      reach: 16,
      always: true,
      mark: (it, w) => (burns(it, w) ? 'fire' : null),
      start(it, w) {
        it.lit = w.found.has(nameOf(it))
        it.at = -9
        it.feet = null
        it.drowned = false
      },
      step(it, w) {
        if (!it.feet) it.feet = [-8, -4, 0, 4, 8].map((dx) => drop(w, it, dx))
        if (w.meets(it)) drowned(it, w, it.y - 8)
        if (!burns(it, w)) return
        if (w.ticks % 20 === 0) spread(w, it.x, it.y - 10, 5, it)
      },
      touch(it, w, h) {
        if (cold(it, w) && !waits && h.ground) return light(it, w)
        if (!burns(it, w)) return
        const here = w.rest?.x === it.x && w.rest.y === it.y && w.rest.land === it.land.id
        if ((!here && h.ground) || (h.sit > 0.5 && w.time - it.at > 6)) rest(it, w)
      },
      rests: burns,
      cold,
      kindle(it, w) {
        if (!cold(it, w)) return false
        light(it, w)
        return true
      },
      prompt: (it, w) => (burns(it, w) && w.gear.tools.stick.left < 9 ? prompts.takeFire : null),
      wants: (it, w, load) => (burns(it, w) && load.kind.kindle && !load.lit ? prompts.light : null),
      use(it, w) {
        if (w.carried) w.carried.kind.kindle(w.carried, w, it.x, it.y)
        else w.gear.tools.stick.take()
        return 'light'
      },
      light: (it, w) => (burns(it, w) ? { x: it.x, y: it.y - 11, radius: 84, hot: true } : null),
      paint(it, b, w, t) {
        if (!w.meets(it)) return
        const x = R(it.x)
        const y = R(it.y)
        const age = w.time - it.at
        const flare = !w.reduced && age < 0.65 ? Math.sin(Math.PI * Math.sqrt(age / 0.65)) : 0
        for (let j = 0; j < 5; j++) {
          b.d('#2f2137', x - 10 + j * 4, y - 4, 5, Math.max(4, (it.feet?.[j] ?? 0) + 5))
          b.d('#ac6550', x - 9 + j * 4, y - 3, 4, 2)
        }
        if (!burns(it, w)) {
          for (const side of [-1, 1])
            for (let i = 0; i < 6; i++) {
              const u = x + side * (2 * i - 5)
              b.d('#392338', u - 1, y - 6 - i, 4, 3)
              b.d('#ce835b', u, y - 6 - i, 2)
            }
          return
        }
        flame(b, x, y - 4, 1, w.reduced ? 0 : t, flare)
        emit(b.ctx, x, y - 11, 84 + flare * 27, undefined, 1.26 + flare * 0.45)
        if (!w.reduced) sparks(b, x, y - 4, t)
      },
      near(it, b, w) {
        const age = w.time - it.at
        if (age > 1.2) return
        tick(b.ctx, it.x, it.y - 60 - R(12 * Math.min(1, w.reduced ? 1 : age * 2)))
      },
    },
  }
}
