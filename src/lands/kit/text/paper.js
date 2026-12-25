import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink as night, peach, cream } from '../../../art/brush.js'
import { speck } from '../paint/raster.js'
import { sketch } from './sketch.js'
import { measure, sizeOf, wrap, write, whole } from './write.js'

// Something to read, large in the middle of the picture while the world waits.
// Every kind of paper has its own colour, ink and hand.
//
// tones: the sheet, its lit edge, its shaded edge
// inks: the writing, a second colour, a faint one for drawings and lines
const edges = {
  clean: () => 0,
  worn: (n, side) => (speck(n, side, 3) < 0.13 ? 1 : 0),
  torn: (n, side) =>
    side ? edges.worn(n, side) : Math.round(2 + 2 * Math.sin(n * 0.31) + speck(n, 9) * 2.4),
}

const rules = (gap, first) => (b, w, h, soft) => {
  for (let y = first; y < h - 6; y += gap) b.d(soft, 6, y, w - 12)
}
const squares = (gap) => (b, w, h, soft) => {
  for (let y = gap; y < h - 1; y += gap) b.d(soft, 2, y, w - 4)
  for (let x = gap; x < w - 1; x += gap) b.d(soft, x, 2, 1, h - 4)
}
const folds = (across, down) => (b, w, h, soft) => {
  for (let i = 1; i <= down; i++) b.d(soft, 2, Math.round((h * i) / (down + 1)), w - 4)
  for (let i = 1; i <= across; i++) b.d(soft, Math.round((w * i) / (across + 1)), 2, 1, h - 4)
}

