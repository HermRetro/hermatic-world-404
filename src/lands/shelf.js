import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink, peach, cream } from '../art/brush.js'
import { label } from './kit/paint/handset.js'
import { addressee } from './kit/text/gained.js'
import { collected, paperOf, shelf } from './kit/text/pages.js'
import { stoppedAt } from './kit/text/cut.js'
import { sheets, unfold } from './kit/text/paper.js'
import { leaf } from './kit/world/words.js'
import { callOf, colorOf, markOf, notesOf } from './kit/tunes.js'
import { described } from './words.js'

// Everything she can read again: the journals whose pages lie about the world, letters that are still in her
// bag, loose notes and tapes. The page puts it in a row, and what she chooses opens as it does in the world.
const covers = {
  nell: ['#a45658', '#d9655a', '#763853'],
  cal: ['#30546a', '#4a9392', '#223a55'],
  kit: ['#98544e', '#c57351', '#603449'],
  crayon: ['#d48a3f', '#efa855', '#98544e'],
  visitors: ['#555073', '#857d96', '#3a3656'],
}
export const icon = { w: 26, h: 28 }

const capital = (text) => text.slice(0, 1).toUpperCase() + text.slice(1)
const leavesOf = (paper, w) => {
  const { leaves = paper } = paper
  return [typeof leaves === 'function' ? leaves(w) : leaves].flat()
}
// What stands at the top of a paper, or else its first words.
function titleOf(paper, w) {
  const [first] = leavesOf(paper, w)
  const own = paper.title ?? first?.title
  const text = own ?? (typeof first === 'string' ? first : (first?.text ?? first?.shows)) ?? ''
  const words = text.split(/\s+/).slice(0, own ? 12 : 5)
  return words.join(' ').replace(/[.,;:]$/, '')
}

// The five books in the order of the shelf, not in the order in which she found them, and then the journals
// of a single land. The pages she has are bound together, and no gap shows where one is missing.
function books(w) {
  const order = Object.keys(covers)
  const place = ({ id }) => (covers[id] ? order.indexOf(id) : order.length)
  return shelf(w)
    .sort((a, b) => place(a) - place(b))
    .map(({ id, title, look, pages }) => ({
      id,
      sort: 'book',
      name: title,
      cover: covers[id] ?? covers.kit,
      paper: { id, title, look, leaves: pages.filter(Boolean).flatMap((page) => leavesOf(page, w)) },
    }))
}

const notes = (w) =>
  collected(w)
    .filter((paper) => !paper.of && paper.id.startsWith('page:'))
    .map((paper) => ({ id: paper.id, sort: 'note', name: titleOf(paper, w), paper }))

// They are not for her: only the outside can be looked at.
function letters(w) {
  return [...w.found].flatMap((key) => {
    const [sort, who] = key.split(':')
    if (sort !== 'letter' || !who || w.found.has('sent:' + who)) return []
    const name = addressee(who)
    const front = { tall: 78, shows: described.envelope(name), art: envelope(name) }
    return { id: key, sort: 'letter', name, paper: { id: key, look: 'letter', leaves: [front] } }
  })
}

const envelope = (name) => (pen, w) =>
  pen
    .box(4, 8, w - 9, 60)
    .use('faint')
    .path([5, 9, w >> 1, 40, w - 6, 9])
    .use('second')
    .box(w - 22, 13, 11, 13)
    .use('ink')
    .words(name, w >> 1, 48, { align: 'center', font: 'lean' })

function tapes(w) {
  return [...w.found].flatMap((key) => {
    const [sort, tune] = key.split(':')
    if (sort !== 'tape' || !tune) return []
    const call = callOf(tune)
    const name = capital(tune)
    const paper = paperOf(key) ?? {
      id: key,
      look: 'tape',
      leaves: [{ tall: 58, shows: described.tape(name), art: cassette(call) }],
    }
    return { id: key, sort: 'tape', name, call, paper }
  })
}

// The mark of the tune, large, and beside it how it goes.
const cassette = (call) => (pen, w) => {
  pen.use('second')
  for (const [v, row] of markOf(call).entries())
    for (let u = 0; u < 7; u++) if (row[u] === '#') pen.dot(8 + u * 5, 14 + v * 5, 3)
  pen.use('ink')
  const notes = notesOf(call)
  const room = (w - 62) / notes.length
  for (const [i, note] of notes.entries()) pen.dot(56 + i * room, 40 - note.degree * 3, 3)
}

