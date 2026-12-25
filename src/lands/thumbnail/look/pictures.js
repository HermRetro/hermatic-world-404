import { speck } from '../../kit/paint/raster.js'

// Pictures in dots. On the walls somebody laid them out of small tiles; in the rock nobody did, there the
// bottles and bricks just lie like that. One dot is one block, so they are seen best where it is dark.

/**
 * On the walls. `at` is the block of the first dot, the letters are tones: `a` hardly shows, `d` shows best.
 * What stands before a picture hides a part of it, and that is meant.
 */
const walls = {
  // The mill, and the hole in its foot is where the great square stands.
  hall: {
    tones: { a: '#3a3462', b: '#4a4177', c: '#5d5189', d: '#7467a0' },
    pictures: [
      {
        at: [44, 22],
        rows: [
          'd.........d',
          'cd.......dc',
          '.cd.....dc.',
          '..cd...dc..',
          '...cd.dc...',
          '.....d.....',
          '...dc.cd...',
          '..dc.b.cd..',
          '.dc.bbb.cd.',
          'dc..bbb..cd',
          'd...bab...d',
          '...bbabb...',
          '...bbbbb...',
          '...bbabb...',
          '..bbbabbb..',
        ],
      },
      // Lamps on poles, all the way along the tunnel.
      ...[29, 33, 37, 41].map((col) => ({ at: [col, 29], rows: ['d', 'b'] })),
    ],
  },
  gallery: {
    tones: { a: '#3a4760', b: '#475570', c: '#56657c', d: '#74838e' },
    pictures: [{ at: [48, 17], rows: ['bb..d.d..bb', 'bcbb.d.bbcb', '.bcdbdbdcb.', '..bb.d.bb..'] }],
  },
  porch: {
    tones: { a: '#463960', b: '#574771', c: '#6d5a84', d: '#86709a' },
    pictures: [
      // A boot.
      { at: [80, 22], rows: ['.cd..', '.cc..', '.ccbb', '.dddd'] },
      // A house with a light on.
      { at: [87, 22], rows: ['..d.', '.bcb', 'bbdb', 'bbbb'] },
    ],
  },
  album: {
    tones: { a: '#4d3a55', b: '#64486a', c: '#7d6b58', d: '#c0a986' },
    pictures: [
      // The hill, and on it somebody very small.
      { at: [63, 17], rows: ['..d..', '..c..', '.ccc.', 'ccccc'] },
      { at: [70, 17], rows: ['bb', 'bb', 'bb', 'aa'] },
    ],
  },
}

/** In the rock: `b` bottles, `w` bricks, `m` moon stones, `r` roots, `s` springs, `f` frames, `o` boots. */
const rock = [
  // A whale under the jetty. The fire burns on its back.
  {
    at: [97, 28],
    rows: [
      'b.b............',
      '.b....bbbbbb...',
      '.bb.bbbbbbbbbb.',
      '..bbbbbbbbbmbbb',
      '...bbbbbbbbbbbb',
      '....bbsbsbsbb..',
    ],
  },
  // A kettle under the porch.
  {
    at: [87, 28],
    rows: ['...ww...', '...ff...', '.wwwwww.w', 'wwwwwwwww', 'wwwwwwww.', 'wwwwwww..', '.wwwww...'],
  },
  // A snail under the tunnel.
  {
    at: [31, 32],
    rows: ['m.m..wwww...', 's.s.wwffww..', 'ss.wwfwwfww.', '.sswwfffwww.', '..sssssssss.'],
  },
  // A lantern under the glass, and a moth over the gallery.
  { at: [37, 21], rows: ['..f..', '.fff.', '.fmf.', '.fmf.', 'fffff'] },
  { at: [55, 13], rows: ['r.....', 'rrm...', '.rrrr.', '..r.rr'] },
]

const blues = ['#1c4766', '#1f5470', '#1a3a5e', '#24607a', '#2c4f78']

function laid(pictures, width) {
  const dots = new Map()
  for (const { at, rows } of pictures)
    for (const [r, row] of rows.entries())
      for (const [c, sign] of [...row].entries())
        if (sign !== '.') dots.set((at[1] + r) * width + at[0] + c, sign)
  return dots
}
const width = 120
const inRock = laid(rock, width)

/** The letter of a dot that belongs to a picture in the rock. */
export const rockDot = (col, row) => inRock.get(row * width + col)

/** What is on a wall by its name: `(col, row, gap) => colour`, nothing where the wall is bare. */
export function wallDots(name) {
  // Four hundred bottles from far away: every blue there is, only not beside the rock.
  if (name === 'cellar')
    return (col, row, gap) =>
      gap > 12 && speck(col, row, 79) > 0.25
        ? blues[Math.floor(speck(col, row, 80) * blues.length)]
        : undefined
  if (name === 'house') return (col, row) => (row === 26 || row === 27 ? '#43273f' : undefined)
  const own = walls[name]
  if (!own) return () => undefined
  const dots = laid(own.pictures, width)
  return (col, row) => own.tones[dots.get(row * width + col)]
}
