import { at } from '../../kit/place.js'
import { letterFor, person } from '../../kit/parts/folk/person.js'
import { hidden } from '../parts/visitor/cloth.js'
import { isBalloon } from '../parts/air/balloon.js'
import { hats } from '../parts/arrival/crowd.js'
import { murmurs, people as words } from '../texts.js'
import { lately } from './heard.js'
import { teaTime } from './tea.js'

// Ada tests the air with one wet finger, Bram reads it from eleven glasses. By day each stands before the own door,
// after dark they sit at a table, and once both letters have come they sit at one. They speak about whatever she
// has just said, about what has changed since, about the weather, and otherwise about each other.
const { ada, bram } = words
const said = (name, seconds) => (w, it) => !!lately(it.land, name, seconds)
const saidAt = (name, mast) => (w, it) => lately(it.land, name) === mast
const once = (say, more) => ({ say, once: true, ...more })
const house = (it) => it.land.things.find((one) => one.id === it.land.id + '/house')
const tied = (w, it) => !house(it).off && !house(it).sunk
const oneSky = (w) => [...w.found].some((name) => name.startsWith('sky:'))
const wet = ['rain', 'storm']

const adaSays = [
  { first: true, weather: wet, say: ada.firstRain },
  { first: true, say: ada.first },
  // She has made something, and it lies ready as soon as somebody has said SHE.
  { when: 'answered', first: false, say: ada.answered, gives: 'item:flag', hail: 'now' },
  // What the visitor carries or wears just now.
  { test: (w, it) => hidden(it.land), say: ada.hidden, hail: 'now' },
  { carrying: 'crate', say: ada.crate },
  { test: (w) => isBalloon(w.carried), say: ada.balloon, hail: 'now' },
  // What she has just hoisted, wherever it was.
  once(ada.hoisted, { test: said('any', 600) }),
  { when: '!answered', test: said('she up'), say: ada.up },
  { test: said('trailing'), say: ada.lastNot },
  { test: said('two kettles'), say: ada.twoThings },
  { test: said('impossible'), say: ada.nonsense },
  { test: said('she not hold'), say: ada.lace },
  { test: said('kettle not hold'), say: ada.dropped },
  { test: said('kettle not where'), say: ada.shutters },
  { test: (w, it) => house(it).off < -280, say: ada.house },
  // What has changed for good, each once.
  { when: ['sent:ada', '!sent:bram'], say: ada.afterLetter },
  once(ada.morningAfter, { when: ['sent:ada', 'sent:bram'], hour: [6, 12] }),
  once(ada.whale, { when: 'whale' }),
  once(ada.lid, { when: 'lid' }),
  once(ada.arrival, { when: 'arrival' }),
  once(ada.bellrock, { when: 'bellrock' }),
  once(ada.fogBell, { when: ['bellrock', 'marsh/bell'] }),
  once(ada.weather, { when: 'weather' }),
  once(ada.sky, { when: '!weather', test: oneSky }),
  once(ada.train, { when: 'sleeper/stops' }),
  once(ada.balloonHome, { found: 'item:flag', test: (w, it) => w.visits(it.land.id) > 1 }),
  // The weather and the hour.
  { weather: 'storm', first: false, say: ada.storm },
  { weather: 'fog', first: false, say: ada.fog },
  { weather: 'snow', first: false, say: ada.snow },
  { weather: 'clear', first: false, hour: [7, 18], say: ada.sunshine },
  { stop: 'table', first: false, say: ada.night },
  { when: '!answered', first: false, say: ada.ears },
  { first: false, say: ada.again },
  { again: 2, test: tied, say: ada.middle },
  { again: 3, say: ada.tuesday },
  ...ada.later.map((say, n) => ({ again: 2 + n, say })),
]

