import { ink, rose, peach } from '../../../art/brush.js'
import { flicker } from '../../../interiors/rooms/craft.js'
import { speck } from '../../kit/paint/raster.js'
import { cells, paintFrame, paintPicture } from '../picture.js'
import { small } from '../painting-small.js'
import { large } from '../painting.js'
import { share } from './gaze.js'
import { collection, corkboard } from './corkboard.js'
import { keepsakes } from './keepsakes.js'

// The two things on the walls of the cabin that know what she has done: over the door the picture of sixty-four
// squares, and in the cellar a board of cork with whatever has come by post. E looks at either from near by.
const R = Math.round
/** Upper left corner of the picture, in the pixels of the room. */
export const wall = { x: 180, y: -119 }
export const cork = { x: 286, y: 22 }

/** What hangs there, whenever the room is to be seen. */
export function cabinWalls(b, g, t) {
  const w = g.wild
  const lit = paintFrame(b, wall.x, wall.y, w.found, small)
  paintPicture(b, wall.x, wall.y, w.found)
  keepsakes(b, g, wall.x, wall.y, small)
  // Come round the door. The same thread ends at the cat's ball of yarn.
  const edge = wall.x + small + 5
  b.line(ink,edge,-74,252,-57,3)
  b.line(rose,edge+1,-74,253,-57)
  b.d(ink,252,-57,3,53)
  b.d('#f58060',253,-57,1,53)
  b.disk(ink,253,-7,7)
  b.disk(rose,253,-7,5)
  for(const i of [-2,1]) b.line(peach,250,-5+i,256,-9+i)
  if (lit) flicker(b, wall.x + small / 2, wall.y - 6, t, 40)
  if (g.discoveries.has('bookcase')) corkboard(b, cork.x, cork.y, w)
}

/** The picture or the board over the whole view. */
export function nearView(b, g, { W, H }, t) {
  const { scope } = g.room
  const w = g.wild
  boards(b, W, H)
  if (scope.look === 'board') return collection(b, w, W, H)
  const fresh = Object.fromEntries(scope.fresh.map((i, n) => [cells[i], share(scope.t, n)]))
  // On a narrow phone there is only room for the one from the wall, three times as large.
  const narrow = W < large + 26
  const size = narrow ? small * 3 : large
  const [x, y] = [R((W - size) / 2), R(H * 0.47 - size / 2)]
  const { ctx } = b
  ctx.save()
  ctx.translate(x, y)
  if (narrow) ctx.scale(3, 3)
  const own = narrow ? small : large
  const lit = paintFrame(b, 0, 0, w.found, own)
  paintPicture(b, 0, 0, w.found, { size: own, fresh })
  ctx.restore()
  keepsakes(b, g, x, y, size)
  if (lit) flicker(b, R(W / 2), y - 16, t, 110)
}

// The wall it hangs on: the same dark boards as in the room, as they look from an arm's length.
function boards({ d }, W, H) {
  const high = 46
  for (let y = 0, i = 0; y < H; y += high, i++) {
    d(['#3b2338', '#40263b', '#372135'][i % 3], 0, y, W, high)
    d(ink, 0, y, W, 2)
    d('#573247', 0, y + 2, W, 1)
    for (let n = 0; n < W / 34; n++) {
      const x = R(speck(n, i, 61) * W)
      d('#2f1c30', x, y + 8 + R(speck(n, i, 62) * 32), 12 + R(speck(n, i, 63) * 40), 1)
    }
    const nail = R(60 + speck(i, 4, 64) * Math.max(1, W - 120))
    d(ink, nail - 1, y + 6, 4, 4)
    d(rose, nail, y + 7, 2, 2)
    d(peach, nail, y + 7)
  }
}
