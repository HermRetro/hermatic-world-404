// Everything on paper that she can keep. A page is known by its id from the
// moment its land is read, and `page:<id>` in a save says that she has it.
const pages = new Map()
const journals = new Map()

const mark = 'page:'

/** Makes a paper known by its id, so that her book can show it again later. */
export function register(paper) {
  if (paper.id) pages.set(paper.id, paper)
  return paper
}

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
 * A page is a leaf (`{ title, text, by, art, tall, shows }`) or a list of leaves. Keep it in a small file of
 * its own if her book should list it before the land around it has been loaded.
 */
export function journal(id, { title, look = 'letter', pages: leaves }) {
  const made = {}
  for (const [name, leaf] of Object.entries(leaves))
    made[name] = register({ id: id + '/' + name, of: id, title, look, leaves: [leaf].flat() })
  journals.set(id, { id, title, look, pages: Object.values(made) })
  return made
}

/** Puts a paper into her book for good. */
export const collect = (w, paper) => paper.id && w.found.add(mark + paper.id)

/** Whether she has a page, by its id. */
export const has = (w, id) => w.found.has(mark + id)

/** A paper by its id, once the land it lies in has been read. */
export const paperOf = (id) => pages.get(id)

/** Every page she has, in the order she found them. Each can be given to `w.read`. */
export const collected = (w) =>
  [...w.found].flatMap((name) => (name.startsWith(mark) && pages.get(name.slice(mark.length))) || [])

/** The journals she has at least one page of: `{ id, title, look, pages }`, with null for a page not found. */
export const shelf = (w) =>
  [...journals.values()]
    .map((book) => ({ ...book, pages: book.pages.map((page) => (has(w, page.id) ? page : null)) }))
    .filter((book) => book.pages.some(Boolean))
