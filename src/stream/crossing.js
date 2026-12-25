import { jetty } from '../frontier/routes.js'
import { floorAt } from '../trails/atlas.js'
import { rules } from '../stream/rules.js'

// A browser can bank mainland progress before the voyage code arrives. Keep
// the original journal intact until its own validators can open it.
export function readJournal(g, data) {
  const voyage = rules()
  if (voyage) g.journey = voyage.journey(data)
  else g.logbook = data
}

export function writeJournal(g) {
  return g.journey ? rules().journal(g.journey) : g.logbook
}

export function sail(g) {
  if (
    g.trail ||
    !g.hero.ground ||
    Math.abs(g.hero.x - jetty) > 25 ||
    Math.abs(g.hero.y - floorAt(g.hero.x)) > 3
  )
    return
  return {
    jetty,
    label: 'Voyage',
    run() {
      const voyage = rules()
      if (!voyage) {
        g.sailing = true
        return 'loading'
      }
      g.sailing = false
      if (g.logbook) {
        readJournal(g, g.logbook)
        g.logbook = undefined
      }
      return voyage.embark(g)
    },
  }
}
