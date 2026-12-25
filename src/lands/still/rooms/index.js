import { east } from './east.js'
import { needle } from './needle.js'
import { tower } from './tower.js'
import { west } from './west.js'

export const rooms = [west, tower, needle, east].flat()
