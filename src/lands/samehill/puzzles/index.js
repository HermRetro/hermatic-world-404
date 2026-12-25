import * as hills from './hills.js'
import * as round from './round.js'
import * as smoke from './smoke.js'
import * as snail from './snail.js'

// What there is to find out, one file for each hill or riddle: its things, what it keeps in a save, and what
// has to be asked in every step.
/** @type {{ things: object, fresh?: object, step?: (land, w, dt: number) => void }[]} */
const all = [hills, snail, smoke, round]

export const puzzles = all.map((one) => one.things)
export const fresh = Object.assign({ right: 0 }, ...all.map((one) => one.fresh))
export const step = (land, w, dt) => all.forEach((one) => one.step?.(land, w, dt))
