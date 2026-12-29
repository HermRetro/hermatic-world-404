// The drawing on the sheet, in ink before and in chalk behind, and the leaf as it lies before her.
import { still } from '../../../kit/paint/decor.js'
import { speck } from '../../../kit/paint/raster.js'
import { ink } from '../line/paint.js'
import { size } from '../../../kit/tiles.js'
import { frames } from '../../look/frames.js'
import { sign } from '../windows/shutters.js'
import { level, falling, rising } from '../line/strokes.js'
import { across, down, opposite, pane, picture } from '../../look/places.js'
import { leaves, tall, wide } from './leaves.js'
import { lift, open, standing } from './ground.js'

const soft = '#2b2a4d'
const chalk = { lit: ['#ffcc87', '#e9e4d4'], near: ['#a7a3a0', '#8f8c94'], dark: ['#5b5b66', '#3a3f5c'] }

// What has run into the corner between two squares: hatching below the way she takes.
function run(b, land, u, v, x, y, tones, turned) {
  for (let n = 0; n < size; n++) {
    const up = Math.round(lift(land, u, v, turned ? size - 1 - n : n))
    if (!up) continue
    b.d(tones[0], x + n, y - up, 1, 2)
    for (let k = 3 - ((n + up) % 3); k < up - 1; k += 3) b.d(tones[1], x + n, y - k - 1, 1, 1)
  }
}

/** Every square in sight. `fresh` is how far the last one has been filled, from 0 to 1. */
export function paintPicture(b, { land, w, ox, oy, W, H }) {
  const { shown, laying } = land.state
  if (!shown) return
  for (let v = 0; v < tall; v++) {
    const y = down(picture.top + v)
    if (y + size < oy || y - size > oy + H) continue
    for (let u = 0; u < wide; u++) {
      if (!standing(land, u, v)) continue
      const front = across(picture.left + u)
      if (front + size > ox && front < ox + W) {
        const wet = laying?.last === v * wide + u ? Math.max(3, Math.round(size * laying.wet)) : size
        b.d(ink, front, y, wet, size)
        if (speck(u, v, 71) < 0.5) b.d(soft, front + 3 + Math.floor(speck(u, v, 72) * 8), y + 5, 4, 1)
        // A square that ends in white frays a little, as ink does.
        if (!standing(land, u, v + 1))
          b.d(ink, front + 2 + Math.floor(speck(u, v, 73) * 10), y + size, 2, 1)
        if (open(land, u, v)) run(b, land, u, v, front, y, [ink, soft], false)
      }
      const back = across(opposite(picture.left + u))
      if (back + size <= ox || back >= ox + W) continue
      const lit = w.lit(back + 8, y + 4)
      const tones = lit > 0.3 ? chalk.lit : lit > 0 ? chalk.near : chalk.dark
      chalked(b, land, u, v, back, y, tones)
    }
  }
}

// Behind, only its outline has come through, so that the window there can be seen.
function chalked(b, land, u, v, x, y, tones) {
  if (open(land, u, v)) {
    b.d(tones[0], x, y, size, 2)
    run(b, land, u, v, x, y, tones, true)
  }
  if (!standing(land, u + 1, v)) b.d(tones[1], x, y, 1, size)
  if (!standing(land, u - 1, v)) b.d(tones[1], x + size - 1, y, 1, size)
  if (!standing(land, u, v + 1)) b.d(tones[1], x, y + size - 1, size, 1)
  for (let n = 3 + ((u * 5 + v * 3) % 4); n < size; n += 7) b.d(tones[1], x + n, y + size - n, 1, 1)
}

// ---- the leaf

/** Leave the top of the picture clear for the map button. */
const bar = 0.11
const margin = { side: 12, top: 14, foot: 16 }
const paper = ['#fffdf2', '#f4efdf', '#d3cdc2']

/** How large a square of the leaf is drawn, and how many of them fit side by side. */
export function measures(W, H) {
  const cell = Math.max(8, Math.min(10, Math.floor((W - 44) / wide), Math.floor((H - 205) / tall)))
  const across = Math.min(wide, Math.floor((W - 36) / cell))
  return { cell, across, w: across * cell, h: tall * cell }
}

const pencil = still(20, 26, ({ d }) => {
  // It points to the lower left.
  for (let n = 0; n < 15; n++) {
    d('#17203f', 3 + n, 21 - n, 5, 3)
    if (n > 3) {
      d(n > 12 ? '#a45658' : '#d48a59', 4 + n, 21 - n, 3, 1)
      d(n > 12 ? '#6d3945' : '#8a4a50', 4 + n, 22 - n, 3, 1)
    } else if (n) d('#f0d59a', 4 + n, 21 - n, 2, 2)
  }
  d('#17203f', 2, 22, 3, 3)
})

