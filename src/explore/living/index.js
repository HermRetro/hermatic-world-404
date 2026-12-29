import * as lake from './lake.js'
import * as wickhouse from './wickhouse.js'
import * as workday from './workday.js'
import * as fishing from './fishing.js'
import * as grove from './grove.js'
import * as gear from './gear.js'
import * as warren from './warren.js'
import * as diving from './diving.js'
import * as paper from './paper.js'
import * as celluloid from './celluloid.js'
import * as migration from './migration.js'

// Build once with the real streets. Only the walker's discoveries are
// persistent. A second walker in this same world can still find the clues.
const stories = [lake, workday, fishing, grove, gear, warren, diving, paper, celluloid, migration]
export const marks = stories.flatMap((s) => s.keys)

const layers = {
  back: [grove.back, gear.back, migration.back],
  draw: [wickhouse.draw, workday.draw, grove.draw, warren.draw, diving.draw, paper.draw, migration.draw],
}
const simulation = [lake, fishing, grove, gear, diving, paper, migration]

export function connectLife(districts) {
  for (const story of [lake, grove, gear, warren, diving, paper, celluloid]) story.build(districts)
}
export function progress(g, dt) {
  for (const story of simulation) story.update(g, dt)
}
export function livingHint(g) {
  return lake.hint(g) ?? diving.hint(g)
}
export function surroundings(layer, ctx, g, ox, oy, W, t) {
  for (const site of g.site.path.sites) {
    if (site.right < ox || site.left > ox + W) continue
    for (const paint of layers[layer]) paint(ctx, g, site, ox, oy, W, t)
  }
}
