import { letterFor, person } from '../kit/parts/folk/person.js'
import { sign } from '../kit/parts/notes/sign.js'
import { at } from '../kit/place.js'
import { topOf } from '../kit/tiles.js'
import { only } from './parts/only.js'
import { undresser } from './parts/undresser.js'
import { witness } from './parts/witness.js'
import { murmurs, people, signs, talks } from './texts.js'

// Who lives here, and who came on Sundays.
const { toma, ren, lifeguard } = people
const cable = (w) => w.gear.has('cable')
const upstairs = (w, it) => it.y < topOf(it.land.row0 + 17)

// Where he announces from. When the lift has got its light he oils it, and once his mother has asked he eats at the
// table for one, half a floor down.
const lunch = [12, 14]
const liftMan = at(
  86,
  15,
  person({
    id: 'toma',
    look: 'toma',
    face: 1,
    act: 'sit',
    seat: 12,
    at: [
      { when: 'sent:toma', hour: lunch, to: [-2, 6], act: 'sit', face: 1 },
      { when: 'lift', hour: [8, 12], to: [6, 0], act: 'work', job: 'polishes', face: -1 },
      { when: 'lift', hour: [15, 19], to: [6, 0], act: 'work', job: 'polishes', face: -1 },
      { hour: [2, 5], to: [0, 0], act: 'doze' },
    ],
    mutters: murmurs.lunch,
    says: [
      { test: (w, it) => cable(w) && w.found.has('sent:toma') && !upstairs(w, it), say: toma.halfFloor, hail: true, once: true }, // prettier-ignore
      { first: true, test: cable, say: toma.firstWithBox },
      { first: true, say: toma.first },
      { test: cable, say: toma.box, once: true },
      { test: (w) => cable(w) && !w.gear.has('handheld'), say: toma.museum },
      { when: 'main', say: toma.main, once: true },
      { when: 'drain', say: toma.drain, once: true },
      { when: 'lift', say: toma.lift, once: true },
      { when: 'jar-table', say: toma.table, once: true },
      { when: 'jar-pump', say: toma.pump, once: true },
      { when: 'lamp', say: toma.tank, once: true },
      { when: 'organ', say: toma.organ, once: true },
      { when: 'clockwork/heat', say: toma.heat, once: true },
      { when: 'emptied', say: toma.plug, once: true },
      { found: 'odd:waterworks', say: toma.whistle, once: true },
      { found: 'tape:errand', say: toma.errand, once: true },
      { found: 'sent:toma', say: toma.afterLetter, once: true },
      { test: (w, it) => w.on(it.land, 'ren-down') && !renAt(w, it.land), say: toma.renDown },
      { test: (w, it) => !cable(w) && it.land.kept.otter === 'w', say: toma.sluice },
      { test: (w, it) => !cable(w) && w.on(it.land, 'saw-otter'), say: toma.otter },
      { test: (w, it) => cable(w) && !w.on(it.land, 'lift'), say: toma.liftWaiting },
      { test: cable, say: toma.sharedLunch, once: true },
      { test: (w) => !cable(w), first: false, say: toma.again },
      { weather: 'rain', say: toma.rain },
      { hour: [6, 10], say: toma.morning },
      { hour: [22, 5], say: toma.night },
      ...toma.later.map((say) => ({ again: 2, say })),
    ],
  }),
)

// Up to the first ride through the Eye he is at home here. Then he lives below, and once the door down there is
// open he comes up on every third visit for the plant's sake.
export const renAt = (w, land) =>
  !w.on(land, 'ren-down') || (w.on(land, 'underside/door') && w.visits(land.id) % 3 === 0)
const home = (w, it) => renAt(w, it.land)
const mark = (n) => (w, it) => it.land.kept.w === n
const back = (w, it) => w.on(it.land, 'underside/door')