export const sheets = {
  letter: {
    tones: ['#f3e0bb', '#fff6dc', '#cfa982'],
    inks: ['#4b3a63', '#a45658', '#e2c79d'],
    font: 'lean',
    edge: 'worn',
    under: folds(0, 2),
  },
  // Out of a pocket book: soft pencil, one side torn, a cup stood on it.
  torn: {
    tones: ['#e0bf90', '#f6dfb1', '#ab7c5f'],
    inks: ['#573f4c', '#9f514b', '#c79f76'],
    edge: 'torn',
    under(b, w, h, soft) {
      const [x, y] = [w - 25, h - 22]
      for (let i = 0; i < 90; i++) {
        const a = (i / 90) * Math.PI * 2
        if (i > 12 && i < 24) continue
        b.d(soft, x + Math.round(Math.cos(a) * 14), y + Math.round(Math.sin(a) * 13), 2, 1)
      }
    },
  },
  postcard: {
    tones: ['#efdcb8', '#fff3d6', '#c39c79'],
    inks: ['#3f3f66', '#a45658', '#d8bd95'],
    font: 'lean',
    edge: 'clean',
    wide: 200,
    low: 96,
    over(b, w) {
      // The stamp and what the post office thought of it.
      const x = w - 24
      b.d('#fff3d6', x, 6, 17, 20)
      for (let i = 0; i < 6; i++) b.d('#c39c79', x + i * 3, 5, 1, 1)
      b.d('#8a4a5e', x + 2, 8, 13, 16)
      b.d('#e8955f', x + 2, 16, 13, 8)
      b.disk('#ffcc87', x + 8, 15, 4)
      b.d('#3a3656', x + 2, 20, 13, 4)
      for (const v of [10, 14, 18])
        for (let i = 0; i < 15; i++) b.d('#5d5878', x - 9 + i, v + (i & 2 ? 1 : 0))
    },
  },
  map: {
    tones: ['#d9b67c', '#f0d59a', '#8f6049'],
    inks: ['#5f3743', '#b4493f', '#bf9565'],
    edge: 'torn',
    wide: 200,
    under: folds(2, 1),
  },
  // The folded card out of a cassette case.
  tape: {
    tones: ['#efe3d2', '#fff8e8', '#b9a3a0'],
    inks: ['#3a3656', '#a45658', '#d5c6bb'],
    font: 'lean',
    edge: 'clean',
    wide: 200,
    low: 90,
    under: rules(11, 24),
    over(b, w) {
      for (const [i, c] of ['#30546a', '#4a9392', '#efa855', '#e17c50', '#a45658'].entries())
        b.d(c, 2, 2 + i * 2, w - 4, 2)
    },
    top: 8,
  },
  ledger: {
    tones: ['#c6dce0', '#e6f4f0', '#7f9fb4'],
    inks: ['#2c3f68', '#a8404c', '#a5c5d2'],
    edge: 'worn',
    under(b, w, h, soft) {
      squares(8)(b, w, h, soft)
      b.d('#c98a94', w - 40, 2, 1, h - 4)
    },
  },
  child: {
    tones: ['#f5ecd6', '#fffbea', '#c9b59b'],
    inks: ['#d8602f', '#3d7f92', '#cddde0'],
    font: 'child',
    edge: 'worn',
    rough: 1.2,
    thick: 2,
    under: squares(9),
  },
  slate: {
    tones: ['#39425c', '#6a7893', '#232a44'],
    inks: ['#e4edf0', '#99e3ca', '#57627f'],
    edge: 'clean',
    rough: 1,
    over(b, w, h) {
      for (const [x, y, u, v] of [
        [0, 0, w, 5],
        [0, h - 5, w, 5],
        [0, 0, 5, h],
        [w - 5, 0, 5, h],
      ]) {
        b.d('#7c4a4b', x, y, u, v)
      }
      b.d('#c9805a', 0, 0, w, 1)
      b.d('#53303f', 4, 4, w - 8, 1)
      b.d('#53303f', 4, 4, 1, h - 8)
      for (const x of [2, w - 3]) for (const y of [2, h - 3]) b.d('#ffcc87', x, y)
    },
  },
  night: {
    tones: ['#13162d', '#343a63', '#0a0c1c'],
    inks: ['#fff3bb', '#efa855', '#3b416b'],
    edge: 'worn',
    under(b, w, h, soft) {
      for (let i = 0; i < 40; i++) b.d(soft, 4 + speck(i, 1) * (w - 8), 4 + speck(i, 2) * (h - 8))
    },
  },
  // Kitchen paper with a checked edge and a stain of plums.
  cookery: {
    tones: ['#f7e6cc', '#fffaea', '#c9a184'],
    inks: ['#5b3047', '#b5485a', '#e6c9ab'],
    edge: 'worn',
    top: 9,
    under(b, w, h) {
      b.disk('#e3bfae', w - 19, h - 15, 8, 6)
      b.disk('#d9a8a2', w - 21, h - 16, 4, 3)
    },
    over(b, w) {
      for (let x = 1; x < w - 1; x += 4)
        for (let y = 1; y < 9; y += 4)
          b.d((x + y) % 8 > 3 ? '#c4545c' : '#f0b9a0', x, y, Math.min(4, w - 1 - x), 4)
    },
  },
  // Printed yellow card, for people who are to be carried somewhere.
  notice: {
    tones: ['#efc668', '#ffe59c', '#a8703f'],
    inks: ['#2a2140', '#b23a3f', '#d2a04c'],
    edge: 'clean',
    under(b, w, h) {
      b.d('#2a2140', 4, 4, w - 8, 1)
      b.d('#2a2140', 4, h - 5, w - 8, 1)
      b.d('#2a2140', 4, 4, 1, h - 8)
      b.d('#2a2140', w - 5, 4, 1, h - 8)
    },
  },
  // White lines on blue, for what was never finished.
  blue: {
    tones: ['#28457c', '#5a86b8', '#162a55'],
    inks: ['#e8f4ff', '#ffcc87', '#3a5c96'],
    edge: 'clean',
    under: squares(12),
  },
  // From the old page, in its own four greys.
  old: {
    tones: ['#a3b47c', '#cfd9a0', '#5c7558'],
    inks: ['#22352c', '#48624a', '#8ea26d'],
    edge: 'clean',
    rough: 0,
  },
}

const margin = 13
// What fits on a phone fits everywhere: leaves are cut for the narrowest view.
const narrow = 108
const highest = 232

const heightOf = (leaf, look, width) => {
  const { font = 'plain', top = 0 } = look
  const { leading, height } = sizeOf(font)
  const rows = (text) => wrap(text, width, font).length
  let tall = top + 2 * margin
  if (leaf.title) tall += wrap(leaf.title, width - (look.over && !top ? 22 : 0), 'plain').length * 11 + 8
  if (leaf.art) tall += (leaf.tall ?? 60) + 8
  if (leaf.text) tall += (rows(leaf.text) - 1) * leading + height
  if (leaf.by) tall += rows(leaf.by) * leading + 5
  return tall
}

