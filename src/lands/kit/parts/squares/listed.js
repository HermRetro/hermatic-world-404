// The squares everybody knows by name are no business of the kit: whoever makes the world hands them in, as
// `w.squares = { loose, great }`, each by its id.

/** What the world says about one of its squares: `listed(w, 'loose', 'marsh-2')`. */
export function listed(w, size, art) {
  const one = w.squares?.[size][art]
  if (!one) throw Error('There is no ' + size + ' square ' + art + ' among those of this world')
  return one
}

/** The drawing on a loose square of the world, or nothing for one that is only of a kind. */
export const pictureOf = (w, face) => w.squares?.loose[face]?.picture

/** Lets a thing take over what the list says, except for what its land has said itself. */
export function complete(it, known) {
  for (const [name, value] of Object.entries(known)) if (!(name in it)) it[name] = value
}
