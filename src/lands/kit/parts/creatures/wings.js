import { pose, redraw, sided } from './art.js'

// The many small ones a flock is made of. Each has a drawing for sitting, pecking and looking up, and two or
// three for its wings.
const finch = {
  sit: [
    '.....KKK...',
    '....KVVVK..',
    '....KVwKGK.',
    '....KVooKK.',
    '..KKLLoooK.',
    '.KLLLYooCK.',
    'KBBLLLYCCK.',
    'KKKBBLCCK..',
    '...KKKKK...',
    '....R..R...',
  ],
  peck: [
    '...........',
    '...........',
    '.KKK.......',
    'KBBLKKK....',
    'KKBLLLLKK..',
    '..KBLLYVVK.',
    '...KCooVwK.',
    '....KKooKGK',
    '....R.KKKK.',
    '....R..R...',
  ],
  fly: [
    [
      '..KKK.......',
      '..KLLK..KK..',
      '..KBLLKKVVK.',
      'KK.KBLLVVKGK',
      'KBKKLLYooKK.',
      '.KBLLYoCK...',
      '..KKKKKK....',
    ],
    [
      '............',
      '........KK..',
      'KK....KKVVK.',
      'KBKKKKLLVKGK',
      '.KBLLLLYoKK.',
      '..KBBLKCK...',
      '..KBLKKK....',
      '...KK.......',
    ],
  ],
}
finch.up = redraw(finch.sit, 0, '......KGK..', '.....KVwK..', '....KVVVK..')
const swallow = {
  sit: [
    '......KKK.',
    '.....KnTnK',
    '.....KnKoK',
    '....KNnooK',
    '...KNTnwK.',
    '..KNnwwwK.',
    '.KNNKwwK..',
    'KNKNKKKK..',
    'KKNK......',
    '.KK.......',
  ],
  fly: [
    [
      '...KK.........',
      '...KNK........',
      '....KNKK......',
      'KKKKKNTnKKKK..',
      '.KNNNnTnnnKoK.',
      'KKKKwwwwnnooKK',
      'KNK.KKKKKKKK..',
      '.K............',
    ],
    [
      '..............',
      'KKK......KKK..',
      '.KNNKKKKKnTnK.',
      '..KNNnnTnnKoYK',
      'KKKKKNTnwwoK..',
      'KNNKKNnKKKK...',
      '.KKKNNK.......',
      '...KKK........',
    ],
  ],
}
swallow.peck = redraw(swallow.sit, 2, '.....KnnoK')
swallow.up = redraw(swallow.sit, 0, '......KKoK', '.....KnTnK', '.....KnKoK')
const gull = {
  sit: [
    '.........KKKK...',
    '........KwwwwK..',
    '........KwwKwKK.',
    '........KwwwwGGK',
    '.......KwwwwKKK.',
    '..KKKKKssswwK...',
    'KKgggssssgwwK...',
    'KNggggssgwwwK...',
    '.KKKNgggwwwK....',
    '....KKKwwwK.....',
    '......KGKG......',
    '......KG.KG.....',
  ],
  fly: [
    [
      '.KK.................',
      '.KNKK...............',
      '..KNgKK.....KKKK....',
      '...KgssKK..KwwwwK...',
      '....KgsssKKwwwKwKK..',
      '.KKKKgssswwwwwwwGGK.',
      'KwwwwwwwwwwwwwwKKK..',
      '.KKKKwwwwwwwKKK.....',
      '.....KKKKKKK........',
    ],
    [
      '....................',
      '............KKKK....',
      'KKKKKKKKKKKKwwwwK...',
      '.KNNgggssssswwKwKK..',
      '..KKKgggsssswwwwGGK.',
      'KwwwwKgsswwwwwwKKK..',
      '.KKKKKgsKwwwKKK.....',
      '.....KNKKKKK........',
      '.....KK.............',
    ],
  ],
}
gull.peck = redraw(gull.sit, 2, '........KwwwwKK.')
gull.up = redraw(gull.sit, 1, '........KwwwwKK.', '........KwwKwGGK', '........KwwwwKK.')
// Folded from an old ticket, with a hole punched where the eye should be.
const paper = {
  sit: [
    '........KKK.',
    '..KK...KCCCK',
    '.KsK..KCCKCK',
    '.KssKKCCCYKK',
    'KssCCKCCYK..',
    'KsCCCCKYYK..',
    '.KRCRCCKK...',
    '..KKKKKK....',
  ],
  fly: [
    [
      '...KKK......',
      '...KCCK.....',
      '....KCCKKKK.',
      'KKKKKCCCCCKK',
      '.KssCRCRCYYK',
      '..KKKKKKKKK.',
      '............',
    ],
    [
      '............',
      '............',
      'KKK....KKKK.',
      'KssKKKKCCCKK',
      '.KKsCRCRCYYK',
      '...KYYKKKKK.',
      '...KKK......',
    ],
  ],
}
paper.peck = paper.sit
paper.up = redraw(paper.sit, 0, '........KKKK', '..KK...KCCCK')
const colors = { n: '#4a5fa0', N: '#262a4c', T: '#83a8dd', o: '#e17c50' }

const drawn = (rows, foot, more = {}) => {
  const set = (one) => pose(one, { foot, colors: { ...colors, ...more } })
  return {
    sit: set(rows.sit),
    peck: set(rows.peck),
    up: set(rows.up),
    fly: rows.fly.map((one) => pose(one, { colors: { ...colors, ...more } })),
  }
}
const birds = (rows, foot, more) => {
  const show = drawn(rows, foot, more)
  return (it, b, w, n, x, y, dir, frame) => {
    if (frame === 'fly') {
      const beat = w.reduced ? 1 : Math.floor(it.clock * it.wings.beat + n * 0.37) % 2
      return show.fly[beat](b, x, y + 3, dir, it.dye)
    }
    show[frame === 'shut' ? 'sit' : frame](b, x, y, dir, it.dye)
  }
}

