import { sizeOf, wrap } from './write.js'

// Where a text is too long for one leaf it goes on over the page. How much a leaf holds depends on the view it
// lies open in, so a paper is cut again when that becomes another one, and what she was reading stays open.

export const margin = 13
// Above and below a leaf there is room for the dots that count them, and for her thumbs on a phone.
const highest = 232
// A leaf rather grows by two lines than carries them over the page.
const grown = 24

/** How wide a sheet lies in a view `W` wide. */
export const wideIn = (look, W) => Math.min(W - 8, look.wide ?? 172)

/** Where the words begin on a leaf, below what is printed at its top. */
export const topOf = (leaf, look) =>
  margin + (leaf.card || (stamped(leaf, look) && !leaf.title) ? 15 : (look.top ?? 0))

/** Whether a stamp is on it: on the first side of what goes by post, if it does not say `stamp: false`. */
export const stamped = (leaf, look) => !!look.post && leaf.stamp !== false && !leaf.from

/** The width of a title, which leaves room for the stamp beside it. */
export const besides = (leaf, look, width) => width - (stamped(leaf, look) ? 22 : 0)

export function heightOf(leaf, look, width) {
  const { font = 'plain' } = look
  const { leading, height } = sizeOf(font)
  const rows = (text) => wrap(text, width, font).length
  let tall = topOf(leaf, look) + margin
  if (leaf.title) tall += wrap(leaf.title, besides(leaf, look, width), 'plain').length * 11 + 8
  if (leaf.art) tall += (leaf.tall ?? 60) + 8
  if (leaf.text) tall += (rows(leaf.text) - 1) * leading + height
  if (leaf.by) tall += rows(leaf.by) * leading + 5
  return tall
}

// `from` is how many letters of the text stand on the leaves before this one.
function parted(leaf, look, width, from = 0) {
  const { text = '', by } = leaf
  if (leaf.card || !text || heightOf(leaf, look, width) <= highest + grown) return [{ ...leaf, from }]
  const fits = (part) => heightOf({ ...leaf, by: '', text: part }, look, width) <= highest
  let part = ''
  for (const word of text.split(/(?<=\s)/)) {
    if (!fits(part + word)) break
    part += word
  }
  // Better to turn the page after a sentence, if one ends near the foot.
  const stop = Math.max(...['. ', '! ', '? ', '\n'].map((end) => part.lastIndexOf(end)))
  if (stop > part.length * 0.6) part = part.slice(0, stop + 1)
  // Below a drawing as high as the leaf there is no room for a single word.
  if (!part && !leaf.art) return [{ ...leaf, from }]
  const rest = text.slice(part.length).trimStart()
  return [
    { ...leaf, text: part.trimEnd(), by: undefined, from },
    ...parted({ text: rest, by }, look, width, from + text.length - rest.length),
  ]
}

const before = ([n, from], [m, to]) => n < m || (n === m && from <= to)

/**
 * Cuts what stands on a paper into leaves for a view `W` wide. The leaf that then lies open is the one with
 * `paper.place`: which text, and which letter of it.
 */
export function cut(paper, look, W) {
  const width = wideIn(look, W) - 2 * margin
  if (paper.cutAt === width) return
  // Turned back again, a phone shows the same leaf as before.
  if (paper.laid !== paper.leaf) paper.place = paper.leaves[paper.leaf].place
  paper.cutAt = width
  paper.leaves = paper.written.flatMap((leaf, n) =>
    parted(leaf, look, width).map((one) => ({ ...one, place: [n, one.from] })),
  )
  const later = paper.leaves.findIndex(({ place }) => !before(place, paper.place))
  paper.leaf = paper.laid = (later < 0 ? paper.leaves.length : Math.max(1, later)) - 1
}

/** Where she stopped reading, to open it there again; nothing if she has read it to the end. */
export const stoppedAt = ({ leaf, leaves }) =>
  leaf < leaves.length - 1 ? leaves[leaf].place : undefined
