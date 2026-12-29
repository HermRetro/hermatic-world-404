import { at } from '../../kit/place.js'
import { person } from '../../kit/parts/folk/person.js'
import { busyMole } from '../parts/busymole.js'
import { diggers } from '../parts/diggers.js'
import { plank } from '../parts/plank.js'
import { murmurs, people, talks } from '../texts.js'

// Whoever works here: the foreman and his lunch, voices behind the belt, and on every ledge somebody who hammers,
// sweeps or paints and has done so for as long as anybody can remember.
const { foreman } = people
const inside = (w) => w.hero.ground?.name === 'lunch' || w.hero.ride?.ride?.name === 'lunch'
const goes = (w, it) => it.land.things.find((one) => one.name === 'lunch')?.trip != null

const says = [
  { say: foreman.rise, hail: 'now', once: true, when: 'earth', test: goes },
  { say: foreman.bucket, hail: 'now', once: true, when: '!earth', test: inside },
  { say: foreman.first, first: true },
  { say: foreman.stone, carrying: 'stone' },
  { say: foreman.hatch, when: 'hatch', once: true },
  { say: foreman.giant, when: 'giant', once: true },
  { say: foreman.bath, when: 'waterworks/main', once: true },
  { say: foreman.return, first: false },
  { say: foreman.night, hour: [22, 6] },
  ...foreman.later,
]

export const worksPeople = [
  at(135, 35, person({ id: 'foreman', reach: 6, look: 'foreman', dy: -5, dx: -5, free: true, says })),
  at(142, 27, diggers({ says: murmurs.diggers })),
  // In the hall.
  at(90, 55, plank({ id: 'plank', from: -23, to: 6, says: talks.plank })),
  at(91, 43, busyMole({ does: 'hammers', n: 1, dx: 6 })),
  at(47, 43, busyMole({ does: 'sweeps', n: 4, range: 26 })),
  at(98, 49, busyMole({ does: 'paints', n: 2, dx: -4 })),
  at(112, 27, busyMole({ does: 'hammers', n: 6, face: -1 })),
  // At the turning of the works, and on him, where the moss is watered on Thursdays. There it is level for as far as
  // the mole goes, whichever way he lies.
  at(149, 27, busyMole({ does: 'sweeps', n: 7, range: 20 })),
  { ...at(75, 89, busyMole({ does: 'waters', n: 3, range: 30 }))[0], him: true },
]
