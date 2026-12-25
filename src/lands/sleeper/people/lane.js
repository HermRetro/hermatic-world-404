import { at } from '../../kit/place.js'
import { person } from '../../kit/parts/people.js'
import { bass } from '../parts/bass.js'
import { plays } from '../parts/duet.js'
import { about } from '../parts/leaves.js'
import { damp } from '../parts/washing.js'
import { people, talks } from '../texts.js'
import { burlSays } from './third.js'

// Upper Lane. Odile has never left her house. Mr. Burl moves into her garden once his tenth letter has come.
const { odile: hers, burl: his } = people
const chat = (talk) => talk.map(([id, text]) => ({ [id]: text }))
const pause = 10

/**
 * A day of leaving home for one reason or another and always coming back. `why(w, land)` is the number of
 * the reason, 0 for none; `stops[n - 1]` where that leads.
 */
const errands = (why, home, stops, pace) => ({
  pace,
  every: 2 * pause * stops.length,
  excuse: null,
  stops: stops.flatMap((stop, n) => [
    { ...stop, at: 2 * n * pause },
    { to: [0, 0], ...home, at: (2 * n + 1) * pause, name: 'home' },
  ]),
  clock(w, land, it) {
    const goes = why(w, land)
    if (goes !== it.goes) {
      it.since = it.goes === undefined ? w.time - pause : w.time
      it.last = it.goes || 1
      it.goes = goes
    }
    const spent = Math.min(pause - 0.1, w.time - it.since)
    return goes ? 2 * (goes - 1) * pause + spent : (2 * it.last - 1) * pause + spent
  },
})

const drying = (w, it) => (damp(it.land) ?? 1) < 1
const water = (w, it) => about(it.land, 'a', 4)

const odile = person({
  id: 'odile',
  look: 'odile',
  face: 1,
  lines: hers,
  // To the harmonium when the Moon comes, but only since there is somebody to play with.
  route: errands(
    (w, land) => Number(plays(land, w)),
    { face: 1 },
    [{ to: [-9, 0], face: 1, name: 'plays' }],
    70,
  ),
  says: [
    { line: 'lane', when: 'lane', once: true },
    { line: 'attic', when: 'lane', once: true },
    { line: 'first', first: true },
    { line: 'pole', when: ['pole', '!lane'] },
    { line: 'dry', when: ['aired', '!pole'] },
    { line: 'drying', when: '!aired', test: drying },
    { line: 'water', when: '!aired', test: water },
    { line: 'washing', when: '!aired' },
    { line: 'post', when: '!lane' },
    { line: 'lamp', when: '!nap', again: 1 },
    { line: 'turnip', carrying: 'turnip' },
    { line: 'cabbages', when: 'lane', test: (w, it) => it.land.kept.dry },
    { line: 'arrival', when: 'arrival' },
    { line: 'four', when: '!four', again: 1 },
    { line: 'night', hour: [22, 5] },
    { line: 'again', first: false },
    ...hers.later,
  ],
  mutters: [{ line: 'chimney', test: (w, it) => it.land.state.cloud > w.time }],
  chats: [chat(talks.tenth)],
})

const burl = person({
  id: 'burl',
  look: 'burl',
  when: 'moved',
  lines: his,
  wears: { bare: (w, it) => !w.on(it.land, 'hat-burl') || it.goes === 1 },
  // In out of the rain; and over to the bass for the Moon.
  route: errands(
    (w, land) => (about(land, 'a', 4) ? 1 : plays(land, w) ? 2 : 0),
    { act: 'sit', seat: 16, face: 1 },
    [
      { to: [7, 0], face: -1, act: 'stand', name: 'out' },
      { to: [2, 0], face: 1, act: 'stand', name: 'plays' },
    ],
    48,
  ),
  says: [
    { line: 'water', stop: 'out' },
    { line: 'garden', when: 'moved', test: (w, it) => about(it.land, 'm', 4, 6, 0) },
    ...burlSays,
    { line: 'garden', when: 'moved' },
  ],
  mutters: [{ line: 'water', stop: 'out' }],
})

export const lane = [
  at(192, 33, odile),
  at(168, 33, burl),
  at(170, 33, bass({ id: 'garden-bass', free: true, when: 'moved', dx: 4 })),
]
