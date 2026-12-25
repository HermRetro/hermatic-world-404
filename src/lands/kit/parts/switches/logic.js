import { ink } from '../../../../art/brush.js'
import { casing, reveal } from '../movers/machinery.js'

const R = Math.round
const mint = '#86ffdc'

const orderKind = {
  always: true,
  layer: -2,
  start(it, w) {
    it.done = !!w.on(it.land, it.sets)
    it.last = it.of.map((name) => !!w.on(it.land, name))
    // Switches that are kept are still thrown after loading: she goes on from there.
    const first = it.last.indexOf(false)
    it.count = it.done || first < 0 ? it.of.length : first
    it.sorry = 0
  },
  step(it, w, dt) {
    it.sorry = Math.max(0, it.sorry - dt)
    if (it.done) return
    for (const [n, name] of it.of.entries()) {
      const on = !!w.on(it.land, name)
      const rose = on && !it.last[n]
      it.last[n] = on
      if (!rose || it.of.indexOf(name) !== n) continue
      if (name === it.of[it.count]) {
        it.count++
        w.noise('right', it.x, it.y, { step: it.count })
      } else {
        // Everything falls back, the switches too, for good, and the wrong one may be the first.
        it.count = name === it.of[0] ? 1 : 0
        it.sorry = 0.5
        w.noise('wrong', it.x, it.y)
        for (const [i, other] of it.of.entries()) {
          if (other === name) continue
          w.set(it.land, other, false, true)
          it.last[i] = false
        }
        if (!it.count) w.set(it.land, name, false, true)
        if (!it.count) it.last[n] = false
      }
    }
    if (it.count < it.of.length) return
    it.done = true
    w.set(it.land, it.sets, true, it.keep)
    w.call('bell', it.x, it.y, it, 260)
    reveal(w, it)
  },
  paint(it, b, w) {
    const { x, y, of, style } = it
    const wide = of.length * 9 + 5
    const shake = it.sorry > 0 && !w.reduced ? R(2 * Math.sin(it.sorry * 40)) : 0
    const left = R(x - wide / 2) + shake
    casing(b, left, y - 14, wide, 14, style)
    for (let n = 0; n < of.length; n++) {
      const lit = n < it.count
      const u = left + 4 + n * 9
      b.d(ink, u - 1, y - 11, 8, 8)
      b.d(lit ? '#3d9c8d' : it.sorry > 0 ? '#a45658' : '#2c2f4c', u, y - 10, 6, 6)
      b.d(lit ? mint : it.sorry > 0 ? '#ff8a66' : '#555073', u, y - 10, 4, 3)
      if (lit) b.d('#eafff6', u + 1, y - 9, 1, 1)
    }
  },
}

/**
 * Listens for signals coming on in the right order and then turns its own on. A row
 * of lamps on the wall shows how far she is; a wrong one puts them out and throws the
 * switches back.
 *
 * - `sets` the signal
 * - `of` the signals in their order; a name may come only once
 * - `keep` solved for good
 * - `style` 'wood', 'iron', 'stone', 'brass'
 *
 * @param {any} options
 */
export function order({ sets, of, keep = true, style = 'iron', ...more }) {
  return { kind: orderKind, sets, of, keep, style, w: of.length * 9 + 5, h: 14, free: true, ...more }
}

const allKind = {
  always: true,
  start(it) {
    it.on = undefined
  },
  step(it, w) {
    const on = w.meets(it)
    if (on === it.on) return
    it.on = on
    if (on || !it.keep) w.set(it.land, it.sets, on, it.keep)
  },
}

/**
 * Turns a signal on while others hold: `all({ sets: 'gate', when: ['a', '!b'] })`.
 * Nothing of it can be seen. `when` may also be a function of `(w, it)`.
 *
 * @param {{ sets: string, when: any, keep?: boolean }} options with `keep` once is enough for good
 */
export function all({ sets, when, keep = false, ...more }) {
  return { kind: allKind, sets, when, keep, free: true, ...more }
}
