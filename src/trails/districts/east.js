import { sites } from './east-sites.js'
import { scenes } from './scenes.js'
import { spring, chain, winch, gate } from './east/headworks.js'
import { sluice } from './east/millrace.js'
import { vein } from './prism.js'

export const paint = scenes(sites, {
  'race-spring': { draw: spring, radius: 38 },
  'race-chain': { draw: chain, radius: 22 },
  'race-weight': { draw: winch, radius: 24 },
  'race-gate': { draw: gate, radius: 22 },
  'race-open': { draw: sluice, radius: 144 },
  'prism-vein': { draw: vein, radius: 52 },
})
