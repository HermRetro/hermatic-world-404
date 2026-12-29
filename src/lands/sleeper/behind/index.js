import { backdrop } from '../../kit/behind/index.js'
import { cursor } from '../../kit/behind/actors/cursor.js'
import { passing } from '../../kit/behind/actors/passing.js'
import { stepFolk } from './folk.js'
import { loft } from './loft.js'
import { longtrain, waitForTrain } from './longtrain.js'
import { moons } from './moons.js'
import { pole } from './pole.js'
import { porter } from './porter.js'
import { pull, pullOf } from './pull.js'
import { town } from './town.js'

// Two depths. What belongs to the country goes by with it (`folk.js`). What stands behind it has never moved: the
// far town, what is kept over the Works, and another train.
const [left, top] = [6960, -2236]
const x = (col) => left + col * 16
const y = (row) => top + row * 16
const roofs = Array.from({ length: 10 }, (_, n) => [n, 0])
// Where she has one of the red cords in sight, indoors.
const beside = [30, 77, 86, 151, 181, 205, 263, 303, 354].map((col) => ({
  left: x(col - 9),
  right: x(col + 9),
  top: y(20),
  bottom: y(36),
}))
const inside = Array.from({ length: 9 }, (_, n) => [n, 1])

const arrow = cursor({ way: -1, size: 2.6 })

const kit = backdrop({
  layers: [
    { name: 'sky', depth: 0.92, y: y(20) },
    { name: 'town', depth: 0.55, y: y(20) },
    { name: 'store', depth: 0.42, y: y(20) },
  ],
  actors: [
    {
      act: longtrain,
      on: 'sky',
      y: y(2),
      comes: { rooms: roofs, when: 'long-halt', after: 0.5, rest: 240 },
    },
    { act: town, on: 'town', x: x(200), y: y(11.5) },
    { act: moons, on: 'store', x: x(344), y: y(4) },
    { act: loft, on: 'store', x: x(374), y: y(8) },
  ],
  front: [
    {
      ...passing({ paint: porter, calls: 'whoosh', calling: 630, wide: 420, pace: 250, y: y(41) }),
      depth: -0.3,
      comes: { rooms: inside, after: 8, chance: 0.35, rest: 200 },
    },
    {
      act: pole,
      depth: -0.5,
      comes: { rooms: roofs, after: 3, chance: 0.5, rest: 38 },
    },
    {
      ...arrow,
      act: {
        ...arrow.act,
        begin(it, w) {
          it.hint = pullOf(it.land, w)
          arrow.act.begin(it, w)
        },
      },
      depth: -0.02,
      sets: 'cursor',
      comes: { ...arrow.comes, rooms: beside },
    },
  ],
})

export const behind = {
  start(land, w) {
    kit.start(land, w)
    stepFolk(land, w, 0)
  },
  step(land, w, dt) {
    kit.step(land, w, dt)
    waitForTrain(land, w, dt)
    stepFolk(land, w, dt)
    pull(land, w)
  },
  far: kit.paint,
  front: kit.front,
}
