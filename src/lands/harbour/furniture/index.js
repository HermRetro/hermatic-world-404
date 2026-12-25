import { ada } from './ada.js'
import { bram } from './bram.js'
import { loft } from './loft.js'
import { west } from './west.js'
import { below } from './below.js'
import { east } from './east.js'
import { kites } from './kites.js'

/** Everything that somebody has carried in here, room by room. */
export const furniture = [west, loft, ada, bram, below, east, kites].flat(3)
