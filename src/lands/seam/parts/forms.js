import { entrust, holderOf, release } from '../../kit/parts/loads/holders.js'
import { still } from '../../kit/paint/decor.js'
import { ink, mix, paper, spines, wood } from '../look/tones.js'
import { dry } from './line.js'
import { isDry, onSide } from './sides.js'

// The pile of forms on the front desk, as high as the tank beside it. Whatever she puts there is the cat's
// business; `land.state.gift` is that thing until the cat is done with it.
export const tall = 37
// Where things lie on it, counted from the middle of the desk.
const middle = -57
const place = -48
const R = Math.round

/** Only what would make a proper splash. Everything else is put down beside it like anywhere. */
const pushable = (load) => load.what === 'weight' || load.title || load.what === 'sequel'

const ledgers = still(46, tall + 4, ({ d }, w, h) => {
  let y = h
  for (const [n, [high, tone]] of /** @type {[number, string][]} */ ([
    [8, spines[2]],
    [6, spines[0]],
    [7, spines[3]],
    [6, spines[4]],
    [5, spines[5]],
  ]).entries()) {
    y -= high
    const u = 2 + ((n * 5) % 4)
    const wide = 39 - ((n * 3) % 4)
    d(ink, u - 1, y - 1, wide + 2, high + 1)
    d(tone, u, y, wide, high)
    d(mix(tone, paper.light, 0.35), u, y, wide)
    d(mix(tone, ink, 0.5), u, y + high - 1, wide)
    d(paper.face, u + wide - 3, y + 1, 3, high - 2)
    d(wood.gold, u + 6, y + (high >> 1), 9)
  }
})

/** The one that waits on the desk in the beginning, back in its place and nobody has touched it. */
function atHome(it, w) {
  it.weight ??= it.land.things.find((one) => one.name === 'paperweight')
  const one = it.weight
  if (!one || one.gone || one === w.carried || holderOf(one)) return null
  return Math.abs(one.x - one.homeX) < 2 && Math.abs(one.y - one.homeY) < 24 ? one : null
}

const kind = {
  layer: 0,
  always: true,
  reach: 24,
  start(it) {
    it.has = null
    it.pushed = 0
    it.blown = 0
    it.land.state.forms = it
    it.land.state.gift = null
  },
  seat: (it) => [R(it.x + place + it.pushed), R(it.y - tall)],
  step(it, w, dt) {
    const { state } = it.land
    it.blown = Math.max(0, it.blown - dt)
    // Taken back before the cat was done.
    if (state.gift && it.has !== state.gift) state.gift = null
    if (!isDry(w, it.x + place, it.y - 4)) {
      if (it.has && !it.has.page) release(w, it.has)
      return
    }
    if (it.lay && !it.has) {
      it.blown = 1.1
      const colors = [paper.light, paper.face]
      const from = { x: it.x + middle, y: it.y - tall }
      w.noise('paper', from.x, from.y)
      w.puff({
        ...from,
        vx: -30,
        vy: -46,
        spread: 60,
        wide: 12,
        count: 9,
        gravity: 34,
        life: 1.6,
        size: 3,
        colors,
      })
    }
    if (!it.has) {
      const one = atHome(it, w)
      if (one) {
        it.pushed = 0
        one.page = dry
        entrust(w, one, it)
        one.slipX = one.slipY = 0
      }
    }
    it.lay = !!it.has
  },
  prompt: () => null,
  wants: (it, w, load) =>
    !it.has && pushable(load) && isDry(w, it.x + place, it.y - 4) ? 'Place' : null,
  use(it, w) {
    const one = w.carried
    w.carried = null
    it.pushed = 0
    entrust(w, one, it)
    it.lay = true
    it.land.state.gift = one
    w.noise('knock', it.x + place, it.y - tall)
    return 'drop'
  },
  paint(it, b) {
    const x = R(it.x + middle)
    onSide(b, it, dry, [x - 30, x + 30], () => {
      ledgers(b.ctx, x, it.y)
      // The forms themselves: a thick white heap while something holds them down, two sheets if not.
      const { d } = b
      const top = R(it.y) - tall
      const many = it.has ? 4 : 2
      for (let n = 0; n < many; n++) {
        d(ink, x - 17 + (n % 2), top + 4 - n, 32, 1)
        d(n % 2 ? paper.face : paper.light, x - 16 + ((n * 3) % 4), top + 3 - n, 30, 1)
      }
      if (it.has) return
      // The others have blown over the edge of the desk and lie where they came down.
      for (const [u, v] of [
        [-36, 48],
        [-52, 48],
        [-41, 0],
      ]) {
        d(ink, x + u, it.y + v - 2, 13, 2)
        d(paper.light, x + u + 1, it.y + v - 2, 11, 1)
      }
    })
  },
}

/** Its square is the middle of the desk, so that everywhere on it E puts things onto the forms. */
export const forms = (options) => ({ kind, id: 'forms', w: 160, h: tall, free: true, ...options })
