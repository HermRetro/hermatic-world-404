import { fits } from '../body.js'
import { sense } from '../sense.js'
import { boxFits } from '../boxes.js'
import { tumble } from '../parts/loads/tumble.js'
import { flame, spread, tinder } from '../parts/fire/flames.js'
import { hands } from '../stance.js'
import { ink, rose, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { prompts } from '../../words.js'

// A burning stick from a fire: light and heat for as long as it lasts, which
// can be read from its length and its flame. It lights whatever it brushes.
const burning = 12
const longest = 15
const smoke = ['#8993ae', '#555073']

const lengthOf = (left) => 5 + Math.round((longest - 5) * Math.min(1, left / burning))
// The flame shrinks in three steps, so she sees it coming.
const strength = (left) => (left > 7 ? 1 : left > 2.6 ? 0.72 : 0.46)
const glowOf = (left) => 60 + 30 * strength(left)

// `lean` is which way it leans in her hand, away from her hair; in the ground it stands.
function draw(b, x, y, left, t, still, lean = 0) {
  const tall = lengthOf(left)
  const at = (up) => x + lean * Math.floor(up / 4)
  for (let up = tall; up > 0; up -= 4) b.d(ink, at(up) - 1, y - up, 4, Math.min(4, up))
  for (let up = tall; up > 0; up -= 4) {
    const high = Math.min(4, up)
    b.d('#6d3746', at(up), y - up, 2, high)
    b.d(rose, at(up), y - up, 1, high)
  }
  // The end that has been in the fire.
  b.d('#2f2137', at(tall), y - tall, 2, 4)
  b.d('#ff8051', at(tall), y - tall, 1, 2)
  flame(b, at(tall) + 1, y - tall + 2, strength(left) * 0.62, still ? 0 : t)
}

const fume = (w, x, y) => {
  w.noise('hiss', x, y)
  w.puff({ x, y, vy: -34, spread: 9, wide: 3, count: 8, gravity: -24, life: 0.9, colors: smoke })
}

// The same stick stuck into the ground or onto a crate. It burns on there.
const planted = {
  reach: 14,
  layer: 3,
  start: (it) => (it.weight = 0),
  step(it, w, dt) {
    tumble(it, w, dt)
    it.left -= dt
    if (it.left <= 0 || w.levelAt(it.x, it.y - lengthOf(it.left)) !== null) {
      fume(w, it.x, it.y - lengthOf(it.left))
      return w.remove(it)
    }
    spread(w, it.x, it.y - lengthOf(it.left) - 3, 5, it)
  },
  prompt: () => prompts.take,
  use(it, w) {
    w.gear.tools.stick.take(it.left)
    w.remove(it)
    return 'lift'
  },
  light: (it) => ({ x: it.x, y: it.y - lengthOf(it.left) - 4, radius: glowOf(it.left), hot: true }),
  paint(it, b, w, t) {
    const x = Math.round(it.x)
    const y = Math.round(it.y) + 1
    draw(b, x - 1, y, it.left, t, w.reduced)
    emit(b.ctx, x, y - lengthOf(it.left) - 4, glowOf(it.left), undefined, 1.2)
  },
}

/** @param {any} w */
export function stick(w) {
  let left = 0
  // With Down held she sticks it into the ground instead of lighting anything.
  let laying = false

  // About where her fist is; the picture asks her for the exact place.
  const handOf = (h) => ({
    x: Math.round(h.x) + h.dir * 13,
    y: Math.round(h.y) - sense(h) * (h.low ? 5 : 18),
  })
  // On her knees she needs that hand herself and only lays it on the stick.
  const fistOf = (h) => (h.low ? handOf(h) : hands(h).front)
  const tipOf = (h) => {
    const { x, y } = handOf(h)
    return { x, y: y - sense(h) * (lengthOf(left) + 3) }
  }
  // She holds it to whatever is before her, and down to whatever lies at her feet.
  const hold = (h, reach, way) => {
    const { x, y } = tipOf(h)
    const high = way(w, x, y, reach)
    return way(w, x, Math.round(h.y) - sense(h) * 8, reach) || high
  }
  // As far before her as there is room between crates and walls, and up a slope as well.
  function spotFor(h) {
    const x = Math.round(h.x)
    const y = Math.round(h.y) - 2
    for (let far = 13; far > 0; far--) {
      const at = x + h.dir * far
      for (let up = 0; up <= far; up++)
        if (boxFits(w, null, at - 2, y - up - 12, at + 2, y - up)) return { x: at, y: y - up }
    }
    return { x, y }
  }
  const out = (h) => {
    const tip = tipOf(h)
    left = 0
    fume(w, tip.x, tip.y)
  }

  const tool = {
    name: 'stick',
    w,
    /** Whether she holds a burning stick. */
    get lit() {
      return left > 0
    },
    /** How many seconds it will still burn. */
    get left() {
      return left
    },

    /** Gives her a burning stick for so many seconds. */
    take(seconds = burning) {
      left = seconds
    },

    /** Puts it out: a splash, a gust, a drip from the roof. */
    douse() {
      if (left > 0) out(w.hero)
    },

    /** Sticks it into the ground before her, where it burns on. */
    plant(h) {
      if (left <= 0) return
      w.add(w.landOf(h.x, h.y - 8), { kind: planted, ...spotFor(h), w: 4, h: 12, left })
      left = 0
    },

    full: () => left > 0,

    press(h, input) {
      laying = !!(input.down || input.drop)
      return false
    },

    use(h) {
      if (left <= 0 || h.ride) return false
      if (!laying && hold(h, 18, spread)) return true
      if (h.hold || h.swimming || !fits(w, h, Math.round(h.x), Math.round(h.y))) return false
      this.plant(h)
      w.event = 'drop'
      return true
    },

    prompt(h) {
      if (left <= 0 || h.ride) return null
      if (!laying && hold(h, 18, tinder)) return prompts.light
      return h.hold || h.swimming ? null : prompts.plant
    },

    after(h, input, dt) {
      if (left <= 0) return
      const tip = tipOf(h)
      left -= dt
      // She may wade with it, but she needs that hand to swim.
      if (left <= 0 || h.swimming || w.levelAt(tip.x, tip.y) !== null) return out(h)
      hold(h, 6, spread)
      if (left < 2.6 && w.ticks % 24 === 0)
        w.puff({ x: tip.x, y: tip.y, vx: -h.vx * 0.1, count: 2, glow: true, colors: [peach, '#ff8051'] })
    },

    lights: () => {
      if (left <= 0 || !w.hero) return []
      return [{ ...tipOf(w.hero), radius: glowOf(left), hot: true }]
    },

    paint(b) {
      if (left <= 0 || !w.hero) return
      const { x, y } = fistOf(w.hero)
      emit(b.ctx, x, y - lengthOf(left), glowOf(left), undefined, 1.25)
    },

    // Over the dark, but behind her fist.
    shine(b, t) {
      if (left <= 0 || !w.hero) return
      const { x, y } = fistOf(w.hero)
      draw(b, x - 1, y + 4, left, t, w.reduced, w.hero.dir)
    },

    drop() {
      left = 0
    },
  }
  return tool
}
