// What stands at the top of the picture. The name of a place comes with her and leaves again, so that nothing
// lies over the world for long; what she waits for, or what is said for a moment, stays as long as it is so.
const shown = 4200
const leaving = 900

/** @param {HTMLElement} node */
export function plate(node) {
  let last = ''
  return {
    /** @param {string} place @param {string} notice what has to be said instead of it */
    show(place, notice = '') {
      const words = notice || place
      if (node.textContent === words) return
      node.textContent = words
      for (const one of node.getAnimations()) one.cancel()
      if (notice || !place) return
      const fading = node.animate(
        [{ opacity: 1 }, { opacity: 1, offset: shown / (shown + leaving) }, { opacity: 0 }],
        { duration: shown + leaving, fill: 'forwards' },
      )
      // She has read it already: a notice came between, or her journal.
      if (place === last) fading.finish()
      last = place
    },
  }
}
