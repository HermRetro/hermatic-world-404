import { cream, ink } from '../../../art/brush.js'
import { spring } from '../../kit/parts/movers/spring.js'
import { listener } from '../../kit/parts/tapes/listener.js'
import { at } from '../../kit/place.js'
import { honeyJar } from '../parts/honeyjar.js'
import { spot } from '../parts/spot.js'

// A horn flower that turns to whoever wears something over the ears. Once it has heard the tune of the pines it lies
// open like a drum, and from it one gets to where the flagpole has a nest of its own, with somebody's honey in it.
const R = Math.round

const drum = spring({ look: 'drum', power: 9 })
const skin = {
  ...drum,
  kind: {
    ...drum.kind,
    // Until it has opened there is nothing to jump on.
    box: (it, w) => (w.meets(it) ? drum.kind.box(it, w) : null),
    step: (it, w, dt) => void (w.meets(it) && drum.kind.step(it, w, dt)),
    paint(it, b, w) {
      if (!w.meets(it)) return
      const [x, y] = [R(it.x), R(it.y)]
      const flat = R(Math.max(0, Math.min(it.give, it.flat)))
      const top = y - it.h + flat
      b.d(ink, x - 3, top + 6, 7, it.h - 6 - flat)
      b.d('#4d7a56', x - 2, top + 6, 5, it.h - 6 - flat)
      b.d('#8fae62', x - 2, top + 6, 2, it.h - 6 - flat)
      for (const [half, v, tone] of /** @type {[number, number, string][]} */ ([
        [24, 0, ink],
        [23, 1, '#efa855'],
        [22, 2, '#e17c50'],
        [17, 4, '#a45658'],
        [10, 7, '#703a48'],
      ])) {
        b.d(ink, x - half - 1, top + v, half * 2 + 3, 3)
        b.d(tone, x - half, top + v, half * 2 + 1, 2)
      }
      for (let u = -20; u <= 20; u += 8) b.d('#fff3bb', x + u, top + 1, 4, 1)
    },
  },
}

// A basket somebody once kept a look-out in, hooked to the inner side of the pole of the wind sleeve. Further out one
// could jump from it into the highest nest.
const nest = {
  always: true,
  layer: 0,
  start(it, w) {
    it.full = false
    if (w.on(it.land, 'flower')) fill(it, w)
  },
  step(it, w) {
    if (w.on(it.land, 'flower')) {
      if (!it.full) fill(it, w)
      return
    }
    // As long as she has no way up there it keeps nothing: a loaf thrown from the crown comes down to her again.
    for (const load of it.land.things)
      if (load.under === it) {
        Object.assign(load, { under: null, vx: -70, vy: -110 })
        w.noise('spring', it.x, it.y, { volume: 0.4 })
      }
  },
  box: (it) => ({ left: it.x - 20, right: it.x + 20, top: it.y, bottom: it.y + 5, ledge: true }),
  paint(it, b) {
    const { d } = b
    const [x, y] = [R(it.x), R(it.y)]
    // The hook around the pole.
    b.line(ink, x + 12, y + 12, x + 24, y + 22, 3)
    b.line('#9f514b', x + 12, y + 12, x + 24, y + 22, 1)
    d(ink, x - 21, y - 2, 42, 14)
    for (let v = 0; v < 12; v += 4)
      for (let u = 0; u < 40; u += 5)
        d((u / 5 + v / 4) % 2 ? '#d48a59' : '#9f514b', x - 20 + u, y - 1 + v, 4, 3)
    d('#ffcc87', x - 20, y - 1, 38, 1)
    d(ink, x - 16, y + 12, 32, 2)
    // Whoever sat here looked west: a sock on a stick, for the wind.
    d(ink, x - 19, y - 16, 2, 15)
    d(cream, x - 28, y - 16, 9, 4)
  },
}
function fill(it, w) {
  it.full = true
  // It may be standing at home by now, or on her head. It is there again when she comes another day.
  w.add(it.land, { ...honeyJar({ id: 'crow-jar' }), x: it.x + 10, y: it.y })
}

export const hilltop = [
  at(107, 11, listener({ id: 'flower', tune: 'evergreen', look: 'horn', sets: 'flower', faces: -1 })),
  at(109, 11, { ...skin, id: 'flower-drum', when: 'flower', dx: 4 }),
  at(114, 7, { kind: nest, id: 'crows-nest', free: true, w: 40, h: 14, dx: 12 }),
  at(114, 6, spot({ id: 'crow', w: 40, h: 20, dx: 12, when: 'flower' })),
].flat()
