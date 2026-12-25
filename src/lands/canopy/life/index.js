import * as beasts from '../../kit/parts/creatures/index.js'
import { at } from '../../kit/place.js'
import { caterpillar } from './caterpillar.js'
import { dormouse } from './dormouse.js'
import { dive } from './dive.js'
import { jay } from './jay.js'
import { molehill } from './molehill.js'
import { snails } from './snails.js'
import { touch } from './touch.js'
import { woodpecker } from './woodpecker.js'

// Every room has somebody who lives in it and minds what she does.

// Whoever opens an umbrella up there is not alone for long.
const withHer = (it, w) => {
  const h = w.hero
  return h.ground || h.hold || h.ride ? null : { x: h.x - 26 * h.dir, y: h.y - 46 }
}
const swifts = (id, more) =>
  beasts.flock({ id, n: 9, goal: withHer, near: 330, weighs: 0, bold: true, ...more })

/** She has met the goat: Hob talks about it. */
const memory = {
  always: true,
  step(it, w) {
    if (it.land.state.metGoat || w.ticks % 40) return
    it.goat ??= it.land.things.find((one) => one.name === 'goat')
    if (Math.hypot(it.goat.x - w.hero.x, it.goat.y - w.hero.y) < 130) it.land.state.metGoat = true
  },
}

const cricket = {
  hum: (it, w) =>
    Math.hypot(w.hero.x - it.x, w.hero.y - it.y) > 60 && w.hour() > 15 ? 'cricket' : null,
}

export const life = [
  at(100, 20, { kind: memory, free: true, w: 16, h: 16 }),
  // The Landing, and the moss of First Weights.
  at(180, 54, beasts.squirrel({ id: 'landing-squirrel', range: 90 })),
  dormouse,
  // The Street.
  woodpecker,
  at(191, 27, beasts.moths({ id: 'ash-moths', count: 7, keen: 150 })),
  at(54, 26, beasts.owl({ id: 'owl', knows: [{ x: 2 * 16, y: 18 * 16, until: 'moths' }] })),
  caterpillar,
  // The nests, the Hill and the sky over them.
  jay,
  at(74, 9, { kind: cricket, free: true, w: 8, h: 8 }),
  molehill,
  at(150, 6, swifts('nest-swifts', { art: 'swallow' })),
  at(172, 5, swifts('dawn-swifts', { art: 'starling', n: 7 })),
  // Half way down. The Chair Below has only this one, and it is in no hurry.
  at(18, 52, beasts.snail({ id: 'slow-snail', speed: 9 })),
  at(100, 54, beasts.fireflies({ id: 'arch-lights', count: 8 })),
  // The needles.
  dive,
  at(38, 71, beasts.hedgehog({ id: 'needle-hedgehog' })),
  at(24, 77, beasts.mouse({ id: 'cone-mouse', nest: 32, gathers: false })),
  snails,
  touch,
  at(45, 73, beasts.frog({ id: 'root-frog', range: 30 })),
].flat()
