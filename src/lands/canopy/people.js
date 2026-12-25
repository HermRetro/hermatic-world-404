import { cream, ink } from '../../art/brush.js'
import { keepsakeFor, letterFor, person } from '../kit/parts/folk/person.js'
import { stays } from '../kit/parts/folk/stays.js'
import { at } from '../kit/place.js'
import { callers } from './life/calls.js'
import { cups } from './life/cups.js'
import { chairs, hiveLamp } from './life/hobscorner.js'
import { washDay } from './life/washday.js'
import { honeyJar } from './parts/honeyjar.js'
import { xOf } from './squares.js'
import { murmurs, people as words } from './texts.js'

// Who lives here. Hob keeps bees and has soup twice a day, Ash sets out two cups and mends nothing.
const { hob, ash } = words
const has = (name) => (w) => w.found.has(name)
const lacks = (name) => (w) => !w.found.has(name)
const part = (it, name) => it.land.things.find((one) => one.id === it.land.id + '/' + name)

// ---- Hob ----

const box = (it) => part(it, 'queen')
const blownBack = (w, it) => part(it, 'move').went > 0 && box(it).homeX === box(it).x
function boxByTheFire(w, it) {
  const one = box(it)
  return w.carried !== one && one.x > xOf(96) && one.x < xOf(106) && one.y > it.y - 90
}
const early = lacks('gear:umbrella')
// The goat, or the bread it climbs for.
const metGoat = (w, it) => early(w) && (w.carried?.name === 'loaf' || !!it.land.state.metGoat)

const knot = [-62, 0]
const inn = [-23, 0]
// Under the old place, which is a lamp now, in the evening.
const underTheLamp = [2, 0]
const eats = { to: inn, act: 'work', job: 'drinks', face: -1, name: 'inn' }

// He has two homes, too far apart to see one from the other: he is awake wherever she is.
const everywhere = (who) => ({ ...who, kind: { ...who.kind, always: true } })

const beekeeper = at(
  124,
  35,
  everywhere(
    person({
      id: 'hob',
      look: 'hob',
      face: 1,
      at: [
        { hour: [12, 13.5], ...eats },
        { hour: [18, 19.5], ...eats },
        { when: ['bees', 'home:canopy-2'], hour: [19.5, 22], to: underTheLamp, act: 'sit', seat: 12, face: 1, name: 'lamp' }, // prettier-ignore
        { when: 'bees', to: knot, name: 'knot', face: -1 },
        { to: [0, 0], name: 'home', face: 1 },
      ],
      mutters: murmurs.brim,
      says: [
        { first: true, say: hob.first },
        { carrying: 'queen', when: '!bees', hail: 'now', once: true, say: hob.queen },
        { test: blownBack, when: '!bees', hail: true, once: true, say: hob.blownBack },
        { when: ['draught-low', '!bees'], hail: 'now', once: true, say: hob.still },
        { found: 'sent:hob', once: true, say: hob.afterLetter },
        { first: false, stop: 'home', when: ['!draught-low', '!bees'], once: true, say: hob.coat },
        { test: boxByTheFire, when: '!bees', say: hob.atInn, once: true },
        { when: 'bees', once: true, hail: true, say: hob.moved },
        { when: 'bees', first: false, gives: honeyJar({ id: 'family-jar' }), say: hob.honey },
        { found: ['item:hat', '!canopy/given-hat'], when: '!given-hat', once: true, say: hob.hat },
        { test: metGoat, once: true, say: hob.goat },
        { test: has('gear:umbrella'), once: true, say: hob.umbrella },
        { when: ['bees', 'home:canopy-2'], once: true, say: hob.hiveLamp },
        { when: 'homes', once: true, say: hob.homes },
        { when: 'flown', once: true, say: hob.flown },
        { test: (w, it) => it.land.kept.egg >= 4, once: true, say: hob.chick },
        { when: 'curtain', weather: 'wind', once: true, say: hob.curtain },
        { stop: 'inn', hour: [11, 14], say: hob.lunch },
        { stop: 'inn', hour: [17, 20], say: hob.supper },
        { weather: 'wind', say: hob.wind },
        { weather: 'rain', say: hob.rain },
        { weather: 'snow', say: hob.snow },
        { hour: [4, 7], say: hob.dawn },
        { hour: [21, 4], say: hob.night },
        { first: false, stop: 'home', when: '!bees', say: hob.again },
        { again: 2, when: '!homes', say: hob.ladders },
        { again: 2, when: '!flown', say: hob.hill },
        ...hob.later.map((say, n) => ({ again: 4 + n, say })),
      ],
    }),
  ),
)

