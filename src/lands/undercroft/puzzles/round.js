import { at } from '../../kit/place.js'
import { houseDoor } from '../parts/housedoor.js'
import { four } from '../parts/four.js'
import { numberFour } from '../furniture/four.js'

// 13. Number 4. The postman goes up the odd side and comes back down the even one, with one knock at each house.
// At 4 he knocks twice and waits, though nobody has ever found a door there. The lamps of the houses keep count.

const order = ['3', '5', '7', '9', '11', '12', '10', '8', '6']

// Steps of the scale the lamps are lit on, so that the round is a tune that goes up.
const notes = [0, 1, 2, 3, 4, 5, 6, 7, 8]

const kept = (it) => it.land.kept
const lit = (it) => kept(it).round >= it.stop

function onKnock(it, w) {
  const { round } = kept(it)
  if (lit(it)) return
  if (round === it.stop - 1) {
    kept(it).round = it.stop
    it.lamped = w.time
    w.play(it, notes[it.stop - 1])
    w.save()
    return
  }
  // Out of turn: this lamp only tries, and the last one that burns goes out.
  it.tried = w.time
  w.noise('fizzle', it.x + it.lampAt[0], it.y + it.lampAt[1])
  if (round) kept(it).round = round - 1
  w.save()
}

/** @param {Record<string, any>} options */
const door = (number, col, row, options) =>
  at(col, row, houseDoor({ number, stop: order.indexOf(number) + 1, lit, onKnock, ...options }))

const doors = [
  door('3', 90, 15, { color: 'red', ajar: true }),
  door('5', 86, 21, { color: 'blue', way: 'right', flat: true }),
  door('7', 149, 16, { color: 'green', way: 'left', flat: true }),
  door('9', 95, 55, { color: 'wood' }),
  door('11', 30, 10, { color: 'green', way: 'down', high: 7 }),
  door('12', 124, 75, { color: 'red' }),
  door('10', 121, 55, { color: 'green' }),
  door('8', 111, 55, { color: 'blue', way: 'left' }),
  door('6', 60, 72, { color: 'wood', way: 'left' }),
]

export const round = [doors, at(117, 9, four({ id: 'four', dx: 8, stops: order.length })), numberFour]
