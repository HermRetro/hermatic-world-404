import { cool } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'
import { strikes } from './lightning.js'

// A moment can be carried in something of hers. A cable that sits in the rod while the light stands there fills with
// it, and keeps it, for time does not concern what she has with her. The next socket it goes into takes it, and
// spits out the plug, so that nobody rides off tied to the platform.
const swallows = 0.7
const R = Math.round
const [core, edge, halo] = ['#fff3bb', '#ffcc87', '#8cc6d0']

const kind = {
  always: true,
  layer: 6,
  start: (it) => (it.at = null),
  step(it, w) {
    const { land } = it
    const h = w.hero
    ;[it.x, it.y] = [h.x, h.y]
    const find = (name) => land.things.find((one) => one.name === name)
    it.rod ??= find('rod')
    it.end ??= find('tram-socket')
    const { cable } = w.gear.tools
    if (it.at !== null && w.time - it.at > swallows) {
      it.at = null
      if (!cable.holds(it.end)) return
      cable.drop(h)
      w.noise('spark', it.end.x, it.end.y - 20)
      w.noise('clack', it.end.x, it.end.y - 20)
    }
    if (w.on(land, 'tram')) return
    if (!w.on(land, 'spark')) {
      if (!strikes(land.kept.t) || !cable.holds(it.rod)) return
      w.set(land, 'spark', true, true)
      w.noise('spark', it.rod.x, it.rod.y)
      w.noise('hum', h.x, h.y - 14)
      w.puff({
        x: it.rod.x,
        y: it.rod.y - 8,
        count: 12,
        spread: 70,
        life: 0.6,
        glow: true,
        colors: [core, edge, halo],
      })
      return
    }
    if (!cable.holds(it.end)) return
    // Given away. From now on there is always enough in it.
    w.noise('spark', it.end.x, it.end.y - 20)
    w.puff({
      x: it.end.x,
      y: it.end.y - 20,
      count: 14,
      spread: 60,
      life: 0.6,
      glow: true,
      colors: [core, edge, halo],
    })
    it.at = w.time
    done(w, it.end, { sets: 'tram' })
  },
  near(it, b, w) {
    const { land } = it
    if (!w.on(land, 'spark') || w.on(land, 'tram') || !w.gear.has('cable')) return
    const h = w.hero
    // It sits in the coil at her hip and does not get any less.
    const [x, y] = [R(h.x) - h.dir * 5, R(h.y) - (h.low ? 9 : 15)]
    const n = w.reduced ? 0 : Math.floor(w.time * 2.5) % 3
    b.d(halo, x - 4, y - 1, 9, 3)
    b.d(core, x - 3, y, 7, 1)
    for (const [i, [u, v]] of [
      [-5, -4],
      [5, -2],
      [-1, 5],
    ].entries())
      b.d(i === n ? core : edge, x + u, y + v, i === n ? 2 : 1, 1)
    emit(b.ctx, x, y, 34, cool, 0.9)
  },
}

export const keptSpark = () => ({ kind, id: 'spark', x: 0, y: 0, free: true })
