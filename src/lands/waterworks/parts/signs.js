// The four signs that stand for the four waters, everywhere in the house the same: a tub, an arch, a ring and
// a window.
const drawn = {
  b: ['.........', 'k.......k', 'k.......k', 'kkkkkkkkk', '.kkkkkkk.', '..kkkkk..', '..k...k..'],
  n: ['..kkkkk..', '.kkkkkkk.', 'kkk...kkk', 'kk.....kk', 'kk.....kk', 'kk.....kk', 'kk.....kk'],
  w: ['..kkkkk..', '.kk...kk.', 'kk.....kk', 'kk.....kk', 'kk.....kk', '.kk...kk.', '..kkkkk..'],
  t: ['kkkkkkkkk', 'k...k...k', 'k...k...k', 'kkkkkkkkk', 'k...k...k', 'k...k...k', 'kkkkkkkkk'],
}

/** Draws the sign of a vessel, nine by seven, from its left upper corner. */
export function sign({ d }, vessel, x, y, tone = '#ffcc87') {
  for (const [v, row] of drawn[vessel].entries())
    for (let u = 0; u < row.length; u++) if (row[u] === 'k') d(tone, x + u, y + v)
}
