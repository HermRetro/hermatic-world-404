import { at } from '../../kit/place.js'
import { chairs, waiting } from '../parts/arrival/crowd.js'

// Puzzle 14, the Arrival. Twelve empty chairs look towards the ship.
export const arrival = [
  at(227, 51, chairs({ id: 'chairs' })),
  at(227, 51, waiting({ id: 'waiting', sets: 'arrival' })),
].flat()
