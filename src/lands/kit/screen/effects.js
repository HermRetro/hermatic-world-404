// What can be wrong with the finished picture. A land lists what lies over all
// of it, a zone lists what lies over a part:
//
//   look.screen = (scene) => [tear(), fourTones()]
//   things: { z: zone({ w: 160, h: 96, effects: [ripple()] }) }
//   screen: (it, w) => [late({ area: { x, y, radius: 60 } })]   on any kind of thing
//
// Every maker takes three more things:
//   area      `{ left, top, right, bottom }` or `{ x, y, radius }` in the world. Left out, it
//             is the whole land, or the size of the thing it belongs to.
//   strength  0 to 1. Every change of it eases over half a second, and so do coming and going.
//   id        needed only when one owner lists the same kind twice and drops one of them.
//
// They are laid on in a fixed order, whatever the order of the list: what moves
// parts of the picture, then the mosaic, then snow, then colours. She is drawn on
// a sheet of her own and is never touched.
const kind =
  (name, usual) =>
  (own = {}) => ({ kind: name, ...usual, ...own })

/** Rows slide sideways in slow bands. `share` of the bands move, up to `reach` pixels. */
export const tear = kind('tear', { band: 16, reach: 12, share: 0.4, crawl: 5 })

/** The picture sways like something seen through water. `wave` is its length in pixels. */
export const ripple = kind('ripple', { reach: 3, wave: 46, speed: 1.1 })

/** Columns are pulled down like wet paint, up to `reach` pixels. */
export const smear = kind('smear', { reach: 44, share: 0.5 })

/** Everything below `at` (a height in the world; left out, the middle) shows what is above it. */
export const mirror = kind('mirror', { at: null, dim: 0.22 })

/** Rows of `band` pixels run in the wrong order. Every `every` seconds two of them change places. */
export const shuffled = kind('shuffled', { band: 16, every: 1.6 })

/** Whatever moves leaves `count` earlier pictures behind, `every` seconds apart. */
export const trails = kind('trails', { count: 3, every: 0.13 })

/** What is seen here happened `by` seconds ago. She is in it too, a little behind herself. */
export const late = kind('late', { by: 0.5 })

/**
 * The area shows another part of the picture: the one whose middle foot is at `from: { x, y }`.
 * When that is out of sight it goes on showing how it looked last.
 */
export const elsewhere = kind('elsewhere', { from: { x: 0, y: 0 } })

/**
 * Coarse blocks that only lamps make sharp: `coarsest` pixels wide in the dark, one beside a
 * lamp. `her` is how far she sees by herself. Rules ask `grain(w, x, y)` for the same answer.
 */
export const mosaic = kind('mosaic', { coarsest: 16, her: 36 })

/**
 * A dead channel. Whatever was painted brighter than `cut` turns into noise that stays where it
 * is in the world; the rest is noise that drifts. Nothing else tells them apart, so paint such a
 * land in black and white. With reduced motion bright things are coarser and lighter instead.
 */
export const snow = kind('snow', {
  cut: 0.3,
  drift: 11,
  air: ['#151d38', '#2b3657'],
  ground: ['#151d38', '#2b3657'],
})

/** The whole picture in a few inks, darkest first (up to eight), with ordered dots between them. */
export const tones = kind('tones', {
  inks: ['#11172f', '#3a3656', '#bf7161', '#ffcc87'],
  dots: 1,
  lift: 0.62,
})

/** The four grey-greens of the old handheld. */
export const fourTones = (own) =>
  tones({ inks: ['#132a22', '#33604a', '#7ba56c', '#c9dc9a'], dots: 0.55, ...own })

/** White lines on blue paper. */
export const blueprint = (own) =>
  tones({ inks: ['#163a78', '#1d4b92', '#3f78bd', '#dcefff'], dots: 0.5, ...own })

/** Black and white and nothing between them but dots. */
export const paper = (own) => tones({ inks: ['#11131c', '#f3f0e4'], ...own })

/** One family of colours has left: `warm`, `green`, `blue` or `violet`. Only its greys remain. */
export const missing = kind('missing', { hue: 'warm' })

/** Red, green and blue in another order: `bgr`, `grb`, `gbr`, `brg` or `rbg`. */
export const swapped = kind('swapped', { order: 'bgr' })
