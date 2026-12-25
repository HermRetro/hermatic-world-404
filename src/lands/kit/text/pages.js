// Everything on paper that she can keep, by the name a save knows it by: `page:nell-1`, `letter:toma`.
// A paper is known from the moment its land is read, or once the books of the world have been fetched.
const pages = new Map()
const journals = new Map()

const mark = 'page:'

/** The paper each of the five writers used, so that a leaf looks right before anybody has fetched its words. */
const hands = {
  nell: 'ledger',
  cal: 'notice',
  kit: 'torn',
  crayon: 'child',
  visitors: 'letter',
}

/** The name a paper has in the save. `glove` is short for `page:glove`. */
export const nameOf = (id) => (id.includes(':') ? id : mark + id)

/** What a page of the books is written on, by its id: `page:nell-7` on a sheet of the ledger. */
export const handOf = (id) => hands[nameOf(id).slice(mark.length).split('-')[0]] ?? 'letter'

/** Makes a paper known by its id, so that her book can show it again later. */
export function register(paper) {
  if (paper.id) paper.id = nameOf(paper.id)
  if (Array.isArray(paper.leaves))
    for (const leaf of paper.leaves)
      if (leaf?.art && !leaf.shows)
        throw Error((paper.id ?? paper.title) + ' has a drawing, and `shows` does not say of what')
  if (paper.id) pages.set(paper.id, paper)
  return paper
}

const written = (leaf) => (typeof leaf === 'function' ? leaf : [leaf].flat())

/**
 * A book whose pages lie about one by one. Returns its pages by their names, to be given to `note`.
 *
 *     export const daybook = journal('daybook', {
 *       title: 'Day Book',
 *       look: 'torn',
 *       pages: { cabin: { text: 'Jobs. Fire: lit.' }, cellar: { text: '…', art, shows: '…' } },
 *     })
 *     things: { n: note(daybook.cabin) }
 *
 * She has `page:daybook-cabin` then. A page is a leaf (`{ title, text, by, art, tall, shows }`) or a list of
 * leaves, or `(w) => leaves` for one that somebody goes on writing on. The five books of the world stand in
 * `src/lands/books/`.
 */
export function journal(id, { title = '', look = 'letter', pages: leaves }) {
  const made = {}
  for (const [name, leaf] of Object.entries(leaves))
    made[name] = register({ id: id + '-' + name, of: id, title, look, leaves: written(leaf) })
  journals.set(id, { id, title, look, pages: Object.values(made) })
  return made
}

/**
 * Puts drawings to the words they belong to, by the same names. Words stand in `texts.js`, what is drawn
 * beside them in `drawings.js`: `{ plums: { tall: 60, art(pen, width, tall) { … } } }`.
 */
export const drawn = (papers, drawings) =>
  Object.fromEntries(
    Object.entries(papers).map(([name, paper]) => [name, { ...paper, ...drawings[name] }]),
  )

/** A paper by its id, or null while nobody has fetched it. */
export const paperOf = (id) => pages.get(nameOf(id)) ?? null

/**
 * Says that the books of the world will soon be needed. Whoever loads the lands looks at `w.wanted` and
 * fetches them.
 */
export const wantBooks = (w) => w.wanted.add('books')

/** Puts a paper into her book for good. */
export const collect = (w, paper) => paper.id && w.found.add(nameOf(paper.id))

/** Whether she has a page, by its id. */
export const has = (w, id) => w.found.has(nameOf(id))

/** Every paper she has, in the order she found them. Each can be given to `w.read`. */
export const collected = (w) => [...w.found].flatMap((name) => pages.get(name) ?? [])

/** The journals she has at least one page of: `{ id, title, look, pages }`, with null for a page not found. */
export const shelf = (w) =>
  [...journals.values()]
    .map((book) => ({ ...book, pages: book.pages.map((page) => (has(w, page.id) ? page : null)) }))
    .filter((book) => book.pages.some(Boolean))