// How far a moth has its wings open, from a line to the full picture, in three sizes.
function moth(size) {
  return (it, b, w, n, x, y, dir, frame) => {
    const d = sided(b, x, y, 1)
    const pale = it.dye?.Y ?? (n % 3 ? '#c5b6b1' : '#ffcc87')
    const deep = it.dye?.R ?? (n % 4 ? '#a97a78' : '#98544e')
    const shut = frame === 'shut' || (frame === 'fly' && !w.reduced && Math.floor(it.clock * 11 + n) % 2)
    const s = size + 1
    // On a lamp they lie over each other like shingles, and little is seen of each.
    if (frame === 'sit' && it.rest === 'coat') {
      const lean = n % 3 ? 0 : 1
      d('#11172f', -s, 0, 2 * s, size + 1)
      d(deep, -s, -1, 2 * s, size)
      d('#603449', lean, -1, 1, size)
      return d(pale, n % 2 ? -s : 1, -1, size, 1)
    }
    if (shut) {
      d('#11172f', -1, -s - 1, 3, s + 2)
      return d(pale, 0, -s, 1, s)
    }
    d('#11172f', -s - 2, -size - 1, 2 * s + 5, size + 1)
    d('#11172f', -s, 0, 2 * s + 1, size)
    d(deep, -s - 1, -1, 2 * s + 3, 1)
    if (size > 1) d(deep, -s + 1, 0, 2 * s - 1, size - 1)
    d(pale, -s - 1, -size, s, size)
    d(pale, 2, -size, s, size)
    if (size > 2) for (const u of [-3, 3]) d('#603449', u, -2)
    d('#603449', 0, -size, 1, size + 1)
  }
}

function bee(it, b, w, n, x, y, dir) {
  const d = sided(b, x, y, dir)
  d('#11172f', -2, -2, 5, 4)
  d('#efa855', -1, -1, 3, 2)
  d('#11172f', 0, -1, 1, 2)
  d('#ffcc87', 1, -1)
  if (w.reduced || Math.floor(it.clock * 9 + n) % 2) d('#dff7ee', -1, -3, 2, 1)
  else d('#dff7ee', -2, -2, 1, 1)
}

// Five pixels of light with a thread of mist below it.
function light(it, b, w, n, x, y) {
  const d = sided(b, x, y, 1)
  const lit = it.awe > 0 || w.reduced || Math.sin(it.clock * 1.6 + n * 1.9) > -0.7
  const [glow, core, mist] = [it.dye?.G ?? '#dff2d2', it.dye?.C ?? '#fff3bb', it.dye?.M ?? '#8fc7b4']
  if (lit) {
    d(glow + '44', -3, -2, 7, 5)
    d(glow + '44', -2, -3, 5, 7)
  }
  d(lit ? glow : mist, -1, -1, 3, 3)
  if (lit) d(core, 0, -1, 1, 3)
  if (lit) d(core, -1, 0, 3, 1)
  d(mist + '88', n % 2 ? 0 : -1, 3, 2, 1)
  d(mist + '55', n % 2 ? -1 : 0, 5, 1, 1)
}

/**
 * What flies in a flock. `gap` is the room each one takes on a bough, `speed` in pixels a second, `beat` how
 * often its wings change, `rest` how it sits by itself, `says` the sound of one of them.
 */
export const wings = {
  finch: {
    draw: birds(finch, 5),
    gap: 13,
    speed: 190,
    beat: 13,
    says: 'bird',
    takes: 'wings',
    weighs: 0.375,
  },
  sparrow: {
    draw: birds(finch, 5, { V: '#98544e', o: '#c5b6b1', L: '#bf7161', C: '#fff5d9' }),
    gap: 13,
    speed: 180,
    beat: 13,
    says: 'bird',
    takes: 'wings',
    weighs: 0.375,
  },
  starling: {
    draw: birds(finch, 5, {
      V: '#30546a',
      o: '#555073',
      L: '#3a3656',
      Y: '#c5b6b1',
      C: '#857d96',
      B: '#22243f',
    }),
    gap: 12,
    speed: 220,
    beat: 14,
    says: 'starling',
    takes: 'wings',
    weighs: 0.375,
  },
  swallow: {
    draw: birds(swallow, 6),
    gap: 13,
    speed: 260,
    beat: 7,
    says: 'swallow',
    takes: 'wings',
    weighs: 0.25,
  },
  gull: {
    draw: birds(gull, 8),
    gap: 20,
    speed: 150,
    beat: 4,
    says: 'gull',
    takes: 'wings',
    weighs: 0.6,
  },
  paper: {
    draw: birds(paper, 6),
    gap: 14,
    speed: 130,
    beat: 5,
    says: null,
    takes: 'rustle',
    weighs: 0.05,
  },
  moth: { draw: moth(2), rest: 'coat', gap: 7, speed: 150, beat: 11, weighs: 0 },
  mite: { draw: moth(1), rest: 'coat', gap: 5, speed: 130, beat: 11, weighs: 0 },
  hawkmoth: { draw: moth(3), rest: 'coat', gap: 10, speed: 170, beat: 11, weighs: 0 },
  bee: { draw: bee, rest: 'cloud', gap: 6, speed: 170, beat: 9, hum: 'bees', weighs: 0 },
  light: { draw: light, rest: 'cloud', gap: 16, speed: 110, beat: 0, shine: 40, weighs: 0 },
}
