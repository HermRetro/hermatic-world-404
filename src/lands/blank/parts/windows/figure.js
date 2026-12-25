// Whoever sits in a window, nine pixels tall: the one with the headphones, as somebody saw her from there.
const rows = {
  sit: [
    '..kkk..',
    '.kkkkk.',
    '.kkkkk.',
    '.wkwkw.',
    '..www..',
    '..kkk..',
    '.kwkkk.',
    '.kkkkk.',
    '..w.w..',
  ],
  up: [
    '..kkk..',
    '.kkkkk.',
    '.wkwkw.',
    '.kwwwk.',
    '..kkk..',
    '..kkk..',
    '.kwkkk.',
    '.kkkkk.',
    '..w.w..',
  ],
  side: [
    '..kkk..',
    '.kkkkk.',
    '.kkkww.',
    '.kkwkw.',
    '..kww..',
    '..kkk..',
    '.kkwkk.',
    '.kkkkk.',
    '..w.w..',
  ],
  stand: [
    '..kkk..',
    '.kkkkk.',
    '.kkkkk.',
    '.wkwkw.',
    '..www..',
    '..kkk..',
    '.wkkkw.',
    '..kkk..',
    '..k.k..',
  ],
  walk1: [
    '..kkk..',
    '.kkkkk.',
    '.kkkww.',
    '.kkwkw.',
    '..kww..',
    '..kkk..',
    '..kwk..',
    '..kkk..',
    '.k...k.',
  ],
  walk2: [
    '..kkk..',
    '.kkkkk.',
    '.kkkww.',
    '.kkwkw.',
    '..kww..',
    '..kkk..',
    '..wkk..',
    '..kkk..',
    '...k...',
  ],
}
const tones = { k: '#0b0f22', w: '#fffdf2' }
const rim = '#e9e4d4'

/** Draws her with her feet at (u, v). `way` 1 looks to the right. */
export function small(p, pose, u, v, way = 1) {
  const cut = rows[pose]
  const high = cut.length
  // One light row over her hair and beside it, or she would be lost before a dark cave.
  p.d(rim, u - 1, v - high - 1, 3, 1)
  for (const side of [-1, 1]) p.d(rim, u + side * 3, v - high + 1, 1, 4)
  for (const side of [-1, 1]) p.d(rim, u + side * 2, v - high, 1, 1)
  cut.forEach((row, n) =>
    [...row].forEach((one, i) => {
      if (tones[one]) p.d(tones[one], u + (i - 3) * way, v - high + n, 1, 1)
    }),
  )
}

/** The light she leaves behind when she has gone where hers pointed. */
export function left(p, u, v, breath) {
  p.d('#33203a', u - 2, v - 6, 5, 6)
  p.d('#ed965b', u - 1, v - 5, 3, 4)
  p.d(breath ? '#fff3bb' : '#ffcc87', u, v - 4, 1, 2)
  p.d('#33203a', u, v - 8, 1, 2)
}