const bramSays = [
  { first: true, weather: wet, say: bram.rain },
  { first: true, say: bram.first },
  { test: (w, it) => !!lately(it.land, 'she where', 40), say: bram.found },
  { found: 'item:lens', say: bram.lens, once: true },
  { test: said('limp'), say: bram.calm },
  { test: said('twoOrders'), say: bram.twoOrders },
  { test: said('where'), say: bram.where },
  { test: said('impossible'), say: bram.nonsense },
  { test: said('ship come'), say: bram.laughter },
  { test: said('ship not come'), say: bram.laughter },
  { test: said('ship not where'), say: bram.porthole },
  { test: saidAt('ship where', 'dock'), say: bram.quay },
  { test: said('ship up'), when: ['untied', '!ship'], say: bram.untied },
  { test: said('kite hold'), say: bram.kite },
  { test: said('not she up'), say: bram.cargo },
  { test: said('stars come'), hour: [7, 19], say: bram.stars },
  { test: (w, it) => house(it).off > 280, say: bram.house },
  { when: 'sent:bram', say: bram.afterLetter },
  once(bram.whale, { when: 'whale' }),
  once(bram.hats, { test: (w, it) => hats(it.land, w) === 12 }),
  once(bram.ship, { when: 'ship' }),
  once(bram.planks, { when: 'planks' }),
  once(bram.goose, { when: 'goose' }),
  once(bram.hatch, { when: 'hatch' }),
  once(bram.loading, { when: 'loading' }),
  once(bram.crane, { when: 'home:harbour-2' }),
  once(bram.silk, { when: 'home:undercroft-3' }),
  once(bram.forecast, { when: ['weather', 'home:deadair-2'] }),
  once(bram.carrier, { when: 'deadair/carrier' }),
  once(bram.windmill, { when: ['road/home-thumbnail', '!lid'] }),
  { weather: 'storm', first: false, say: bram.storm },
  { weather: 'fog', first: false, say: bram.fog },
  { hour: [12, 13], first: false, say: bram.noon },
  { stop: 'stool', first: false, say: bram.night },
  { stop: 'glasses', first: false, say: bram.tap },
  { stop: 'glasses', again: 2, say: bram.glass },
  { first: false, say: bram.again },
  { when: '!sent:bram', again: 2, say: bram.chart },
  { when: '!planks', again: 2, say: bram.tibb },
  { when: '!road/home-thumbnail', again: 2, say: bram.mill },
  { again: 2, test: tied, say: bram.middle },
  { when: '!zip', again: 3, say: bram.hook },
  ...bram.later.map((say, n) => ({ again: 2 + n, say })),
]

// Squares from where they stand by day. Both tables are inside, on the same floor.
const adasDay = [
  { at: 1, to: [-12, 0], act: 'doze', seat: 13, name: 'table', face: 1 },
  { at: 6, to: [0, 0], act: 'work', name: 'mast', face: 1 },
  { at: 19.5, to: [-12, 0], act: 'sit', seat: 13, name: 'table', face: 1 },
]
const bramsDay = [
  { at: 1.5, to: [9.7, 0], act: 'doze', seat: 13, name: 'stool', face: -1 },
  { at: 6.5, to: [0, 0], act: 'work', name: 'terrace', face: -1 },
  { at: 10, to: [8, 0], act: 'work', name: 'glasses', face: 1 },
  { at: 13, to: [0, 0], act: 'work', name: 'terrace', face: -1 },
  { at: 16, to: [8, 0], act: 'work', name: 'glasses', face: 1 },
  { at: 20, to: [9.7, 0], act: 'sit', seat: 13, name: 'stool', face: -1 },
]
const alone = (w, it) => !teaTime(it.land)

export const keepers = [
  at(
    99,
    17,
    person({
      id: 'ada',
      look: 'ada',
      says: adaSays,
      route: adasDay,
      when: alone,
      mutters: [{ when: '!answered', say: murmurs.sewing }],
    }),
  ),
  at(87, 17, letterFor({ who: 'ada', stays: 'none', says: ada.letter })),
  at(
    162,
    21,
    person({
      id: 'bram',
      look: 'bram',
      says: bramSays,
      route: bramsDay,
      when: alone,
      mutters: [{ stop: 'glasses', say: murmurs.reading }],
    }),
  ),
  at(171, 21, letterFor({ who: 'bram', stays: 'folded', up: 22, says: bram.letter })),
].flat()
