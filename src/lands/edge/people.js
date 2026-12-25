import { at } from '../kit/place.js'
import { keepsakeFor, letterFor } from '../kit/parts/folk/person.js'
import { oriOf } from './parts/ori.js'
import { thrown } from './parts/paperplane.js'
import { murmurs, people as words } from './texts.js'

// Who lives here and talks. The stranger and the goat do not, see parts/stranger.js and parts/wednesday.js.
const { ori } = words

// His day, in squares from the middle of the floor of his house: the bench on the firm ground before it, the hut,
// the bench at the outer end, and the wing he sleeps under.
const day = [
  { when: 'ori-away', to: [0, 0], act: 'work', job: 'drinks', name: 'out' },
  { when: 'ori-moving', to: [-4, 0], act: 'work', job: 'drinks', name: 'rides' },
  { hour: [22, 5], to: [6, 0], act: 'lie', name: 'wing', face: 1 },
  { when: ['ori-hour', '!held'], to: [10, 0], act: 'point', up: 1, name: 'outer', face: 1 },
  { when: ['ori-hour', 'held'], to: [9, 0], act: 'point', up: 1, name: 'outer', face: 1 },
  { when: 'ori-tea', to: [-4, 0], act: 'work', job: 'drinks', name: 'hut', face: 1 },
  { when: ['!pin', '!held'], to: [-20, 0], name: 'terrace', face: -1 },
  { to: [3, 0], name: 'wing', face: 1 },
]

const has = (name) => (w) => w.found.has(name)
const since = (name) => (w, it) => w.on(it.land, name)
const both = (a, b) => (w, it) => a(w, it) && b(w, it)
const flies = (w, it) => ['flies', 'lies'].includes(it.host.mode) && !it.host.stays
const stoneFalls = (w, it) =>
  w.awake.some((one) => one.what === 'chalkstone' && one.vy > 60 && one.y > it.y - 200)
const follows = (id) => both(has('square:' + id), (w) => !w.found.has('home:' + id))
const callsHer = (w, it) => it.glider.returning

const later = [
  { again: 1, say: ori.again, when: '!flies' },
  // On the day he goes by the hour, and by night by his feet.
  { stop: 'outer', when: '!flies', say: ori.hour },
  { hour: [22, 5], say: ori.night },
  { weather: 'stars', dark: true, say: ori.stars },
  // What she has just done, where he could see it or hear it.
  { saw: 'bell', when: ['!hay', '!pin'], say: ori.chime },
  { saw: 'bell', test: callsHer, say: ori.called },
  { carrying: 'chalkstone', when: '!bridge', say: ori.stone },
  { hail: true, test: stoneFalls, say: ori.hail },
  { saw: 'square', test: has('home:edge-2'), say: ori.warm },
  { test: follows('edge-2'), say: ori.soot },
  { test: follows('edge-4'), say: ori.copper },
  // What has changed since.
  { test: since('called'), once: true, say: ori.doormat },
  { test: since('hatch'), once: true, say: ori.hatch },
  { test: since('ledge'), once: true, say: ori.slab },
  { when: 'orange', once: true, say: ori.paint },
  { when: 'hay', once: true, say: ori.hay },
  { when: 'chute', once: true, say: ori.chute },
  { when: 'bridge', once: true, say: ori.bridge },
  { test: (w, it) => it.land.kept.guests >= 5, once: true, say: ori.visitors },
  { test: has('edge/hat'), once: true, say: ori.hat },
  { test: has('home:edge-2'), once: true, say: ori.warm },
  { test: has('home:edge-1'), once: true, say: ori.lamp },
  { when: 'road/home-unfinished', once: true, say: ori.dome },
  { when: 'sleeper/stops', once: true, say: ori.train },
  { test: (w) => w.visits('unfinished') > 0, once: true, say: ori.plane },
  // The house.
  { when: ['pin', '!held'], once: true, say: ori.pin },
  { hail: true, test: flies, say: ori.moving },
  { test: (w, it) => it.rounds > 0, when: '!held', once: true, say: ori.missed },
  { when: 'held', once: true, say: ori.held },
  { when: 'free', test: (w, it) => it.land.state.caught, once: true, say: ori.free },
  // The letter, and the coat.
  { found: ['sent:ori', '!edge/paper'], once: true, say: ori.afterLetter },
  { found: 'edge/paper', once: true, say: ori.paper },
  { when: 'flies', once: true, say: ori.goggles },
  { when: ['flies', 'strip'], found: '!edge/glider', once: true, say: ori.strip },
  { found: 'edge/glider', once: true, say: ori.flown },
  // What is as it always was comes after everything that is new.
  { again: 2, when: '!hay', say: ori.wednesday },
  { again: 1, when: '!bridge', say: ori.building },
  { again: 2, test: (w) => !w.found.has('home:edge-2'), say: ori.pipe },
  { again: 3, when: '!pin', say: ori.house },
  ...ori.later.map((say, n) => ({ again: 5 + n, say })),
]
// Whatever has happened before they met can wait until he has said what he says to everybody.
const says = [{ first: true, say: ori.first }, ...later.map((beat) => ({ first: false, ...beat }))]

const mutters = [
  ...murmurs.ori.map((say) => ({ say, stop: ['terrace', 'wing'], hour: [5, 22] })),
  { say: ori.hour, stop: 'outer', when: '!flies' },
]

/** One fold on each side, and away with it. */
function throws(w, him) {
  const paper = him.land.things.find((one) => one.name === 'paper')
  // Only when it stops does he say anything about it.
  paper.lands = () => {
    w.glance(paper.x, paper.y, 1.6)
    w.say(ori.letter[1], him)
  }
  thrown(w, him.land, him.x + 10 * him.dir, him.y - 34)
}

export const people = [
  at(111, 49, oriOf({ id: 'ori', look: 'ori', when: '!aloft', at: day, says, mutters })),
  // He never opens it.
  at(
    87,
    49,
    letterFor({ who: 'ori', stays: 'none', paper: false, says: { say: ori.letter[0], then: throws } }),
  ),
  // His flight coat from Cloudreach has something in its pocket.
  at(89, 49, keepsakeFor({ who: 'ori', item: 'coat', sets: 'flies', says: ori.coat, when: '!aloft' })),
]