// One round takes him a minute and a half: out of the bell, to the Eye with his knotted rope, a while of counting,
// home to the kettle. Over a dry floor he hangs out the washing on the way.
const ladder = [2, 0]
const diver = at(
  148,
  66,
  person({
    id: 'ren',
    look: 'ren',
    when: home,
    route: {
      clock: (w) => w.time,
      every: 90,
      second: 1,
      stops: [
        { at: 0, to: [0, 0], by: [{ straight: ladder }], job: 'waters', name: 'home', face: 1 },
        { at: 44, to: [-5, 7], by: [ladder, { straight: [2, 7] }], job: 'ropes', name: 'eye', face: -1 },
      ],
    },
    mutters: murmurs.plant.map((say) => ({ stop: 'home', say })),
    says: [
      { first: true, say: ren.first },
      { carrying: true, test: (w) => w.carried?.name?.startsWith('ballast'), say: ren.ballast },
      { test: back, say: ren.backUp, once: true },
      { test: (w, it) => back(w, it) && w.found.has('sent:ren'), say: ren.afterDoor, once: true },
      { found: 'home:underside-2', say: ren.bubbles, once: true },
      { when: 'main', say: ren.main, once: true },
      { when: 'drain', say: ren.drain, once: true },
      { when: 'cap', say: ren.cap, once: true },
      { found: 'sent:ren', say: ren.afterLetter, once: true },
      { when: 'saw-newt', say: ren.newt, once: true },
      { when: 'saw-eel', say: ren.eel, once: true },
      { stop: 'eye', say: ren.rope },
      { test: mark(0), say: ren.dry },
      { test: mark(1), stop: 'home', say: ren.deck },
      { test: mark(2), say: ren.full },
      { first: false, say: ren.again },
      { weather: 'rain', say: ren.rain },
      { hour: [21, 5], say: ren.night },
      ...ren.later.map((say) => ({ again: 2, say })),
    ],
  }),
)

const letters = [
  at(84, 15, letterFor({ who: 'toma', stays: 'pinned', up: 22, says: toma.letter })),
  at(147, 66, letterFor({ who: 'ren', stays: 'pinned', up: 8, when: home, says: ren.letter })),
]
const card = at(144, 73, only(sign({ id: 'ren-away', text: signs.renAway, look: 'board', when: (w, it) => !home(w, it) }))) // prettier-ignore

// Sunday, on the old page. Everything is dry where it should be dry.
const then = (col, floor, options) => at(col, floor - 1, person({ era: 'then', ...options }))
const sunday = [
  // A hall with tickets, and a lift boy who wears the same cap.
  then(92, 16, { id: 'lift-boy', look: 'toma', act: 'wave', face: -1 }),
  then(100, 16, { id: 'with-tickets', look: 'lady', face: -1 }),
  // The edge of the pool.
  then(79, 12, { id: 'floater', look: 'gentleman', face: -1, act: 'point', up: -1 }),
  then(49, 15, { id: 'swimmer', look: 'pupil', face: 1, act: 'wave', free: true }),
  // Behind the half doors somebody has been changing for a very long time.
  then(52, 36, {
    id: 'attendant',
    look: 'counter',
    strolls: [-6, 4],
    chats: [talks.cubicles.map(([who, say]) => ({ [who === 'bather' ? 'undresser' : who]: say }))],
  }),
  at(47, 35, undresser()),
  // A boiler man in the Pump House who has nothing to do, and the winter hall over the water.
  then(179, 56, { id: 'boiler-man', look: 'burl', act: 'doze' }),
  then(119, 44, { id: 'organist', look: 'station', act: 'work', face: -1 }),
  then(126, 44, { id: 'listener-1', look: 'widow', act: 'sit', seat: 10, face: -1 }),
  then(130, 44, { id: 'listener-2', look: 'gentleman', act: 'sit', seat: 10, face: -1 }),
  then(140, 44, { id: 'listener-3', look: 'pigtails', act: 'sit', seat: 10, face: -1 }),
  at(178, 73, sign({ id: 'well-shut', text: signs.well, look: 'board', era: 'then' })),
]

// Given up for somebody who sits on it properly: see parts/highchair.js.
export const guard = person({
  id: 'lifeguard',
  look: 'sailor',
  era: 'then',
  act: 'sit',
  seat: 52,
  face: 1,
  at: [{ when: 'high-chair', to: [4, 0], act: 'work' }],
  strolls: [-1, 1],
})
export const guardSays = lifeguard.chair

export const inhabitants = [witness(), liftMan, diver, letters, card, sunday]
