// Which papers there are and where each one lies, so that her book can name those whose land is not
// here. Their words stand in `books/`. A land that adds a loose note of its own writes it down here; its
// text and picture stay with the land.
export const books = {
  nell: "Nell's Mending Ledger",
  cal: "Cal's Timetable",
  kit: "Kit's Repairs",
  crayon: 'Crayon Drawings',
  visitors: "The Visitors' Book",
}
const loose = {
  'sol-1': "Sol's Note",
  'sol-2': "Sol's Other Note",
  'sleeper-letter': 'A Letter with Hills',
}
const lying = {
  burrows: 'nell-1 crayon-1',
  waterworks: 'nell-2 kit-1',
  undercroft: 'nell-3 cal-6 crayon-3',
  canopy: 'nell-4 kit-4 crayon-2',
  harbour: 'nell-5 cal-4 kit-3',
  clockwork: 'nell-6 visitors-4',
  marsh: 'nell-7 kit-2 visitors-1',
  edge: 'nell-8 cal-5 visitors-2',
  sleeper: 'nell-9 cal-1 cal-2 cal-3 sleeper-letter',
  mines: 'nell-10 kit-5 visitors-3',
  overflow: 'cal-7 kit-7 visitors-5',
  still: 'cal-8',
  underside: 'kit-6',
  seam: 'kit-8',
  thumbnail: 'crayon-4 crayon-5 visitors-9',
  unfinished: 'crayon-6 visitors-8',
  samehill: 'crayon-7 visitors-6',
  deadair: 'visitors-7 sol-1 sol-2',
  blank: 'crayon-8 visitors-10',
}

function paper(id, land) {
  if (loose[id]) return { id, land, title: loose[id], book: null, n: null }
  const [book, n] = id.split('-')
  return { id, land, title: books[book], book, n: Number(n) }
}

/** Every paper of the world: `{ id, land, title, book, n }`. Only pages of a book have `book` and `n`. */
export const papers = Object.entries(lying).flatMap(([land, ids]) =>
  ids.split(' ').map((id) => paper(id, land)),
)

const byId = new Map(papers.map((one) => [one.id, one]))
const mark = 'page:'

/**
 * What to call each paper she has, in the order she found them, whether its land is here or not. One that
 * is in no list has no title; whoever shows it finds a word for it.
 */
export const papersOf = (w) =>
  [...w.found]
    .filter((name) => name.startsWith(mark))
    .map((name) => name.slice(mark.length))
    .map((id) => byId.get(id) ?? { id, land: null, title: null, book: null, n: null })