/** The leaf in the middle of the picture. `desk` says what is open, where the pen is and how it moves. */
export function paintLeaf(b, { land, w, t, ox, oy, W, H }, desk) {
  const { cell, across: seen, w: long, h: high } = measures(W, H)
  const from = Math.max(0, Math.min(wide - seen, Math.round(desk.view - seen / 2)))
  const [x, y] = [
    ox + ((W - long) >> 1),
    oy + Math.max(Math.round(H * bar) + margin.top, ((H - high) >> 1) - 70) + desk.rise,
  ]
  // For whoever touches it, see finger.js.
  desk.lies = { x: x - ox, y: y - oy, cell, from, seen }
  const { book } = land.state
  const { leaf } = land.kept
  const [l, top, wideAll, highAll] = [
    x - margin.side,
    y - margin.top,
    long + 2 * margin.side,
    high + margin.top + margin.foot,
  ]
  // The leaves under it, and the one before her.
  for (const n of [2, 1]) {
    b.d('#17203f', l + n * 3 - 1, top + n * 3 - 1, wideAll + 2, highAll + 2)
    b.d(paper[2], l + n * 3, top + n * 3, wideAll, highAll)
  }
  b.d('#17203f', l - 2, top - 2, wideAll + 4, highAll + 4)
  b.d(paper[0], l, top, wideAll, highAll)
  b.d(paper[1], l, top + highAll - 3, wideAll, 3)
  // The place it will stand in: another paper, with the window behind it and the lines that end there.
  b.d('#fff3bb', x, y, long, high)
  ghost(b, x, y, cell, from, seen, desk.revealed)
  for (let v = 0; v <= tall; v++) b.d('#f0dfa0', x, y + v * cell, long, 1)
  for (let u = 0; u <= seen; u++) b.d('#f0dfa0', x + u * cell, y, 1, high)
  const { line } = land.state
  for (let v = 0; v < tall; v++) {
    const left = !from && reaches(line, v, -1)
    const right = from + seen === wide && reaches(line, v, 1)
    const z = y + v * cell
    if (left) tick(b, x - 9, z)
    if (right) tick(b, x + long + 2, z)
    if (desk.revealed && (left || right)) {
      for (let u = 0; u < seen; u++) b.d('#84b4b0', x + u * cell + 2, z, cell - 4, 1)
    }
  }
  for (let v = 0; v < tall; v++)
    for (let u = from; u < from + seen; u++)
      if (book.has(leaf, u, v)) b.d(ink, x + (u - from) * cell, y + v * cell, cell, cell)
  // As many marks below as there are leaves, and the corner that turns them.
  for (let n = 0; n < leaves; n++) {
    b.d(ink, x + n * 10, y + high + 6, 6, 5)
    if (n !== leaf) b.d(paper[0], x + n * 10 + 1, y + high + 7, 4, 3)
  }
  const lit = desk.u === wide
  const [cx, cy] = [l + wideAll, top + highAll]
  const fold = lit && !w.reduced && t % 1 > 0.5 ? 17 : lit ? 15 : 12
  for (let n = 0; n < fold; n++) {
    b.d(paper[2], cx - fold + n, cy - 1 - n, fold - n, 1)
    b.d(lit ? '#ed965b' : '#b9b4b0', cx - fold, cy - fold + n, n + 1, 1)
    b.d('#17203f', cx - fold + n, cy - 1 - n, 1, 1)
  }
  if (lit) return pencil(b.ctx, cx - 1, cy - 4)
  pen(b, w, t, x + (desk.u - from) * cell, y + desk.v * cell, cell, book.has(leaf, desk.u, desk.v))
}

const tick = (b, x, y) => {
  b.d(ink, x, y, 7, 2)
  b.d(soft, x + 1, y + 2, 2, 1)
}

// Where the ink meets the page, including lines that arrive at
// the lower end of a diagonal.
export function reaches(line, v, side) {
  const c = side < 0 ? picture.left - 1 : picture.right
  const r = picture.top + v
  return !!(
    line.at(c, r) & (level | (side < 0 ? rising : falling)) ||
    line.at(c, r - 1) & (side < 0 ? falling : rising)
  )
}

// The window behind the paper shows through here as well.
// The cut and sill stand out when the glass is held against the leaf.
function ghost(b, x, y, cell, from, seen, revealed) {
  for (const { front: col, row, cut } of frames) {
    const [u, v] = [col - picture.left, row - picture.top]
    if (u + pane.wide <= 0 || u >= wide || v < 0 || v + pane.tall > tall) continue
    const [a, z] = [Math.max(from, u), Math.min(from + seen, u + pane.wide)]
    if (z <= a) continue
    const edge = x + (a - from) * cell,
      top = y + v * cell
    const w = (z - a) * cell,
      h = pane.tall * cell
    b.d(revealed ? '#d6eee0' : '#fdf9dc', edge, top, w, h)
    b.d(revealed ? '#578e91' : '#f2cc84', edge, top + h - 2, w, 2)
    const centre = x + Math.round((u - from + pane.wide / 2) * cell)
    for (const side of [-1, 1]) {
      const px = centre + side * cell - 3
      if (px >= edge && px + 7 <= edge + w)
        sign(b, revealed ? '#42728a' : '#f0d091', cut, px, top + (h >> 1) - 3, 1, side === -1)
    }
  }
}

// A round dot where the pen is, and round it the square it would fill.
function pen(b, w, t, x, y, cell, filled) {
  const tone = '#ed965b'
  b.d(tone, x - 1, y - 1, cell + 3, 1)
  b.d(tone, x - 1, y + cell + 1, cell + 3, 1)
  b.d(tone, x - 1, y, 1, cell + 1)
  b.d(tone, x + cell + 1, y, 1, cell + 1)
  const mid = cell >> 1
  b.d(filled ? '#fffdf2' : ink, x + mid - 1, y + mid - 1, 3, 3)
  const bob = w.reduced ? 0 : Math.round(Math.sin(t * 3))
  pencil(b.ctx, x + mid + 9, y + mid + 2 - (bob > 0 ? 1 : 0))
}
