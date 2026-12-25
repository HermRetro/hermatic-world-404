import { at } from '../../kit/place.js'
import { visitors } from '../parts/visitors.js'
import { caves } from './caves.js'
import { far } from './far.js'
import { horn } from './horn.js'
import { lodger } from './lodger.js'
import { road } from './road.js'
import { shelf } from './shelf.js'
import { terrace } from './terrace.js'
import { then } from './then.js'

// Everybody who lives here without a word, and everything that answers when it is touched.
export const life = [road, lodger, caves, horn, terrace, shelf, far, then, at(95, 33, visitors())]
