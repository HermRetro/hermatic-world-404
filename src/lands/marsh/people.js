import { letterFor, person } from '../kit/parts/folk/person.js'
import { at } from '../kit/place.js'
import { candleBoat } from './life/candle.js'
import { choirTalk } from './life/choirtalk.js'
import { fairFolk } from './life/oldfair.js'
import { hullEar } from './life/hullear.js'
import { unmirrored } from './parts/sight.js'
import { murmurs, people as words } from './texts.js'

// Who lives here and talks. Osa builds boats of reeds and measures everybody by them; the three gentlemen talk
// between their songs; and through the handheld there is a whole fair.
const { osa } = words

// A day at the edge of the yard, in squares from the slip: reeds are cut at the water, bound beside the slip, and
// in the afternoon somebody has to sit in the hull to find out how long it is.
const day = [
  { hour: [22, 5], to: [3, 0], act: 'lie', name: 'bed', face: -1 },
  { hour: [5, 8], to: [-4, 2], act: 'work', name: 'reeds', face: -1 },
  { hour: [12, 18], to: [-1, 0], act: 'sit', seat: 5, name: 'hull', face: -1 },
]

const has = (name) => (w) => w.found.has(name)
const rides = (w) => w.hero.ride && w.awake.some((it) => it.name === 'reed-boat' && it.trip)

const says = [
  { first: true, say: osa.first },
  { hour: [22, 5], first: false, test: (w, it) => it.spot?.name === 'bed', say: osa.asleep },
  // What she brings along, or has just done where somebody could see it.
  { carrying: 'stone', say: osa.stone },
  { carrying: 'gnome', say: osa.gnome },
  { carrying: 'clapper', say: osa.clapper },
  { carrying: 'reeds', say: osa.reeds },
  { carrying: 'lantern', say: osa.lantern },
  { saw: 'swim', first: false, say: osa.wet },
  { test: (w) => w.gear.tools.umbrella.open > 0.5, first: false, say: osa.umbrella },
  { test: (w, it) => unmirrored(it.land), first: false, say: osa.alone },
  // What has changed in the marsh since. Each is said once, the newest wonders of the land before the older.
  { when: 'low', say: osa.low, once: true },
  { when: ['fair', '!low'], say: osa.fair, once: true },
  { when: 'boat', test: rides, say: osa.fitted, once: true, hail: 'now' },
  { found: 'sent:osa', say: osa.afterLetter, once: true },
  { when: 'bell', say: osa.bell, once: true },
  { when: '!bell', test: (w, it) => it.land.kept.bell === 2, say: osa.noTongue, once: true },
  { when: 'house', say: osa.house, once: true },
  { when: 'trade', say: osa.trade, once: true },
  { when: 'nest', say: osa.nest, once: true },
  { when: 'train', say: osa.train, once: true },
  { test: (w, it) => w.on(it.land, 'well'), say: osa.well, once: true },
  { when: 'wheel', say: osa.wheel, once: true },
  { when: 'horse', say: osa.horse, once: true },
  { when: 'waterworks/main', say: osa.mill, once: true },
  { when: 'canopy/bees', hour: [7, 18], say: osa.bloom, once: true },
  { when: '!towed', first: false, say: osa.testBoat, once: true },
  // The weather and the hour.
  { weather: 'fog', first: false, say: osa.fog },
  { weather: 'fog', again: 2, say: osa.thickFog },
  { weather: ['rain', 'storm'], first: false, say: osa.rain },
  { weather: 'clear', again: 4, test: has('sky:fog'), say: osa.clear },
  { stop: 'reeds', first: false, say: osa.dawn },
  { stop: 'hull', first: false, say: osa.afternoon },
  { hour: [8, 12], first: false, say: osa.morning },
  { hour: [5, 12], again: 3, say: osa.wreck },
  { hour: [20, 22], first: false, say: osa.candle },
  { again: 1, say: osa.again },
  ...osa.later.map((say, n) => ({ again: 3 + n, say })),
]

const builder = person({
  id: 'osa',
  look: 'osa',
  at: day,
  face: -1,
  act: 'work',
  says,
  mutters: [{ say: osa.asleep, hour: [22, 5] }, ...murmurs.yard.map((say) => ({ say, hour: [5, 22] }))],
})

export const people = [
  at(244, 24, builder),
  // Upside down, all of it, and then along the folds: it lies on the water beside the slip for good.
  at(
    236,
    29,
    letterFor({
      who: 'osa',
      stays: 'boat',
      dx: 2,
      dy: 4,
      says: osa.letter,
      mumbles: osa.asleep,
      then: (w, it) => w.set(it.land, 'boat', true, true),
    }),
  ),
  hullEar({ id: 'hull-ear', who: 'osa', lines: osa.hulls }),
  candleBoat,
  choirTalk,
  fairFolk,
]