// The first jar he gives her was the bees' idea, this one is his. It stands for every shelf in the world.
const sister = at(
  129,
  35,
  letterFor({
    who: 'hob',
    stays: 'pinned',
    up: 30,
    says: hob.letter,
    reward: honeyJar({ id: 'shining-jar' }),
  }),
)

// ---- Ash ----

const room = { to: [0, 0], name: 'room' }
const bench = [-9, 0]
const loft = [3, -6]
const indoors = (w) => ['rain', 'snow', 'storm'].includes(w.weather())
const sleeps = [23, 5.5]
const withSquare = (w) => [...w.found].some((name) => name.startsWith('with:'))

const forester = at(
  190,
  35,
  person({
    id: 'ash',
    look: 'ash',
    face: -1,
    wears: { hat: 'given-hat' },
    at: [
      { hour: sleeps, to: loft, act: 'lie', face: 1, name: 'bed' },
      { when: indoors, ...room, job: 'drinks' },
      { hour: [5.5, 10], to: bench, job: 'sweeps', face: -1, name: 'bench' },
      { hour: [17, 23], to: bench, job: 'drinks', face: -1, name: 'bench' },
      { ...room, job: 'knits' },
    ],
    says: [
      { stop: 'bed', say: ash.asleep },
      { first: true, say: ash.first },
      { when: 'balcony', once: true, say: ash.bench },
      { when: 'rope', once: true, say: ash.rope },
      { when: 'given-hat', once: true, say: ash.afterHat },
      { when: 'given-hat', test: withSquare, once: true, say: ash.square },
      { when: 'bees', once: true, say: ash.moved },
      { when: 'homes', once: true, say: ash.homes },
      { when: 'flown', once: true, say: ash.flown },
      { when: 'round', once: true, say: ash.round },
      { test: has('gear:umbrella'), once: true, say: ash.umbrella },
      { found: 'sent:ash', stop: 'bench', hour: [17, 23], once: true, say: ash.afterLetter },
      { when: 'marsh/fair', stop: 'bench', hour: [19, 23], once: true, say: ash.fair },
      { when: '!balcony', carrying: true, first: false, say: ash.fullHands },
      { when: '!balcony', first: false, once: true, say: ash.finches },
      { weather: 'wind', say: ash.wind },
      { weather: 'rain', say: ash.rain },
      { weather: 'snow', say: ash.snow },
      { hour: [5.5, 10], say: ash.morning },
      { hour: [17, 21], found: '!sent:ash', say: ash.evening },
      { hour: [21, 23], say: ash.night },
      { first: false, when: '!given-hat', test: lacks('item:hat'), say: ash.bareHead },
      { first: false, say: ash.again },
      ...ash.later.map((say, n) => ({ again: 3 + n, say })),
    ],
  }),
)

// By the door it hangs only while he sleeps. All day it is on his head.
function peg(b, x, y, w) {
  const hour = w.hour()
  b.d(ink, x - 1, y - 2, 4, 5)
  b.d('#d48a59', x, y - 1, 2, 3)
  if (hour < sleeps[0] && hour >= sleeps[1]) return
  for (const [u, v, wide, tall, tone] of [
    [-8, 6, 18, 5, ink],
    [-5, -2, 12, 9, ink],
    [-4, -1, 10, 7, '#4a9392'],
    [-4, 4, 10, 2, '#8b534d'],
    [-7, 7, 16, 3, '#4a9392'],
    [-7, 7, 9, 1, '#83d6cc'],
    [5, -5, 2, 9, '#efa855'],
  ])
    b.d(tone, x + u, y + v, wide, tall)
  b.d(cream, x - 3, y, 3, 1)
}
const hat = at(
  188,
  35,
  keepsakeFor({
    who: 'ash',
    item: 'hat',
    stays: peg,
    up: 26,
    says: ash.hat,
    reward: 'tape:homeward',
    shows: (b, x, y) => peg(b, x, y - 10, { hour: () => 0 }),
  }),
)

// Beside it hangs the yellow leaf that lay in it.
function withLeaf(b, x, y, w, t) {
  stays.pinned(b, x, y, w, t)
  for (const [u, v, wide, tone] of [
    [9, -2, 3, '#ffe59a'],
    [8, 0, 6, '#efa855'],
    [7, 2, 8, '#ffcc87'],
    [8, 4, 6, '#efa855'],
    [10, 6, 2, '#a45658'],
    [10, 8, 1, '#a45658'],
  ])
    b.d(tone, x + u, y + v, wide, 2)
}
const fromBea = at(192, 35, letterFor({ who: 'ash', stays: withLeaf, up: 27, dx: 2, says: ash.letter }))

export const people = [
  chairs,
  hiveLamp,
  beekeeper,
  sister,
  forester,
  hat,
  fromBea,
  cups,
  callers,
  washDay,
].flat()
