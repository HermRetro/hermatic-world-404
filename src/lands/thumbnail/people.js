import { at } from '../kit/place.js'
import { person } from '../kit/parts/people.js'
import { corner } from './lattice.js'
import { outside } from './parts/errand.js'
import { people } from './texts.js'

const says = people.luz

/** What Luz says over the kettle, and the glass she lends for it. Whoever walks off is told again. */
export const thanks = {
  say: (w) => [says.kettleBack, w.found.has('item:lens') ? says.alreadyOwnsLens : says.lend],
  sets: 'lent',
}

// What is on the threshold instead of a door.
const held = (what) => (w, it) =>
  it.land.things.some(
    (one) => one.what === what && w.carried !== one && !one.gone && Math.abs(one.x - threshold) < 14,
  )
const threshold = corner[0] + 128 * 16 + 8
const [owes, holdsOpen] = [
  ['kettle', '!lent'],
  ['lent', '!bridge'],
]

export const luz = at(
  139,
  55,
  person({
    id: 'luz',
    look: 'luz',
    // No wall closes on her while she walks through.
    vx: 0,
    at: outside,
    says: [
      { when: owes, hail: true, ...thanks },
      { when: owes, ...thanks },
      { carrying: 'kettle', hail: true, say: says.kettleCarried },
      { carrying: 'kettle', say: says.kettleCarried },
      { carrying: 'gnome', say: says.gnome },
      { carrying: 'lantern', test: (w) => w.carried.cover > 0.5, say: says.mothLantern },
      { carrying: 'lantern', say: says.jettyLantern },
      { carrying: 'boot', say: says.boot },
      { test: (w) => w.gear.tools.stick.lit, say: says.stick },
      { first: true, say: says.first },
      { when: holdsOpen, test: held('chair'), say: says.chairInWall },
      { when: holdsOpen, test: held('jar'), say: says.jarInWall },
      { when: 'bridge', once: true, say: says.bridge },
      { when: '!kettle', first: false, once: true, say: says.kettleAway },
      { when: '!kettle', first: false, once: true, again: 4, say: says.kettleLater },
      { found: 'thumbnail/snail-door', once: true, say: says.snail },
      // Peach splinters come down the chimney whenever the great square has tried it.
      { when: '!flue', test: (_, it) => it.land.state.jammed, say: says.jam },
      { when: ['flue', '!road/home-thumbnail'], once: true, say: says.flueLit },
      { when: 'road/home-thumbnail', once: true, say: says.windmill },
      { when: 'lent', once: true, say: says.tea },
      { when: '!perched', first: false, once: true, again: 2, say: says.perch },
      { found: 'thumbnail/sparrow', once: true, say: says.birdHome },
      says.blue,
      says.hole,
      ...says.later,
    ],
  }),
)
