import { hinterland } from '../../journeys/distance.js'
import { skyline } from '../../towns/distance.js'
import { pinewood } from '../pinewood.js'
import { speed, strip } from './strip.js'
import { woodland } from './woodland.js'
import { coastland } from './coast.js'
import { highlands } from './highlands.js'
import { skyways } from './skyways.js'
import { hollows } from './hollows.js'
import { workings } from './workings.js'
import { paper } from './paper.js'
import { tides } from './tides.js'
export { speed }
const scenes = {
  ...woodland,
  ...coastland,
  ...tides,
  ...paper,
  ...workings,
  ...hollows,
  ...skyways,
  ...highlands,
}

export function nearbyLandscape(p, site) {
  const forest = site.id === 'whispering-pines'
  const paint = strip(site, p, (add, tone) => {
    if (!forest) scenes[site.id](add, tone)
    if (site.town) skyline(add, tone, site)
    hinterland(add, tone, site)
    const r = site.reach
    if (r?.paint) r.paint((x, ...args) => add(r.left + x, ...args), tone)
  })
  if (!forest) return paint
  const trees = pinewood(p, site, speed)
  function forestPath(ctx, left, ground, t, found, age, repair) {
    trees(ctx, left, ground, t)
    paint(ctx, left, ground, t, found, age, repair)
  }
  forestPath.prepare = function* (left, right) {
    yield* trees.prepare(left, right)
    yield* paint.prepare(left, right)
  }
  return forestPath
}
