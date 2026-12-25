import { cartridges, totalCoins, camps } from '../trails/atlas.js'
import { hollowKeys } from '../trails/regions/lantern-hollow.js'
import { discoveryKeys } from '../interiors/places.js'
import { sites } from '../trails/districts/play.js'
import { routes } from '../frontier/routes.js'
import { rules } from '../stream/rules.js'

// Never infer completion from a saved ending flag. A prior release counted
// coins and cartridges alone, even before the expedition had been visited.
const discoveries = new Set([...discoveryKeys, ...hollowKeys])
const total =
  totalCoins +
  cartridges.length +
  camps.length +
  1 +
  2 +
  discoveries.size +
  sites.length +
  2 * routes.length

export function network(g) {
  return rules()?.journeyCounts(g.journey ?? g.logbook) ?? { stars: 0, signals: 0 }
}
export function trueEnding(g) {
  return g.restored && !!rules()?.journeyComplete(g.journey ?? g.logbook)
}
export function percent(g) {
  const { stars, signals } = network(g)
  let score = g.coins.size + g.carts.size + g.fires.size + Number(g.restored) + stars + signals
  for (const id of discoveries) if (g.discoveries.has(id)) score++
  for (const site of sites) if (g.errands.has(site.id)) score++
  score += (g.bells & 1) + ((g.bells >> 1) & 1)
  return Math.floor((score * 100) / total)
}
export const complete = (g) => percent(g) === 100
