import { crew } from './crew.js'
import { line } from './line.js'
import { relay } from './relay.js'
import { washing } from './washing.js'

/**
 * Everything at the foot of a mast: the line she takes, the crew, and on the other arm of the yard what the keepers
 * have just said, with the toys below it. `way` is where the wind blows here, 1 or -1, `arm` how long the yard is.
 * `line`, `crew`, `relay` and `wash` take what is different at this mast.
 * @param {string} mast
 * @param {any} [options]
 */
export function station(
  mast,
  { way = 1, arm = 30, top = 140, line: own, crew: people, relay: talk, wash } = {},
) {
  /** @type {any[]} */
  const here = [line({ mast, way, arm: way * arm, top, ...own })]
  const crate = -way * 66
  if (people !== null) {
    const team = /** @type {any} */ (crew({ mast, lineX: way * arm, toyX: crate, ...people }))
    here.push(team)
    if (team.many > 1 && wash !== null)
      here.push(washing({ mast, side: -Math.sign(team.toyX), ...wash }))
  }
  if (talk !== null) here.push(relay({ mast, way: -way, arm: -way * arm, top, crate, ...talk }))
  return here
}
