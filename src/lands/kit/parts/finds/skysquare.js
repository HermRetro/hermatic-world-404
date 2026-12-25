import { emit } from '../../../../lighting/lights.js'
import { inHerHand, keep } from './moment.js'
import { overHer } from './find.js'
import { known, skyTile } from './weathers.js'
import { prompts } from '../../../words.js'

const patch = {
  layer: 1,
  reach: 13,
  sign: overHer,
  start(it, w) {
    it.taken = w.kept(it) ? -9 : null
  },
  prompt: (it, w) => (it.taken === null && w.meets(it) ? prompts.take : null),
  wants: (it, w) => patch.prompt(it, w),
  use(it, w) {
    keep(it, w, 'sky-wind')
    return 'found'
  },
  paint(it, b, w, t) {
    if (it.taken !== null || !w.meets(it)) return
    skyTile(b, it.sky, it.x, it.y, w.reduced ? 0 : t)
    emit(b.ctx, it.x, it.y - 8, 26, '#a5f3ee', 0.4)
  },
  near(it, b, w, t) {
    if (it.taken !== null)
      inHerHand(it, b, w, (b, x, y) => skyTile(b, it.sky, x, y, w.reduced ? 0 : t), 16)
  },
}

/**
 * A square of weather to take with her. It lies behind a `weatherDoor` and is `sky:<kind>` in the save,
 * whatever land it was in.
 *
 *   s: skySquare({ sky: 'rain' })
 *
 * - `sky` rain, snow, wind, fog, storm or stars
 * - `sets` a signal kept for good, `when` it is only there while that holds
 */
export function skySquare({ sky, ...own }) {
  known(sky, 'A square')
  return { kind: patch, w: 16, h: 16, ...own, sky, id: 'sky:' + sky }
}
