// What her journal shows of the lands. It arrives when the journal is opened for the first time.
import { visited } from './charted.js'
import { reads } from './shelf.js'

export { worldMap, placeAt, herPlace } from './map.js'
export { pins, closestPin } from './pins.js'
export { afresh } from './charted.js'
export { shelved, pictureOf, take } from './shelf.js'
export { reading, told } from './kit/text/paper.js'
export { brush } from '../art/brush.js'

/** The packs without which something would be missing in it: the lands she has been in, and what she reads. */
export const packsFor = (w) => [...visited(w.seen), ...reads(w)]
