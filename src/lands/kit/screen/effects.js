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
// parts of the picture, then the mosaic, then snow and fog, then colours. She is drawn on
// a sheet of her own and is never touched.
//
// Mosaic, snow, smear and tear over more than a quarter of the picture are large. There is one large
// effect at a time: the next one comes in when the one before it has gone.
const kind =
  (name, usual) =>
  (own = {}) => ({ kind: name, ...usual, ...own })

/** Rows slide sideways in slow bands. `share` of the bands move, up to `reach` pixels. */
export const tear = kind('tear', { band: 16, reach: 12, share: 0.4, crawl: 5 })

/** The picture sways like something seen through water. `wave` is its length in pixels. */
export const ripple = kind('ripple', { reach: 3, wave: 46, speed: 1.1 })

/** Columns are pulled down like wet paint, up to `reach` pixels. */
export const smear = kind('smear', { reach: 44, share: 0.5 })

/** All of it runs past sideways like a tape: `by` pixels so far, at `speed` pixels a second, fast ones as streaks. */
export const rush = kind('rush', { by: 0, speed: 0 })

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
 * Coarse blocks that only lamps make sharp: `coarsest` pixels wide in the dark, up to 32, one beside
 * a lamp. Rules ask `grain(w, x, y, options)` for the same answer.
 * - `her` how far she sees by herself; 0 is not at all
 * - `shift: [x, y]` moves the grid, which otherwise begins at the zero of the world
 * - `grain: (x, y, w) => 1 to 32` decides instead of the lamps, for a land whose ground knows it better
 * - `clear: [things]` stay as they are. She does too, and what her tools show round her.
 */
export const mosaic = kind('mosaic', { coarsest: 16, her: 36, shift: [0, 0], clear: [] })

/** The two colours that mark what lives in the snow. See `alive`. */
export const living = ['#46568a', '#b9c6ec']

/**
 * A dead channel. Whatever was painted brighter than `cut` turns into noise that stays where it
 * is in the world; the rest is noise that drifts. Give both the same two colours (`air`, `ground`) and
 * nothing but the movement tells them apart. Paint such a land in black and white, with a bright edge on
 * every open side: where there is no WebGL2 the picture is only tinted. With reduced motion nothing
 * drifts, and ground and living things are flat and lighter.
 * - `drift` pixels a second down, or `[across, down]`
 * - `grain` how large the noise is, a number or `[wide, high]`
 * - `tones` the two colours of what lives. They come out as `life` and take no other noise
 * - `hush` 0 to 1, or yes and no: so much of the ground is gone, a grain at a time. It eases by itself
 * - `clear` places in the world without snow: up to twelve circles `{ x, y, r }` with an edge of squares, and
 *   up to sixteen plots `{ left, top, right, bottom }`, whose edge is frayed by up to `fray` pixels
 * - `shade` 0 to 1: how much of the picture is still to be seen in the snow, as more or fewer light grains.
 *   What was painted lightest, from `bright` on, comes out plain, in the one colour `edge`
 * - `stays` 0 to 1: how much of that light and shade is left in the air while the ground is hushed
 * - `reception` mixes the picture back into the grain. At full strength bright edges survive a hush.
 * - `bond` lays the grains like bricks
 * - `written` 0 to 1: a new picture is written over the old one from top to bottom. Below the line there is
 *   only air
 */
export const snow = kind('snow', {
  cut: 0.3,
  drift: 11,
  grain: 2,
  tones: living,
  hush: 0,
  clear: [],
  fray: 0,
  shade: 0,
  stays: 0,
  bright: 2,
  reception: 0,
  bond: false,
  written: 1,
  edge: '#7f8fbf',
  air: ['#151d38', '#2b3657'],
  ground: ['#222c50', '#4a5a88'],
  life: ['#2b3657', '#a9b8e0'],
})

/**
 * Fog. She sees `sight` squares clearly; from there it thickens in five steps, until at `full` squares
 * there is nothing but fog. Lamps open it, those far off only a little. It has its own colours, so it is
 * the same where there is no WebGL2.
 * - `surface` a height in the world, or `(x) => height`: above it the air is clear, and with her head out
 *   of it she looks down on a sea
 * - `clear: [{ x, y, r }]` places without fog, or `(w) => [...]`
 * - `edge` how many pixels it takes to begin at the sides of its area, 0 for a wall of it
 * - `foot` the same at the lower side, for a bank that hangs in the air
 * - `ground: (x) => height` for fog that lies on the ground: it ends within `foot` pixels below that line and
 *   leaves the rock alone
 * - `thick` 0 to 1, how much it hides where it is full
 * - `drift` pixels a second. With reduced motion it lies still
 */
export const fogfield = kind('fog', {
  sight: 9,
  full: 17,
  surface: null,
  clear: [],
  edge: 0,
  foot: 0,
  ground: null,
  thick: 0.96,
  drift: 5,
  tones: ['#52648f', '#6b7fab', '#465680'],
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
