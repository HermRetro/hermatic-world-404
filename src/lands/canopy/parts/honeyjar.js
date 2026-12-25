import { emit } from '../../../lighting/lights.js'
import { jar } from '../../kit/parts/loads/jar.js'

/** Honey of the seven households. It has kept some of the afternoon, so it is a small lamp, and jays know that. */
export const honeyJar = (more = {}) =>
  jar(
    /** @type {any} */ ({
      filled: 'honey',
      breaks: false,
      light: (it) => ({ x: it.x, y: it.y - 7, radius: 58 }),
      live: (it, b, w, t, x, y) => emit(b.ctx, x, y - 6, 26, '#ffbe74', 0.5),
      ...more,
    }),
  )
