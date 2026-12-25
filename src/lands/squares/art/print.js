/** Paints rows of letters, one letter for a pixel. A point leaves what is there. */
export function print(d, tones, rows, x = 0, y = 0) {
  for (const [j, row] of rows.entries())
    for (const [i, sign] of [...row].entries()) if (sign !== '.') d(tones[sign], x + i, y + j)
}

/** Single pixels of one colour, written as `x, y, x, y, …`. */
export function dots(d, tone, ...places) {
  for (let i = 0; i < places.length; i += 2) d(tone, places[i], places[i + 1])
}
