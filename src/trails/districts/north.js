import { sites } from './north-sites.js'
import { scenes } from './scenes.js'
import { lens, mirror } from './prism.js'

export const paint = scenes(sites, {
  'prism-lens': { draw: lens, radius: 34 },
  'prism-mirror': { draw: mirror, radius: 110 },
})
