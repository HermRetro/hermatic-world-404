import { listener } from '../kit/parts/tapes/listener.js'
import { book } from '../kit/parts/notes/book.js'
import { note } from '../kit/parts/notes/note.js'
import { letterFor, person } from '../kit/parts/folk/person.js'
import { at } from '../kit/place.js'
import { drawn } from '../kit/text/pages.js'
import drawings from './drawings.js'
import { asSpike, bench, bringsLight, minsBench, minsBeat } from './parts/mottsbench.js'
import { murmurs, papers, people } from './texts.js'

// One clockmaker, and half of another. Mott keeps the great clock going and everybody in it posted; Min answers on
// paper. Both of them would say that there is no quarrel.
const says = people.mott
const leaves = drawn(papers, drawings)

const sent = 'sent:mott'
const since = (w, it, name, seconds) => w.time - (it.land.state[name] ?? -99) < seconds
const byHisFire = (w, it) => w.quiet >= 1 && Math.abs(w.hero.x - it.land.left - 72 * 16) < 90

/** Two hours of his: one for the post, and one for the watch. */
const round = {
  every: 2,
  stops: [
    // He counts along on his fingers, and then he writes down what he thinks of it.
    { at: 0, to: [0, 0], act: 'point', up: 1, name: 'strike' },
    { at: 0.16, to: [-2, 0], job: 'writes', name: 'writes' },
    { at: 0.32, to: [17, 0], act: 'point', up: 0.4, name: 'tube' },
    { at: 0.6, to: [18, 0], job: 'reads', holds: 'letter', name: 'answer' },
    { at: 0.72, to: [0, 0], job: 'polishes', name: 'files' },
    { at: 1, to: [0, 0], act: 'point', up: 1, name: 'strike' },
    { at: 1.14, to: [32, 0], name: 'watch' },
    { at: 1.6, to: [0, 0], job: 'polishes', name: 'files' },
  ],
}

const mott = person({
  id: 'mott',
  look: 'mott',
  route: round,
  mutters: [
    { stop: 'files', say: murmurs.filing },
    { stop: 'answer', say: murmurs.listening },
    { found: sent, stop: 'writes', say: murmurs.minutes },
  ],
  says: [
    { test: (w, it) => since(w, it, 'fell', 20), hail: true, say: says.parlour },
    { test: (w, it) => since(w, it, 'fell', 20), say: says.parlour },
    { test: (w, it) => since(w, it, 'jumped', 60), hail: true, say: says.hourJump },
    { test: byHisFire, hail: true, say: says.sharingLight },
    { test: byHisFire, once: true, say: says.sharingLight },
    { first: true, say: says.first },
    { carrying: 'jack', say: says.withJack },
    { carrying: 'cog', test: (w) => w.carried?.tone === 'ice', say: says.withIceCog },
    { carrying: 'cog', say: says.withCog },
    { test: (w) => w.gear.tools.stick.lit, say: says.withStick },
    { found: ['square:still-2', '!home:still-2'], once: true, say: says.withSecondHand },
    { found: 'item:sparrow', once: true, say: says.withSparrow },
    { found: 'home:still-2', once: true, say: says.minute },
    { when: 'thirteen', once: true, say: says.thirteen },
    { when: 'four', once: true, say: says.four },
    { when: 'beat', once: true, say: says.beat },
    { when: 'ballroom', once: true, say: says.ballroom },
    { when: 'blind', once: true, say: says.soldiers },
    { when: 'jack', once: true, say: says.jack },
    { when: 'file', once: true, say: says.file },
    { when: 'hour', once: true, say: says.hour },
    { when: ['heat', '!cold'], once: true, say: says.baths },
    { when: 'heat', once: true, say: says.heat },
    { when: ['cold', '!heat'], once: true, say: says.cold },
    { when: 'drummer', once: true, say: says.drummer },
    { found: sent, once: true, say: says.bench },
    { found: sent, first: false, once: true, say: says.afterLetter },
    { found: '!' + sent, first: false, stop: ['writes', 'tube'], once: true, say: says.stopped },
    { found: '!' + sent, test: (w) => w.found.has('page:motts-spike'), once: true, say: says.counted },
    { stop: 'watch', say: says.watch },
    { stop: 'strike', say: says.onTheHour },
    { weather: 'snow', first: false, once: true, say: says.snow },
    { when: 'wooden-tooth', once: true, say: says.woodenTooth },
    { hour: [22, 4], first: false, say: says.night },
    { hour: [5, 7], first: false, say: says.dawn },
    says.again,
    ...says.later,
  ],
})

/** What hangs on the spike by now: always a question and its answer. */
const onTheSpike = (w) => {
  const on = (name) => w.on(w.lands.get('clockwork'), name)
  const pairs = [
    ['stopped', 'stoppedReply'],
    !on('hour') && ['settingTrain', 'settingReply'],
    ['goodFile', 'fileReply'],
    ['bowlers', 'bowlersReply'],
    !on('four') && ['empty', 'emptyReply'],
    w.found.has(sent) && ['toys', 'toysReply'],
    w.found.has(sent) && ['pencil', 'pencilReply'],
  ]
  return pairs.filter(Boolean).flatMap((pair) => pair.map((name) => leaves[name]))
}

export const mottAndMin = [
  at(48, 71, mott),
  at(49, 71, bench({ id: 'motts-bench' })),
  at(46, 71, asSpike(book({ id: 'motts-spike', title: papers.stopped.title, leaves: onTheSpike, dx: 12, dy: -24 }))), // prettier-ignore
  at(43, 71, minsBench({ id: 'mins-bench' })),
  at(42, 71, note({ id: 'mins-hours', leaves: leaves.sketches, look: 'letter', lies: 'pinned', stays: true, when: (w) => w.found.has(sent), dx: 4 })), // prettier-ignore
  at(47, 71, letterFor({ who: 'mott', stays: 'pinned', up: 34, says: { say: says.letter } })),
  // The flaps of the station: they sniff at whoever goes by, and open for somebody who whistles like the post.
  at(66, 71, listener({ id: 'flaps', tune: 'errand', look: 'horn', sets: 'errand' })),
  at(74, 71, bringsLight({ id: 'motts-lamp' })),
  at(120, 60, minsBeat({ id: 'mins-beat', free: true })),
]
