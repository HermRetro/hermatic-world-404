import { at } from '../../kit/place.js'
import { girlThen } from '../../kit/parts/finds/girl.js'
import { keyhole } from '../../kit/parts/instruments/keyhole.js'
import { lamp } from '../../kit/parts/lamps/lamp.js'
import { chair } from '../../kit/parts/loads/chair.js'
import { note } from '../../kit/parts/notes/note.js'
import { thermal } from '../../kit/parts/currents/winds.js'
import { breathOf } from '../parts/breath.js'
import { stillness, tameCap } from '../parts/crackroom.js'
import { tuba } from '../parts/flatpocket.js'
import { footprints } from '../parts/footprints.js'
import { mobile, tissue } from '../parts/mobile.js'
import { rightSocks } from '../parts/rightsocks.js'
import { papers } from '../texts.js'

// What there is to find in the cellars: behind the moths, over the beds, across the shaft, and in the one root that
// has been squashed for as long as anybody can remember.
const x = (col) => -3280 + 16 * col + 8
const y = (floor) => 644 + 16 * floor

const crack = [
  // Secret 8. A room for one, where a cap has been waiting for somebody it need not be afraid of.
  at(118, 48, { ...chair(), id: 'crack-chair', dx: 6 }, stillness({ id: 'crack' })),
  at(117, 48, tameCap({ id: 'shycap', dx: -2 })),
]

const ward = [
  // Secret 19.
  at(87, 67, mobile({ id: 'mobile', when: 'mobile-runs', cord: 34, fall: 50, dx: 8 })),
  at(89, 71, keyhole({ id: 'mobile-key', sets: 'mobile-runs', seconds: 26, dx: -9, up:32, reach:10 })),
  at(83, 70, tissue({ id: 'tissue', of: 'mobile', dx: 4 })),
]

/** Not while he draws, only from then on does it carry anybody. */
const warm = (w) => breathOf(w)?.way !== 1

const bootRoom = [
  // Secret 15, on the stair that is not there any more.
  at(
    139,
    62,
    girlThen({
      id: 'girl:burrows',
      does: 'look',
      sits: true,
      face: -1,
      free: true,
      dy: 8,
      says: undefined,
    }),
  ),
  at(131, 70, footprints({ marks: Array.from({ length: 13 }, (_, n) => [n * 9 + 4, 12 - 9 * n]) })),
  // Secret 22. Whoever sits over there has the whole shaft before her, and sees it breathe.
  // The column reaches under the low rock before the ledge and is as high as the gap there, so she slides through.
  at(142, 78, thermal({ w: 320, h: 170, rise: 96, source: 'none', when: warm, free: true })),
  at(
    155,
    69,
    { ...chair(), id: 'far-chair' },
    stillness({ id: 'chair', view: { x: x(141), y: y(80) } }),
  ),
]

const flat = [
  // Secret 18. Everything that has ever got lost in there.
  at(6, 75, stillness({ id: 'flat', sits: false, w: 90 })),
  at(8, 75, tuba({ dx: -2 })),
  at(5, 75, note({ id: 'birthday', title: papers.birthday.title, leaves: papers.birthday, stays: true })), // prettier-ignore
  at(9, 75, lamp({ look: 'candle', radius: 60, dx: 2 })),
  // The other forty lie in a drawer of the seed store.
  at(30, 74, rightSocks({ count: 36, dx: 8 })),
]

export const low = [crack, ward, bootRoom, flat]
