import { east } from './east.js'
import { lake } from './lake.js'
import { withOldPage } from './then.js'
import { west } from './west.js'

/** All 27 rooms, the sky over the land and the rock below it included. */
export const rooms = withOldPage([...west, ...lake, ...east])
