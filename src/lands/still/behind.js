import { lanternFar } from '../kit/behind/index.js'
import { clouds } from './look/clouds.js'
import { close } from './look/far/close.js'
import { coats } from './look/far/coats.js'
import { pendulum } from './look/far/pendulum.js'
import { swimmer } from './look/far/swimmer.js'
import { topHat } from './look/far/tophat.js'
import { ridge } from './look/ridge.js'
import { sky } from './look/sky.js'
import { towers } from './look/towers.js'
import { wreck } from './look/wreck.js'

// What lies behind the land. All of it is where T says, like the tower itself, but for two who go by her: the swimmer,
// who lives in the other direction, and the man on the ridge, who goes on while she rests.
const valley = 2340
const x = (col) => 7600 + 16 * col
const y = (row) => 1284 + 16 * row

export const behind = {
  layers: [
    { name: 'sky', depth: 0.93, y: valley, art: sky() },
    { name: 'clouds', depth: 0.86, y: valley, art: clouds() },
    { name: 'water', depth: 0.83, y: valley },
    { name: 'towers', depth: 0.8, y: valley - 70, art: towers() },
    { name: 'ridge', depth: 0.62, y: valley - 30, art: ridge() },
    { name: 'works', depth: 0.45, y: valley },
    { name: 'wreck', depth: 0, y: valley, art: wreck(7600, 1284) },
  ],
  actors: [
    { act: coats, on: 'clouds', x: x(60), y: valley },
    { act: swimmer, on: 'water', x: x(66), y: y(20) },
    { act: topHat, on: 'ridge', id: 'top-hat', x: x(56), goal: x(88.5) },
    { act: pendulum, on: 'works', x: x(64), y: y(50) },
    // Seen from the deck chair, it points at the seventh of the nine dents.
    lanternFar({
      on: 'ridge',
      id: 'lantern:still',
      from: { x: x(90), y: y(53) },
      hint: { x: x(79.5), y: y(66) },
    }),
  ],
  front: [{ act: close, depth: -0.35 }],
}
