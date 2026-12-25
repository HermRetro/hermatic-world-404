import { crown } from './crown.js'
import { middle } from './middle.js'
import { needles } from './needles.js'
import { street } from './street.js'
import { withThen } from './then.js'

export const rooms = [...crown, ...street, ...middle, ...needles].map(withThen)
