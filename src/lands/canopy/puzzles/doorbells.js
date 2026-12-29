import { at } from '../../kit/place.js'
import { ladders } from '../look/boards.js'
import { houses } from '../look/houses.js'
import { doorbell, doorbells } from '../parts/doorbells.js'
import { lastHouse } from '../parts/lasthouse.js'
import { xOf, yOf } from '../squares.js'

// Seven Doorbells. No door has its ladder any more. They all stand on top of each other at the end of the Street,
// the one that was taken first at the bottom, and each is as long as its door is high: 4, 8, 3, 9, 6, 5, 7.
const taken = ladders.map(([high])=>high)
const street = 36

const doors = houses
  .filter(({ near }) => !near)
  .filter(({ at: [, row] }) => taken.includes(street - row))
  .map(({ at: [col, row], wide }, n) => ({ col, row, wide, letter: 'abcdefgh'[n] }))
const order = taken.map((high) => doors.find(({ row }) => street - row === high).letter).join('')

export const bells = [
  ...doors.map(({ col, row, wide, letter }) =>
    at(col, street - 1, doorbell({ letter, wide, sill: yOf(row), ladder:ladders[taken.indexOf(street-row)] })),
  ),
  at(39, street - 1, doorbells(order)),
  // The door that had to wait for its ladder: it is the one on top.
  at(39, 28, lastHouse({ id: 'bells', sill: yOf(29), view: [xOf(10), yOf(3)] })),
]
