// Pictures of what is written and drawn on paper, as it lies open in the game.
//
//   node tools/lands/papers.mjs out.png nell seam unfinished/jugs page:cal-3 letter:toma
//        [--view 570]     how wide the picture of the game is; 171 is a phone held upright
//        [--big 2]        times larger
//        [--across 4]     so many beside each other
//        [--look blue]    on this kind of paper instead of its own
//
// A name is a book (nell, cal, kit, crayon, visitors, loose), a land (all its papers with a drawing), one
// paper of a land, or a paper by its id.
import { existsSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { picture } from './picture.mjs'
import { Sheet } from './sheet.mjs'

globalThis.OffscreenCanvas ??= /** @type {any} */ (Sheet)
const lands = new URL('../../src/lands/', import.meta.url)
const { cutFor, drawing, unfold } = await import(new URL('kit/text/paper.js', lands).href)
const { drawn, paperOf } = await import(new URL('kit/text/pages.js', lands).href)
await import(new URL('books/index.js', lands).href)
const books = await import(new URL('books/texts.js', lands).href)

/** The papers a name stands for, each with a name of its own. */
export async function named(name) {
  const [land, only] = name.split('/')
  const texts = new URL(land + '/texts.js', lands)
  if (land !== 'books' && existsSync(texts)) {
    const { papers } = await import(texts.href)
    const { default: drawings } = await import(new URL(land + '/drawings.js', lands).href)
    return Object.entries(drawn(papers, drawings))
      .filter(([key, { shows }]) => (only ? key === only : shows))
      .map(([key, paper]) => [land + '/' + key, paper])
  }
  const keys = Object.hasOwn(books, name) ? Object.keys(books[name]) : null
  const ids = keys ? keys.map((key) => (paperOf(key) ? key : name + '-' + key)) : [name]
  return ids.map((id) => {
    const paper = paperOf(id)
    if (!paper) throw Error('No paper is called ' + id)
    return [id, paper]
  })
}

const gap = 14
/** All leaves of these papers side by side, as large as they lie open in a view `view` wide. */
export function sheet(papers, { view = 570, across = 4, look = '' } = {}) {
  const leaves = papers.flatMap(([name, paper]) => {
    const open = unfold(
      /** @type {any} */ ({ time: 0, found: new Set() }),
      look ? { ...paper, look } : paper,
    )
    cutFor(open, view)
    return open.leaves.map((leaf, n) => ({ name: n ? '' : name, ...drawing(leaf, open.look, view) }))
  })
  const rows = []
  for (let n = 0; n < leaves.length; n += across) rows.push(leaves.slice(n, n + across))
  const wide = rows.map((row) => row.reduce((sum, { w }) => sum + w + gap, gap))
  const tall = rows.map((row) => Math.max(...row.map(({ h }) => h)) + gap)
  const all = new Sheet(
    Math.max(...wide),
    tall.reduce((sum, h) => sum + h, gap),
  )
  const labels = []
  let y = gap
  for (const [n, row] of rows.entries()) {
    let x = gap
    for (const { name, w, image } of row) {
      all.getContext().drawImage(image, x, y)
      labels.push([name, x, y - 9])
      x += w + gap
    }
    y += tall[n]
  }
  return { all, labels }
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      view: { type: 'string', default: '570' },
      big: { type: 'string', default: '2' },
      across: { type: 'string', default: '4' },
      look: { type: 'string', default: '' },
    },
  })
  const [out, ...names] = positionals
  if (!names.length) throw Error('node tools/lands/papers.mjs <out.png> <names…>')
  const papers = (await Promise.all(names.map(named))).flat()
  const { all, labels } = sheet(papers, {
    view: Number(values.view),
    across: Number(values.across),
    look: values.look,
  })
  const big = Number(values.big)
  const p = picture(all.width * big, all.height * big, '#242644')
  for (let y = 0, n = 0; y < all.height; y++)
    for (let x = 0; x < all.width; x++, n += 4) {
      if (!all.data[n + 3]) continue
      const hex = '#' + [0, 1, 2].map((i) => all.data[n + i].toString(16).padStart(2, '0')).join('')
      p.d(hex, x * big, y * big, big, big)
    }
  for (const [name, x, y] of labels) p.text(name, x * big, y * big, { color: '#ffcc87' })
  p.save(out)
}
