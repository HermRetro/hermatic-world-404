import { still } from '../../kit/paint/decor.js'
import { holderOf, load } from '../../kit/parts/loads/load.js'
import { box, ink, wood } from './tones.js'

// What comes out of the film, slightly crooked. The same white stripe on the
// same pot, wherever it ends up.
function pottery({ d }) {
  for (let v = 0; v < 20; v++) {
    const half = 3 + 5 * Math.sin((v / 20) * 2.6 + 0.45)
    const lean = v < 9 ? 1 : 0
    d(ink, 9 - half - 1 + lean, 19 - v, half * 2 + 2, 1)
    d('#5fb3a5', 9 - half + lean, 19 - v, half * 2, 1)
    d('#99e3ca', 9 - half + 1 + lean, 19 - v, 2, 1)
    if (v > 12 && v < 16) d('#fff3bb', 9 - half + lean, 19 - v, half * 2, 1)
  }
  d(ink, 5, 0, 10, 2)
}

const finished = load({ id: 'pot', name: 'pot', w: 18, h: 20, paint: pottery })

// The finished pot comes out only once the mast sends. Sol leaves it where
// she put it until she is well on her way. Nothing else is taken.
export const pot = {
  id: 'flowers',
  kind: {
    always: true,
    start(it) {
      it.made = it.sol = null
    },
    step(it, w) {
      if (w.kept(it) || !w.on(it.land, 'carrier')) return
      const one = (it.made ??= w.add(it.land, { ...finished, x: it.x, y: it.y }))
      if (one.land !== it.land || one.gone || one === w.carried || holderOf(one)) return
      const sol = (it.sol ??= it.land.things.find((other) => other.name === 'sol'))
      if (!sol || one.y !== sol.y || Math.abs(one.x - sol.x) > 44 || one.vy || one.vx) return
      if (Math.abs(w.hero.x - sol.x) < 340 && Math.abs(w.hero.y - sol.y) < 205) return
      w.remove(one)
      w.keep(it)
    },
  },
  w: 0,
  h: 0,
}

export const flowers = still(42, 54, (b) => {
  const { d, disk, line } = b
  box(d, 4, 46, 32, 4, wood)
  d(ink, 31, 50, 4, 4)
  d('#b25d4b', 32, 50, 2, 3)
  for (const [x, y] of [
    [9, 15],
    [24, 12],
    [16, 6],
  ]) {
    line(ink, 21, 31, x, y, 2)
    line('#74aa80', 21, 31, x, y)
    disk(ink, x, y, 6, 5)
    for (const [u, v] of [
      [-3, 0],
      [0, -3],
      [3, 0],
      [0, 3],
    ])
      disk('#ffba75', x + u, y + v, 2)
    disk('#d15242', x, y, 2)
    d('#fff3bb', x - 1, y - 1, 2)
  }
  disk('#4b8267', 26, 22, 5, 2)
  line('#94cd85', 21, 25, 30, 21)
  b.ctx.translate(11, 26)
  pottery(b)
})
