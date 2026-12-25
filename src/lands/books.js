import { hands, journal, register } from './kit/text/pages.js'

// All papers that belong to the world and not to one land: the five books, loose notes and the letters.
// Nothing imports this file but `stream/`, which fetches it when the first page is near.
//
// How to fill it: a page is one leaf, or a list of leaves.
//   text   at most sixty words. What does not fit on one side goes on over the leaf by itself
//   title  a heading, `by` a name under the text
//   art    `(pen, w, h) => …` draws with the pen of `kit/text/sketch.js`, `tall` pixels high (60 without it)
//   shows  the drawing in words, for whoever cannot see it. Goes after "A drawing:", so begin small
// A land places a page with `page({ id: 'page:nell-1' })` and needs nothing from here.

/** Pages nobody has written yet, so that every page of the list can already be found and read. */
const later = (from, to) =>
  Object.fromEntries(
    Array.from({ length: to - from + 1 }, (_, n) => [
      from + n,
      { text: 'Words for ' + (from + n) + '.' },
    ]),
  )

export const nell = journal('nell', {
  title: 'Mended',
  look: hands.nell,
  pages: {
    1: {
      text: 'Words for 1. What was mended, with what, and what it said.',
      art: (pen, w, h) =>
        pen
          .arrow(8, h - 8, w - 12, 10)
          .use('second')
          .box(w / 2 - 10, 8, 20, 20),
      tall: 40,
      shows: 'an arrow past a box',
    },
    2: {
      text: 'Words for 2. It said: creak. Said it back.',
      art: (pen, w, h) =>
        pen
          .water(6, h - 6, w - 12)
          .use('second')
          .house(w / 2, h - 10, 20),
      tall: 40,
      shows: 'a house by the water',
    },
    ...later(3, 10),
  },
})

export const cal = journal('cal', {
  title: 'Times',
  look: hands.cal,
  pages: {
    1: {
      text: 'Words for 1. Dry, exact and kind.',
      art: (pen, w, h) => pen.clock(w / 2, h / 2, 16, 4, 5),
      tall: 40,
      shows: 'a clock, the hour after four filled in',
    },
    2: {
      text: 'Words for 2. The late train is on time.',
      art: (pen, w, h) =>
        pen
          .path([4, h - 6, w - 4, h - 6])
          .use('second')
          .box(20, h - 22, 26, 14),
      tall: 40,
      shows: 'one carriage on a line',
    },
    ...later(3, 8),
  },
})

export const kit = journal('kit', {
  title: 'Repairs',
  look: hands.kit,
  pages: {
    1: {
      text: 'Words for 1. Tenants: all in. Rent: shells.',
      art: (pen, w, h) =>
        pen
          .ring(w / 2, h / 2, 14, 9)
          .use('second')
          .dot(w / 2 - 4, h / 2, 2),
      tall: 34,
      shows: 'a shell with one eye',
    },
    2: {
      text: 'Words for 2. Spare parts for sale, none of them needed.',
      art: (pen, w, h) =>
        pen
          .box(10, 6, 18, h - 12)
          .use('second')
          .box(38, 12, 14, h - 18),
      tall: 34,
      shows: 'two boxes',
    },
    ...later(3, 8),
  },
})

export const crayon = journal('crayon', {
  look: hands.crayon,
  pages: {
    1: {
      text: 'WORDS FOR 1. I AM 7.',
      art: (pen, w, h) => pen.girl(24, h).use('second').crumb(56, h, 14),
      tall: 40,
      shows: 'a small girl and a square on legs',
    },
    2: {
      text: 'WORDS FOR 2. IT WAS HIGHER THAN IT LOOKS.',
      art: (pen, w, h) =>
        pen
          .tree(w / 2, h, h - 4)
          .use('second')
          .star(14, 8),
      tall: 46,
      shows: 'a tree as high as a star',
    },
    ...later(3, 8),
  },
})

export const visitors = journal('visitors', {
  title: 'Visitors',
  look: hands.visitors,
  pages: {
    1: {
      text: 'Words for 1.\nMany hands, one line each.\nParty of five, one with hat.',
      art: (pen, w, h) =>
        pen
          .dot(20, h / 2, 3)
          .dot(34, h / 2, 3)
          .dot(48, h / 2, 3),
      tall: 20,
      shows: 'three thumb prints',
    },
    2: {
      text: 'Words for 2.\nLovely view. Bring a coat.',
      art: (pen, w, h) => pen.path([6, h - 4, w / 2, 6, w - 6, h - 4]),
      tall: 26,
      shows: 'a hill',
    },
    ...later(3, 10),
  },
})

/** Notes that belong to no book. A land places them like any page: `page({ id: 'page:sol-1' })`. */
const loose = {
  'sol-1': { look: 'slate', leaves: ['Words for the first of two.'] },
  'sol-2': { look: 'slate', leaves: ['Words for the second of two.'] },
  'sleeper-letter': { look: 'letter', leaves: ['Words for a letter somebody left on a pillow.'] },
}
for (const [id, paper] of Object.entries(loose)) register({ id, ...paper })

const people = 'toma fen una mott ren hob osa ada bram ash ori calwyn luz sol arrow nell pim'

/** One letter for each person by name. `paperOf('letter:toma')` gives it once this file has arrived. */
export const letters = Object.fromEntries(
  people
    .split(' ')
    .map((who) => [
      who,
      register({ id: 'letter:' + who, look: 'letter', leaves: ['Words for a letter.'] }),
    ]),
)