/** All of it in the order of the shelf: `{ id, sort, name, paper }`. */
export const shelved = (w) => [...books(w), ...letters(w), ...notes(w), ...tapes(w)]

// The book stays bound on the shelf. A pin can point to a particular
// page she found, even if two pages were found in the opposite order.
export function clippings(w) {
  const leaves = collected(w)
    .filter((paper) => paper.of)
    .map((paper) => {
      const first = leavesOf(paper, w)[0]
      const page = first?.title || paper.id.split('-').at(-1)
      return { id: paper.id, name: paper.title + ' · ' + page, sort: 'note', paper }
    })
  return [...leaves, ...shelved(w).filter((item) => item.sort !== 'book')]
}

/** The packs with the words of what she has: the five books and the notes of the world lie in one of their own. */
export const reads = (w) => ([...w.found].some((name) => name.startsWith('page:')) ? ['books'] : [])

const drawn = {
  book(b, { cover: [body, lit, shade] }) {
    b.d(ink, 3, 2, 20, 26)
    b.d(body, 4, 3, 18, 22)
    b.d(shade, 4, 3, 3, 22)
    b.d(lit, 7, 3, 15)
    b.d(lit, 7, 3, 1, 22)
    b.d(cream, 5, 25, 17, 2)
    b.d('#cfa982', 5, 26, 17)
    b.d(shade, 10, 8, 9, 6)
    b.d(peach, 11, 9, 7, 4)
    b.d(body, 12, 10, 5)
    b.d(shade, 4, 7, 3)
    b.d(shade, 4, 19, 3)
  },
  letter(b, item) {
    const [face, lit, shade] = sheets.letter.tones
    b.d(ink, 1, 7, 24, 18)
    b.d(face, 2, 8, 22, 16)
    b.d(lit, 2, 8, 22)
    b.d(shade, 2, 23, 22)
    b.line(shade, 3, 9, 12, 16)
    b.line(shade, 22, 9, 13, 16)
    b.d('#8a4a5e', 11, 14, 4, 4)
    b.d('#d9655a', 11, 14, 3)
    // Everybody's hand is a little different.
    for (let i = 0; i < Math.min(6, item.name.length); i++) b.d('#4b3a63', 4 + i * 2, 21 - (i % 2), 1)
  },
  note(b, { paper }) {
    const { tones, inks } = sheets[paper.look] ?? sheets.letter
    const [face, lit, shade] = tones
    b.d(ink, 4, 2, 18, 25)
    b.d(face, 5, 3, 16, 23)
    b.d(lit, 5, 3, 16)
    b.d(shade, 5, 25, 16)
    b.d(inks[1], 7, 6, 8)
    for (let v = 0; v < 6; v++) b.d(inks[0], 7, 10 + v * 2, 12 - ((v * 5) % 4))
    b.d(ink, 18, 23, 4, 4)
    b.d(shade, 17, 22, 3, 3)
    b.d(lit, 17, 22, 2)
  },
  tape(b, { call }) {
    b.ctx.save()
    b.ctx.scale(2, 2)
    label(b, call, 7, 13)
    b.ctx.restore()
    b.d(colorOf(call), 5, 25, 16)
  },
}

/** A small picture of something on the shelf. */
export function pictureOf(item) {
  const image = canvas(icon.w, icon.h)
  drawn[item.sort](brush(image.getContext('2d')), item)
  return image
}

// Where every paper was put away, to go on from there.
const marks = new WeakMap()

/** Opens something from the shelf. It lies beside the world, which knows nothing of it and stands still. */
export function take(w, item) {
  const left = marks.get(w) ?? marks.set(w, new Map()).get(w)
  const paper = unfold(w, { ...item.paper, place: left.get(item.id) })
  const open = {
    paper,
    reduced: w.reduced,
    /** Turns it with the keys she has in the world. False if she has put it away with them. */
    press(input) {
      // A key that is let go in between turns every time.
      paper.held = false
      leaf(open, input)
      return !!open.paper
    },
    away() {
      left.set(item.id, stoppedAt(paper))
    },
  }
  return open
}
