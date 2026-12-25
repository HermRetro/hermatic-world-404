import { size } from '../../kit/tiles.js'

/** Where something is that is everywhere in the land: painted whichever room is looked at. */
export const whole = ({ at: [x, y] }) => ({
  x: x + 80 * size,
  y: y + 60 * size,
  w: 160 * size,
  h: 60 * size,
})
