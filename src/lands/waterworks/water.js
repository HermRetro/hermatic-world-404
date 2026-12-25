import { vessel } from '../kit/parts/water/vessel.js'
import { running } from './parts/house.js'
import { rows, surface } from './waters.js'

// Where the water of the house stands. The marks are in `land.kept`, the rules in waters.js.
// Water that is still in the pipes has not come out yet.
const now = (w, land, vessel) => {
  const { late } = land.state
  return surface(late?.vessel === vessel && w.time < late.until ? late.marks : land.kept, vessel)
}
const level = (vessel) => (w, land) => now(w, land, vessel)
const deeper = (row) => (w, land) => Math.max(row, now(w, land, 'w'))
const period = running

const old = { skin: '#8fd8c0', glint: '#3f8f86', shallow: '#1c5a62', deep: '#0b1f2c' }

// It lets her sink only when something heavier than water helps.
const heavy = (w) => w.hero.wears === 'boots' || (w.carried?.weight ?? 0) > 1
const lift = 130

export const water = [
  vessel({
    id: 'baths',
    parts: [[46, 13, 70, 19]],
    level: level('b'),
    period,
    marks: rows.b.slice(1),
    era: 'now',
  }),
  // Half full since anybody can remember.
  vessel({ id: 'half', parts: [[71, 17, 75, 19]], level: 17, wave: 0.4 }),
  vessel({
    id: 'nave',
    parts: [
      [82, 37, 157, 59],
      [66, 37, 81, 52],
      [71, 56, 81, 59],
      [158, 48, 158, 51],
    ],
    level: level('n'),
    period,
    marks: rows.n.slice(1),
    era: 'now',
  }),
  vessel({
    id: 'tank',
    parts: [
      [8, 37, 59, 59],
      [60, 56, 70, 59],
    ],
    level: level('t'),
    period,
    tone: old,
  }),
  // Ren's room is as wet as the Well, but not the inside of his bell.
  vessel({
    id: 'well',
    parts: [
      [155, 60, 197, 73],
      [122, 60, 145, 73],
      [124, 74, 130, 74],
      [146, 60, 154, 63],
      [146, 64, 146, 67],
      [154, 64, 154, 67],
      [146, 68, 154, 73],
    ],
    level: level('w'),
    period,
    marks: rows.w.slice(1),
  }),
  vessel({ id: 'bell', parts: [[149, 67, 151, 67]], level: deeper(67), period, wave: 0.4 }),
  // Never empty, and it pushes. With water in Ren's room the two are one, with no surface in between.
  vessel({
    id: 'eye',
    parts: [[136, 74, 141, 79]],
    level: level('w'),
    period,
    flow: (w) => [0, heavy(w) ? 0 : -lift],
  }),
]
