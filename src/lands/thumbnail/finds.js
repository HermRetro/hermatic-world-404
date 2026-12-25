import { at } from '../kit/place.js'
import { girlThen } from '../kit/parts/finds/girl.js'
import { odd } from '../kit/parts/finds/odd.js'
import { note } from '../kit/parts/notes/note.js'
import { hole } from '../kit/parts/squares/hole.js'
import { square } from '../kit/parts/squares/square.js'
import { odds } from '../odds.js'
import { oldBench } from './parts/secrets/bench-of-old.js'
import { atBoard, doormat, mending, pageStone } from './parts/secrets/mended.js'
import { behindTheWall } from './parts/secrets/racks.js'
import { beak, weathercock } from './parts/secrets/weathercock.js'

// Everything there is to find and to keep. The second square lies in its nook, with the puzzle that leads there;
// the fourth crayon page is behind the third rack, see `secrets.js`.
export const finds = [
  // The only sharp thing on a lawn of blocks, and it comes to whoever sits down by it.
  at(48, 53, square({ art: 'thumbnail-1' })),
  // In the face of the great pier, where the bridge ends.
  at(111, 57, hole({ art: 'thumbnail-1' })),
  // In the cliff, where the board has its root.
  at(189, 33, hole({ art: 'marsh-3', view: 'dusk' })),
  at(120, 55, mending),
  at(156, 69, behindTheWall({ until: 'square:thumbnail-2' })),

  // Eight squares of plank, and at the end of them a page under a stone.
  at(189, 31, doormat),
  at(197, 31, note({ id: 'page:visitors-9', lies: 'leaning', when: atBoard, dx: -4 }), pageStone),
  at(137, 73, note({ id: 'page:crayon-4', lies: 'leaning', when: 'rack', dx: -4 })),
  at(163, 51, note({ id: 'page:crayon-5', lies: 'pinned' })),

  at(186, 31, weathercock),
  at(186, 31, { ...odd(odds.thumbnail), free: true, dx: beak[0], dy: beak[1] }),

  // On the old page there is a bench with a view of all this, and somebody on it.
  at(176, 31, oldBench),
  at(
    176,
    31,
    girlThen({ id: 'girl:thumbnail', sits: true, face: 1, dy: -16, free: true, says: undefined }),
  ),
]