// A text too long for one side goes on over the page.
function parted(leaf, look) {
  if (!leaf.text || heightOf(leaf, look, narrow) <= highest) return [leaf]
  const words = leaf.text.split(/(?<=\s)/)
  let text = ''
  while (
    words.length > 1 &&
    heightOf({ ...leaf, by: '', text: text + words[0] }, look, narrow) <= highest
  )
    text += words.shift()
  // Better to turn the page after a sentence, if one ends near the foot.
  const stop = Math.max(...['. ', '! ', '? ', '\n'].map((end) => text.lastIndexOf(end)))
  if (stop > text.length * 0.6) {
    words.unshift(text.slice(stop + 1))
    text = text.slice(0, stop + 1)
  }
  if (!text) return [leaf]
  const first = { ...leaf, text: text.trim(), by: undefined }
  return [first, ...parted({ text: words.join('').trim(), by: leaf.by }, look)]
}

/**
 * What `w.read` puts in `w.paper`: every leaf ready to be shown. It opens at `leaf`, or at the first. `leaves`
 * may be a function of the world, for a paper on which something changes.
 */
export function unfold(w, paper) {
  const look = sheets[paper.look] ?? sheets.letter
  const { leaves: written = paper } = paper
  const leaves = [typeof written === 'function' ? written(w) : written]
    .flat()
    .map((leaf) => (typeof leaf === 'string' ? { text: leaf } : { ...leaf }))
    .flatMap((leaf) => parted(leaf, look))
  // A key she already holds down does not turn the first leaf.
  const leaf = Math.min(paper.leaf ?? 0, leaves.length - 1)
  return { ...paper, look: paper.look ?? 'letter', leaves, leaf, held: true, at: w.time }
}

/** How large a leaf becomes in a view. */
export function spread(leaf, name, W) {
  if (leaf.card) return { w: leaf.card[0], h: leaf.card[1] }
  const look = sheets[name]
  const wide = Math.min(W - 8, look.wide ?? 172)
  const tall = Math.max(look.low ?? 132, heightOf(leaf, look, wide - 2 * margin))
  return { w: wide, h: tall }
}

// The side of a postcard that is a picture: painted with a brush on white card. Nobody writes on it.
function printed(b, { art, card: [w, h], tall }) {
  b.d('#f8f1e6', 0, 0, w, h)
  b.d('#ffffff', 0, 0, w - 1, 1)
  b.d('#ffffff', 0, 0, 1, h - 1)
  b.d('#c7b6b6', w - 1, 1, 1, h - 1)
  b.d('#c7b6b6', 1, h - 1, w - 1, 1)
  const edge = (h - tall) / 2
  b.ctx.save()
  b.ctx.translate(edge, edge)
  art(b, w - 2 * edge, tall)
  b.ctx.restore()
}

function lay(b, leaf, look, w, h) {
  if (leaf.card && leaf.art) return printed(b, leaf)
  const { tones, inks, font = 'plain', top = 0, rough, thick } = look
  const edge = edges[look.edge]
  const ragged = look.edge === 'torn'
  const [face, lit, shade] = tones
  for (let y = 0; y < h; y++) {
    const from = edge(y, 0)
    const to = w - edge(y, 1)
    b.d(face, from, y, to - from)
    b.d(shade, to - 1, y)
    if (ragged) {
      b.d(night, from - 1, y)
      b.d(lit, from, y, 2)
    }
  }
  b.d(shade, 1, h - 1, w - 2)
  b.d(lit, ragged ? 3 : 0, 0, w - (ragged ? 4 : 1))
  look.under?.(b, w, h, inks[2])
  // What was printed reaches no further than the tear.
  if (ragged)
    for (let y = 0; y < h; y++) {
      const from = edge(y, 0)
      if (from > 1) b.ctx.clearRect(0, y, from - 1, 1)
    }
  look.over?.(b, w, h)
  const width = w - 2 * margin
  const left = margin + (ragged ? 2 : 0)
  // On a card as small as its picture the words begin below the stamp.
  let y = margin + (leaf.card ? 15 : top)
  if (leaf.title) {
    const room = width - (look.over && !top ? 22 : 0)
    y += write(b, leaf.title, left, y, { color: inks[1], width: room }) + 3
    b.d(inks[1], left, y, Math.min(room, measure(wrap(leaf.title, room).at(-1)) + 6))
    y += 9
  }
  if (leaf.art) {
    const tall = leaf.tall ?? 60
    b.ctx.save()
    b.ctx.translate(left, y)
    leaf.art(sketch(b, inks, { rough, thick }), width, tall)
    b.ctx.restore()
    y += tall + 8
  }
  if (leaf.text) y += write(b, leaf.text, left, y, { color: inks[0], width, font })
  if (leaf.by) write(b, leaf.by, w - margin, y + 8, { color: inks[1], width, align: 'right', font })
}

