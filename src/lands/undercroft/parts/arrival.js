import { done } from '../../kit/parts/finds/done.js'

const kind = {
  touch(it, w, h) {
    if (h.ground && !h.old) done(w, it)
  },
}

/** A place that is an answer in itself: whoever stands in it for the first time has found it. `sets`, kept. */
export const arrival = (options) => ({ kind, w: 40, h: 40, free: true, ...options })
