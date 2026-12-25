import { rows, surface } from './waters.js'

// Between which waters each eye door stands. A side is a vessel, a row where water always stands, or null
// for a room that never has any. Water below the sill does not count.
export const doors = {
  grate: { sides: ['b', null], sill: 20 },
  'half-room': { sides: ['b', 17], sill: 20 },
  throat: { sides: ['t', 'n'], sill: 60 },
  'nave-hatch': { sides: ['n', null], sill: 60 },
  'lift-flaps': { sides: ['n', null], sill: 60 },
  'east-step': { sides: ['n', null], sill: 52 },
  'back-door': { sides: [null, 'w'], sill: 74 },
  'tank-hatch': { sides: ['t', null], sill: 60 },
}

/** The row of the water on both sides, null where it is dry. */
export const linesOf = (name, state) =>
  doors[name].sides.map((side) => {
    const row = side in rows ? surface(state, side) : side
    return row === null || row >= doors[name].sill ? null : row
  })

/** An eye door gives if both lines meet: both sides dry, or both equally wet. */
export const gives = (name, state) => {
  const [left, right] = linesOf(name, state)
  return left === right
}
