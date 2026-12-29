import { at } from '../../kit/place.js'
import { person } from '../../kit/parts/folk/person.js'
import { withFog } from '../parts/boots.js'
import { aboard } from '../parts/counting.js'
import { plays } from '../parts/duet.js'
import { errands } from '../parts/errands.js'
import { studying } from '../parts/postcard.js'
import { about } from '../parts/leaves.js'
import { family } from '../parts/family.js'
import { murmurs, people, talks } from '../texts.js'

// Third Class. Whoever sits here has sat here since the beginning and keeps a place free for everybody else.
const { burl: his, pipkin: hers, sheep: its, children } = people
const turns = (talk) => talk.map(([id, text]) => ({ [id]: text }))

/** What Burl says is the same in his seat and in the garden; what is meant for one place only asks for it. */
const burlSays = [
  { line: 'first', first: true },
  { line: 'lane', when: 'lane', once: true },
  { line: 'arrival', when: 'arrival' },
  { line: 'complaint', when: ['!case-burl', '!lane'] },
  { line: 'hands', when: ['!case-burl', '!lane'], again: 1 },
  { line: 'post', when: '!lane' },
  { line: 'leak', when: '!lane' },
  { line: 'hat', carrying: 'bowler' },
  { line: 'four', when: '!four', again: 1 },
  { line: 'night', hour: [22, 5] },
  { line: 'again', first: false, when: '!lane' },
  ...his.later,
]

// Where he sits, and how many squares farther on his place in the garden is.
const farther = 111
const garden = { when: 'moved' }
const carriage = { when: '!moved' }

/** Moves home from one step to the next; `puzzles/lane.js` sees to it that nobody is looking. */
const settles = (kind) => ({
  ...kind,
  step(it, w, dt) {
    if (!it.settled && w.on(it.land, 'moved')) {
      it.settled = true
      it.homeX += farther * 16
      it.x = it.homeX
      it.plans.clear()
    }
    return kind.step(it, w, dt)
  },
})

const burl = person({
  id: 'burl',
  look: 'burl',
  lines: his,
  // The bass has a seat of its own. For the leak he takes his hat off.
  wears: { alone: () => true, bare: (w, it) => !w.on(it.land, 'hat-burl') || !!it.isOut },
  // Here he goes to his leak, there in out of the rain; and over to the bass for the Moon.
  route: errands(
    (w, land) => {
      const picture = studying(w, land, 'burl')
      if (!w.on(land, 'moved')) return Number(picture || about(land, 'a', 1))
      return picture || about(land, 'a', 4) ? 2 : plays(land, w) ? 3 : 0
    },
    { act: 'sit', seat: 17, face: 1 },
    [
      { ...carriage, to: [-3, 0], face: 1, act: 'stand', name: 'out' },
      { ...garden, to: [7, 0], face: -1, act: 'stand', name: 'out' },
      { ...garden, to: [2, 0], face: 1, act: 'stand', name: 'plays' },
    ],
    46,
  ),
  says: [
    { line: 'water', stop: 'out' },
    { line: 'garden', when: 'moved', test: (w, it) => about(it.land, 'm', 4, 6, 0) },
    ...burlSays,
    { line: 'garden', when: 'moved' },
  ],
  mutters: [
    { line: 'water', stop: 'out' },
    // Somebody goes along over his head.
    { line: 'rack', when: '!moved', test: (w, it) => w.hero.y < it.y - 60 },
  ],
  chats: [turns(talks.bass)],
})
burl.kind = settles(burl.kind)

const pipkin = person({
  id: 'pipkin',
  look: 'pipkin',
  act: 'sit',
  seat: 17,
  face: -1,
  lines: hers,
  says: [
    { line: 'first', first: true },
    { line: 'wood', test: (w, it) => about(it.land, 'w', 1) },
    { line: 'case', carrying: 'case' },
    { line: 'heap', when: '!gangway' },
    { line: 'lane', when: 'lane' },
    { line: 'arrival', when: 'arrival' },
    { line: 'four', when: '!four', again: 1 },
    { line: 'night', hour: [22, 5] },
    { line: 'again', first: false },
    ...hers.later,
  ],
  mutters: [{ line: 'wood', test: (w, it) => about(it.land, 'w', 1) }],
})

// After seven she is asleep, and then she is always right.
const many = (w, it) => {
  const here = murmurs[w.on(it.land, 'arrival') ? 'sheepAboard' : 'sheep']
  return aboard(w, it.land) + here[0]
}
const awake = (beat) => {
  const full = typeof beat === 'string' ? { say: beat } : beat
  return { ...full, when: [full.when ?? [], '!counted'].flat() }
}
const count = person({
  id: 'sheep',
  look: 'sheep',
  act: 'sit',
  seat: 17,
  at: [{ when: 'counted', to: [0, 0], act: 'doze', seat: 17 }],
  lines: its,
  mutters: [{ when: 'counted', say: many }],
  says: [
    { say: many, when: 'counted' },
    // Asleep she knows only one thing.
    ...[
      { line: 'first', first: true },
      { line: 'arrival', when: 'arrival' },
      { line: 'spring', found: 'home:sleeper-1' },
      { line: 'fog', test: withFog },
      { line: 'night', hour: [22, 5] },
      { line: 'again', first: false },
      ...its.later,
    ].map((beat) => awake(beat)),
  ],
})

// The five of them live in a hat box, on the rack below the upper window.
const five = family({ id: 'children', says: children })

export const third = [at(47, 33, count), at(57, 33, burl), at(74, 33, pipkin), at(70, 27, five)]
