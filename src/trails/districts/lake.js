import { sites } from './lake-sites.js'
import { reeds, cradle, pier } from './lake/boatyard.js'
import { scenes } from './scenes.js'

export const paint = scenes(sites, {
  'lake-reeds': { draw: reeds, radius: 52 },
  'lake-skiff': { draw: cradle, radius: 25 },
  'lake-launch': { draw: pier, radius: 136 },
})
