import { at } from '../kit/place.js'
import { letterFor, person } from '../kit/parts/people.js'
import { note } from '../kit/parts/notes/note.js'
import { corner } from './lattice.js'
import { outside } from './parts/errand.js'
import { spectacles } from './parts/secrets/spectacles.js'
import { papers, people } from './texts.js'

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

// Three circles in blue pencil. The last one has come apart.
const circles = (pen, wide) => {
  const blue = '#3d6a86'
  pen.from(wide >> 1).use(blue)
  pen.ring(-44, 22, 15).ring(-44, 22, 13)
  pen.ring(0, 22, 15)
  for (const [x, from] of [
    [42, 90],
    [50, -90],
  ]) {
    const half = []
    for (let n = 0; n <= 12; n++) {
      const a = ((from + n * 15) * Math.PI) / 180
      half.push(x + Math.round(15 * Math.cos(a)), 22 + Math.round(15 * Math.sin(a)))
    }
    pen.path(half).line(half[0], half[1], half.at(-2), half.at(-1))
  }
}

const dark = (it) => !it.land.things.find((one) => one.name === 'lamp-c').lit
const mill = 'road/home-thumbnail'

const herself = at(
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
      { weather: 'rain', once: true, say: says.rain },
      { weather: 'fog', once: true, say: says.fog },
      { found: 'home:thumbnail-1', test: (_, it) => dark(it), once: true, say: says.bridgeInDark },
      { found: 'sent:luz', once: true, say: says.spectacles },
      { gear: 'cable', first: false, once: true, say: says.cable },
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
      { when: 'kettle', first: false, once: true, say: says.cushion },
      { when: mill, first: false, once: true, again: 2, say: says.draught },
      { when: ['stamps', mill], found: 'thumbnail/sparrow', once: true, say: says.nearHill },
      { found: 'sent:luz', first: false, once: true, again: 2, say: says.afterLetter },
      { first: false, once: true, say: says.return },
      { hour: [6, 11], first: false, say: says.morning },
      { hour: [17, 21], first: false, say: says.dusk },
      { hour: [22, 5], first: false, say: says.night },
      says.blue,
      says.hole,
      ...says.later,
    ],
  }),
)

/** Luz, what she writes down, her letter, and the pair of spectacles she can spare for whoever brought it. */
export const luz = [
  herself,
  at(
    141,
    54,
    note({
      id: 'thumbnail-lenses',
      leaves: { ...papers.bench, art: circles, tall: 44 },
      lies: 'pinned',
      look: 'blue',
      stays: true,
      dy: 16,
      free: true,
    }),
  ),
  at(138, 55, letterFor({ who: 'luz', says: { say: people.luz.letter }, stays: 'pinned', up: 34 })),
  at(142, 54, spectacles({ when: (w) => w.found.has('sent:luz'), up: 0 })),
]
