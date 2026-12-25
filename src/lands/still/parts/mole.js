import { done } from '../../kit/parts/finds/done.js'
import { person } from '../../kit/parts/folk/person.js'
import { spring } from '../../kit/parts/movers/spring.js'
import { still } from '../../kit/paint/decor.js'
import { prompts } from '../../words.js'

// Somebody lives under the fifth dent. Once in every fall he lifts the stone in it by a hand's breadth, watches the
// belfry come down, and lets the stone down again. T does not concern him: in his burrow he sweeps at his own pace.
const R = Math.round
/** When he looks out, and how far the stone goes up, in rows. */
export const peeps = { from: 34.6, to: 37.4, high: 0.5 }
const eases = 0.4

/** How far up the stone is at a time, 0 to `high`. */
export const lifted = (t) =>
  peeps.high * Math.max(0, Math.min(1, (t - peeps.from) / eases, (peeps.to - t) / eases))

const [ink, fur, light, nose] = ['#2a2440', '#5e5470', '#96747a', '#e69468']
const looker = {
  layer: -3,
  paint(it, b, w) {
    const { t } = it.land.kept
    const up = R(16 * lifted(t))
    if (up < 2) return
    const [x, y] = [R(it.x), R(it.y)]
    b.d('#11172f', x - 8, y - up, 17, up)
    // Two paws on the edge, his spectacles, a nose. He turns his head after her.
    const way = Math.sign(w.hero.x - x) * (t > 35.6 ? 1 : 0) || 1
    if (up < 5) return
    b.d(fur, x - 6, y - up + 1, 13, up - 1)
    b.d(light, x - 5, y - up + 1, 11, 1)
    for (const u of [-4, 1]) {
      b.d(ink, x + u + way, y - up + 2, 4, 4)
      b.d('#fff3bb', x + u + way, y - up + 3, 3, 2)
    }
    b.d(nose, x + (way > 0 ? 5 : -6), y - 3, 3, 2)
    for (const u of [-11, 8]) b.d(nose, x + u, y - 3, 4, 3)
  },
}
export const lookout = () => ({ kind: looker, id: 'lookout', w: 20, h: 12 })

// Clock springs, wound flat and hung on nails, small ones and large ones.
const coil = (r) =>
  still(2 * r + 4, 2 * r + 9, ({ d }) => {
    d(ink, r + 1, 0, 3, 5)
    d('#ffe3a3', r + 1, 1, 2, 2)
    for (let i = 0; i < r * 12; i++) {
      const a = i * 0.16
      const far = r - (i * r) / (r * 13)
      const [u, v] = [r + 2 + far * Math.cos(a), r + 6 + far * Math.sin(a)]
      d(i % 9 ? '#a8664f' : '#ffcc87', R(u), R(v))
    }
  })
const coils = [5, 8, 11].map(coil)
const hung = {
  layer: -3,
  reach: 10,
  start: (it) => (it.real = -9),
  prompt: () => 'Pluck',
  use(it, w) {
    it.real = w.time
    w.play(it, it.n * 2, { name: 'spring', up: 30, range: 90 })
    return 'operate'
  },
  paint(it, b, w) {
    const age = w.time - it.real
    const shivers = age < 0.9 && !w.reduced ? R(2 * Math.exp(-age * 3) * Math.sin(age * 16)) : 0
    coils[2 - it.n](b.ctx, R(it.x) + shivers, R(it.y) - 18 + 4 * it.n)
  },
}
export const coilOf = (n) => ({ kind: hung, id: 'spring-' + n, n, w: 16, h: 40, free: true })

/** He has nothing to say. Spoken to he looks up, sniffs, and gives the floor two knocks with his broom. */
export function sweeper() {
  /** @type {any} */
  const it = person({ id: 'mole', look: 'digger', job: 'sweeps', strolls: [-1, 1] })
  const { kind } = it
  it.kind = {
    ...kind,
    prompt: () => prompts.wave,
    wants: () => null,
    use(own, w, h) {
      own.heed = [h.x, h.y, w.time + 1.8]
      own.knocks = [w.time + 0.7, w.time + 1]
      w.noise('mole', own.x, own.y - 20)
      return 'talk'
    },
    step(own, w, dt) {
      kind.step(own, w, dt)
      if (!(own.knocks?.[0] <= w.time)) return
      own.knocks.shift()
      w.call('knock', own.x + own.dir * 8, own.y, own, 60)
      const dust = ['#a8937f', '#75636a']
      w.puff({ x: own.x + own.dir * 8, y: own.y - 1, count: 4, spread: 18, life: 0.5, colors: dust })
    },
  }
  return it
}
// The largest of them he sleeps on. The roof is low, so it is not a strong one.
export const bouncer = () =>
  spring({ id: 'mole-spring', look: 'coil', power: 2.6, then: (w, it) => void done(w, it) })
