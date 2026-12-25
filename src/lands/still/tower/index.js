import { trembling } from '../parts/held.js'
import { belfry } from './belfry.js'
import { breaks } from './breaks.js'
import { bridge } from './bridge.js'
import { mountain } from './mountain.js'
import { stones } from './stones.js'
import { supper } from './supper.js'

/** Everything that falls. */
export const tower = trembling([mountain, breaks, supper, stones, bridge, belfry])
