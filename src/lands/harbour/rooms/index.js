import { ada } from './ada.js'
import { bram } from './bram.js'
import { field } from './field.js'
import { gulf } from './gulf.js'
import { open } from './open.js'
import { ship } from './ship.js'
import { withThen } from './then.js'
import { west } from './west.js'

export const rooms = [west, ada, gulf, bram, field, ship, open].flat().map(withThen)
