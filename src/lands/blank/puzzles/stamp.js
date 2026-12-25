// What the Stamp Keeps. Where she walked on the Stamp she did not walk on the sheet, and behind there is a
// hole in her line. From the Chair the line runs a hand's breadth above it.
import { at } from '../../kit/place.js'
import { chair } from '../parts/chair.js'
import { pressedThrough } from '../parts/teeth.js'

export const stampKeeps = [at(147, 36, chair({ id: 'chair' })), pressedThrough]
