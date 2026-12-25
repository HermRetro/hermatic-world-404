import { clouds } from './look/clouds.js'
import { ridge } from './look/ridge.js'
import { sky } from './look/sky.js'
import { towers } from './look/towers.js'
import { wreck } from './look/wreck.js'

// What lies behind the land. All of it is where T says, like the tower itself. `actors` and `front` are for
// whoever brings life.
const valley = 2340

export const behind = {
  layers: [
    { name: 'sky', depth: 0.93, y: valley, art: sky() },
    { name: 'clouds', depth: 0.86, y: valley, art: clouds() },
    { name: 'towers', depth: 0.8, y: valley - 70, art: towers() },
    { name: 'ridge', depth: 0.62, y: valley - 30, art: ridge() },
    { name: 'wreck', depth: 0, y: valley, art: wreck(7600, 1284) },
  ],
}
