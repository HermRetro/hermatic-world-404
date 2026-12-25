import { letterFor, person } from '../kit/parts/folk/person.js'
import { murmurs, people } from './texts.js'

// Ren is on his shelf looking for a door until somebody rings it. Then he stands in the middle of the Swing for a
// while, which suits him, and lives by the fire of the isle from then on.
const lines = people.ren
const gone = (w, it) => it.land.state.ren
const round = 52
/** Whether it is this part of his round, in seconds. */
const from = (start, end) => (w) => w.time % round >= start && w.time % round < end
const waiting = (w, it) => it.land.state.rings > 0

// Home is the middle of his shelf, column 28. `isle` is what he does once the door has been found.
const isle = [-1, 29]
const stops = [
  { when: 'door', to: isle, face: 1, act: 'sit', seat: 12, name: 'isle' },
  { when: waiting, to: [-1.5, 0], face: 1, act: 'idle', name: 'rug' },
  { when: from(0, 9), to: [-5, 0], face: -1, act: 'wave', name: 'edge' },
  { when: from(9, 20), to: [1, 0], face: 1, job: 'stirs', act: 'work', name: 'kettle' },
  { when: from(20, 30), to: [4, 0], face: -1, job: 'writes', act: 'work', name: 'slate' },
  { when: from(30, 42), to: [6.6, 0], face: 1, act: 'point', up: 0.4, name: 'pillar' },
  { when: from(42, round), to: [2.4, 0], face: 1, job: 'waters', act: 'work', name: 'plant' },
]

const before = '!door'
const says = [
  { line: 'first', first: true, when: before },
  { line: 'upright', test: (w) => !w.hero.turned, when: before },
  { line: 'door', when: before },
  { line: 'arch', found: 'home:underside-1', when: before },
  { line: 'iron', carrying: 'iron' },
  { line: 'mug', carrying: 'mug' },
  { line: 'water', carrying: 'underside-2' },
  { line: 'moon', test: (w, it) => it.land.state.hoist > 0 && !w.on(it.land, 'moon') },
  { line: 'moonDown', when: 'moon' },
  { line: 'wall', found: 'road/home-underside' },
  { line: 'afterLetter', found: 'sent:ren', when: before },
  { line: 'afterLetterIsle', found: 'sent:ren', when: 'door' },
  { line: 'rain', weather: 'rain' },
  { line: 'morning', hour: [6, 11] },
  { line: 'night', hour: [21, 5] },
  { line: 'isle', when: 'door' },
  { line: 'isleAgain', when: 'door' },
  { line: 'bucket', when: 'door' },
  { line: 'swimmer', when: 'swimmer' },
  { line: 'ducks', when: [before, '!swimmer'] },
  { line: 'again', when: before, again: 1 },
  { line: 'shelf', when: before },
  ...lines.later.map((text) => ({ say: text, again: 2 })),
]

export const ren = person({
  id: 'ren',
  look: 'ren',
  lines,
  says,
  mutters: [
    { say: murmurs.measuring, stop: 'pillar' },
    { say: murmurs.watering, stop: 'plant' },
  ],
  at: stops,
  act: 'idle',
  // Not while he is on his way from the one place to the other.
  when: (w, it) => !gone(w, it),
})

/** The same man, content, with the water at his belt from both sides. */
export const between = person({
  id: 'ren-between',
  look: 'ren',
  lines,
  says: [{ line: 'swing' }],
  act: 'idle',
  free: true,
  when: (w, it) => gone(w, it) === 'swing',
})

/** Where his letter stays once he has read it: on the shelf, or beside the fire. */
export const letters = {
  shelf: letterFor({ who: 'ren', when: before, stays: 'folded', says: { line: 'letter' } }),
  isle: letterFor({
    id: 'letter-ren-isle',
    who: 'ren',
    when: 'door',
    stays: 'folded',
    says: { line: 'letterAfterDoor' },
  }),
}
