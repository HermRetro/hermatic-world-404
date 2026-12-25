import { gold } from '@hermretro/hermatic-engine/rendering/batch'
import { ink, red, peach, cream } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { speck } from '../../paint/raster.js'
import { collect, hands, has, nameOf, paperOf, register, wantBooks } from '../../text/pages.js'
import { beckon } from '../notes/shared.js'
import { found, glint } from './moment.js'
import { overHer, tufts } from './find.js'
import { prompts } from '../../../words.js'

const R = Math.round

const sheets = {
  letter: ['#f3e0bb', '#fff6dc', '#cfa982', '#4b3a63'],
  torn: ['#e0bf90', '#f6dfb1', '#ab7c5f', '#573f4c'],
  postcard: ['#ffb45c', '#fff3d6', '#c39c79', '#8a4a5e'],
  map: ['#d9b67c', '#f0d59a', '#8f6049', '#b4493f'],
  tape: ['#efe3d2', '#fff8e8', '#b9a3a0', '#a45658'],
  ledger: ['#c6dce0', '#e6f4f0', '#7f9fb4', '#2c3f68'],
  child: ['#f5ecd6', '#fffbea', '#c9b59b', '#d8602f'],
  slate: ['#39425c', '#6a7893', '#232a44', '#e4edf0'],
  night: ['#343a63', '#6a72a8', '#13162d', '#fff3bb'],
  cookery: ['#f7e6cc', '#fffaea', '#c9a184', '#b5485a'],
  notice: ['#efc668', '#ffe59c', '#a8703f', '#2a2140'],
  blue: ['#28457c', '#5a86b8', '#162a55', '#e8f4ff'],
  old: ['#a3b47c', '#cfd9a0', '#5c7558', '#22352c'],
}

function sheet(b, x, y, look, pinned) {
  const { d } = b
  const [face, lit, shade, words] = sheets[look] ?? sheets.letter
  if (pinned) {
    d(ink, x - 6, y - 16, 13, 17)
    d(face, x - 5, y - 15, 11, 15)
    d(lit, x - 5, y - 15, 11, 1)
    d(shade, x + 3, y - 3, 3, 3)
    d(shade, x - 5, y - 1, 11, 1)
    d(red, x, y - 16, 2, 2)
    d(cream, x, y - 16, 1, 1)
  } else {
    // Leaning in the grass, as if it had been put there.
    d(ink, x - 8, y - 11, 16, 12)
    d(face, x - 7, y - 10, 14, 10)
    d(lit, x - 7, y - 10, 14, 1)
    d(shade, x - 7, y - 1, 14, 1)
  }
  if (look === 'postcard') {
    // A sun going down over somebody's holiday.
    d('#a45658', x - 5, y - 8, 10, 3)
    d(cream, x - 1, y - 8, 3, 3)
    d('#2f7f97', x - 5, y - 5, 10, 3)
    return
  }
  const rows = pinned ? 5 : 3
  for (let j = 0; j < rows; j++)
    d(words, x - 4, y - (pinned ? 12 : 8) + j * 2, 4 + R(4 * speck(j, 1, 4)), 1)
}

const leaflet = {
  layer: 1,
  reach: 12,
  // It shines from far beyond the picture, see `beckon`.
  always: true,
  sign: overHer,
  start(it, w) {
    it.taken = has(w, it.name) ? -9 : null
    it.asked = false
  },
  prompt: (it, w) => (w.meets(it) && (it.taken === null || it.stays) ? prompts.read : null),
  use(it, w) {
    it.asked = true
    return open(it, w)
  },
  step(it, w) {
    if (!paperOf(it.name)) wantBooks(w)
    // The words were still on their way when she picked it up.
    else if (it.asked) open(it, w)
    if (it.taken === null && w.meets(it)) beckon(it, w)
  },
  paint(it, b, w) {
    if (!w.meets(it) || (it.taken !== null && !it.stays)) return
    const x = R(it.x)
    const y = R(it.y)
    sheet(b, x, y, it.look, it.pinned)
    if (!it.pinned)
      for (const [u, n] of tufts) {
        b.d(red, x + u + 1, y - n, 1, n)
        b.d(peach, x + u + 1, y - n, 1, 1)
      }
    if (it.taken !== null) return
    glint(b, w, x + 2, y, 12, 12)
    emit(b.ctx, x, y - 7, 18, gold, 0.35)
  },
}

function open(it, w) {
  const paper = paperOf(it.name)
  if (!paper) return 'operate'
  it.asked = false
  w.read(paper)
  if (it.taken !== null) return 'read'
  collect(w, paper)
  found(it, w, 'paper')
  return 'found'
}

/**
 * A page of one of the five books, a letter or a postcard: E opens it and puts it into her book for good.
 * While she sits still it glints, also from two screens away.
 *
 *   p: page({ id: 'page:nell-7' })
 *   q: page({ id: 'log-3', paper: { look: 'torn', title: 'The third day', text: '...' } })
 *
 * - `id` a page of `src/lands/books/`, or any other name if it brings its own `paper`
 * - `paper` what `w.read` takes; its `look` (letter, torn, postcard, map, ledger, child ...) is also how it lies there
 * - `look` the same, for a page from the books. The five writers have their own
 * - `pinned` it hangs on a wall with a pin instead of lying on the ground
 * - `stays` it is left where it is and can be read again
 * - `sets` a signal kept for good, `when` it is only there while that holds
 */
export function page({ id, paper, pinned = false, stays = false, ...own }) {
  if (paper) register({ leaves: [paper], ...paper, id })
  return {
    kind: leaflet,
    w: pinned ? 12 : 16,
    h: pinned ? 16 : 11,
    free: pinned,
    pinned,
    stays,
    look: paper?.look ?? hands[nameOf(id).slice(5).split('-')[0]] ?? 'letter',
    ...own,
    id: nameOf(id),
  }
}
