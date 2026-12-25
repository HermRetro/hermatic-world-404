import { at } from '../kit/place.js'
import { lamp } from '../kit/parts/lamps/lamp.js'

// Only what shows the way at night and under a roof. The paper lanterns, the lamps of the keepers and whatever
// else has a tale to it belong to those who come after.
const storm = (col, row, more) => at(col, row, lamp({ look: 'storm', ...more }))
const hung = (col, row, cord) => at(col, row, lamp({ look: 'lantern', hang: true, cord }))

export const lights = [
  // The Rope Walk: one at each end and one in the middle.
  storm(14, 55),
  hung(27, 48, 26),
  hung(43, 51, 14),
  // The front of the bunks, the gallery, the drawer.
  storm(57, 36),
  hung(91, 24, 34),
  storm(99, 26),
  // The Lee, the Pocket and the room of the bell.
  hung(86, 48, 24),
  hung(96, 65, 20),
  hung(133, 58, 18),
  // The Scales, the Bilge, the pails.
  hung(180, 25, 30),
  hung(193, 28, 24),
  storm(175, 55),
  storm(167, 71),
  // The Quay and the room under the dock.
  hung(206, 47, 40),
  hung(224, 46, 30),
  storm(252, 66),
].flat()