const drawings = new WeakMap()
/** A leaf as it lies open in a view `W` wide: `{ w, h, image }`. */
export function drawing(leaf, name, W) {
  let done = drawings.get(leaf)
  if (done?.W === W) return done
  const { w, h } = spread(leaf, name, W)
  const image = canvas(w, h)
  lay(brush(image.getContext('2d'), 404), leaf, sheets[name], w, h)
  done = { W, w, h, image }
  drawings.set(leaf, done)
  return done
}

const turned = new WeakMap()

/** Paints the open paper. `b` lies still over the picture. */
export function reading(b, w, { W, H, phone }, t) {
  const { paper } = w
  if (!paper) return
  const { ctx, d } = b
  const last = turned.get(paper) ?? { leaf: paper.leaf, way: 0, t }
  if (last.leaf !== paper.leaf) {
    last.way = paper.leaf - last.leaf
    last.leaf = paper.leaf
    last.t = t
  }
  turned.set(paper, last)
  const fresh = w.reduced ? 1 : Math.min(1, (t - last.t) / 0.16)
  const rest = 1 - fresh * (2 - fresh)
  ctx.save()
  ctx.globalAlpha = 0.62 * (last.way ? 1 : fresh)
  d('#090c20', 0, 0, W, H)
  ctx.restore()

  const leaf = paper.leaves[paper.leaf]
  const { w: wide, h: tall, image } = drawing(leaf, paper.look, W)
  // Thumbs and buttons lie at the foot of a phone.
  const middle = phone ? H * 0.44 : H / 2
  const x = Math.round((W - wide) / 2) + Math.round(rest * 14 * last.way)
  const y = Math.round(Math.max(18, middle - tall / 2)) + (last.way ? 0 : Math.round(rest * 16))
  const [face, , shade] = sheets[paper.look].tones
  const left = paper.leaves.length - 1 - paper.leaf
  for (let i = Math.min(2, left); i > 0; i--) {
    d(night, x + i * 2 - 1, y + i * 2 + 3, wide + 2, tall - 2)
    d(shade, x + i * 2, y + i * 2 + 4, wide, tall - 4)
    d(face, x + i * 2, y + i * 2 + 2, wide - 1, tall - 3)
  }
  if (sheets[paper.look].edge !== 'torn') {
    d(night, x - 1, y, wide + 2, tall)
    d(night, x, y - 1, wide, tall + 2)
  }
  ctx.drawImage(image, x, y)
  if (paper.leaves.length < 2) return

  const nod = w.reduced ? 0 : Math.round(0.7 * Math.sin(t * 4))
  const v = Math.min(H - 10, y + tall + 12)
  const many = paper.leaves.length
  for (let i = 0; i < many; i++) {
    const u = Math.round(W / 2 + (i - (many - 1) / 2) * 7)
    d(night, u - 2, v - 2, 5, 5)
    d(i === paper.leaf ? cream : '#6d6685', u - 1, v - 1, 3, 3)
  }
  const wing = many * 4 + 9
  for (const way of [-1, 1]) {
    if (way < 0 ? !paper.leaf : !left) continue
    const u = Math.round(W / 2) + way * (wing + nod)
    for (let i = 0; i < 5; i++) d(night, u + way * (i - 1) - 1, v - 4 + i - 1, 3, 11 - 2 * i)
    for (let i = 0; i < 4; i++) d(peach, u + way * i, v - 3 + i, 1, 7 - 2 * i)
  }
}

/** The leaf that lies open, in words. */
export function told(paper) {
  const { title, text, shows, by } = paper.leaves[paper.leaf]
  const many = paper.leaves.length
  const side = many > 1 ? 'Side ' + (paper.leaf + 1) + ' of ' + many + '.' : ''
  return whole([side, title, shows && 'A drawing. ' + shows, text, by].filter(Boolean).join(' '))
}
