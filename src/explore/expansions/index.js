import { defaultMovement } from '@hermretro/hermatic-engine/physics/collision'
import { land } from './land.js'
import { sky } from './sky.js'
import { earth } from './earth.js'

export const extensions = { ...land, ...sky, ...earth }

// Local indices are resolved once, so residents, saves and collision all use
// the exact same contours. Only the final walk is missing at first.
export function buildTrail(town, { span, worker, pet, house, hoist }, left, gate) {
  const { walks, signal, winch, house: home, worker: resident, animal } = town.extension
  const lane = (i) => (i == null ? null : walks[i][0])
  const streets = walks.map(([name, skin, ...edge], i) => {
    const points = []
    for (let j = 0; j < edge.length; j += 2) points.push([edge[j], edge[j + 1]])
    return span(name, skin, points, i === walks.length - 1 ? gate : null)
  })
  // A jump over the vent should clear the whole target, including the
  // uphill lip. Use the actual road so a change of grade keeps the launch.
  if (town.extension.draft) {
    const [at, index, kind] = town.extension.draft
    const landing = streets[index]
    const site = landing.site
    const ground = site.floor
    const radius = 26
    const x = left + at
    let rise = 0
    for (let u = x - radius; u <= x + radius; u++)
      rise = Math.max(rise, ground.surface(u) - landing.surface(u))
    const jumpSpeed = Math.sqrt(2 * defaultMovement.gravity * (rise + 26))
    site.spring = { x, kind, ground, landing, radius, jumpSpeed }
  }
  if (home) {
    const [key, name, x, level, ...plan] = home
    house(key, name, x, lane(level), ...plan)
  }
  if (winch) hoist(winch[0], lane(winch[1]), lane(winch[2]))
  if (resident) worker(lane(resident[0]), ...resident.slice(1))
  if (animal) pet(lane(animal[0]), ...animal.slice(1))
  const [level, x, kind, name, text] = signal
  town.device = { ground: streets[level], x: left + x, kind, name, text, gate, bridge: streets.at(-1) }
}
