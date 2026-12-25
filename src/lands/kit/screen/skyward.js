import { floorAt } from '../../../trails/atlas.js'
import { air, colOf, rowOf } from '../tiles.js'

/**
 * Whether the real sky shows at a place, so that the old game may draw its stars there: not in front of a
 * land's rock, its walls, its rooms (only a square drawn `:` is open air) or its far places, and not under the
 * ground.
 */
export function skyward(w) {
  w.starry = (x, y) => {
    const land = w.plane.landAt(x, y)
    if (land) return !land.look.backdrop && (w.plane.bitsAt(colOf(x), rowOf(y)) & air) > 0
    return !w.plane.landAt(w.hero?.x, w.hero?.y - 8) || y < floorAt(x)
  }
}
