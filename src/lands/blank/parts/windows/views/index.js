// What one sees through each of the eighteen windows, by the name of its land.
//
// - `seat` where she sits, her foot, and `side` where her lantern was held: 1 right, -1 left
// - `sound` what comes in for a moment while it opens
// - `still(b)` is painted once, `live(p, t, w)` every time. Whatever goes on in there stands still when `t` does
import { below } from './below.js'
import { deep } from './deep.js'
import { far } from './far.js'
import { high } from './high.js'

/** @type {Record<string, { seat: number[], side: number, sound: string, still: Function, live: Function }>} */
export const views = { ...below, ...high, ...far, ...deep }
