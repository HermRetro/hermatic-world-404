import { ink, plum, violet, rose, peach, cream } from '../../../../../art/brush.js'
import { print, dots } from './print.js'

// Pieces cut out of the burrows, the waterworks, the undercroft and the mines.

// Bark of the great trees on the old road.
export function bark({ d }, tones = ['#593044', '#402d41', '#874755', '#94505a']) {
  const [face, deep, light, rim] = tones
  d(face, 0, 0, 16, 16)
  for (const [x, w] of [
    [2, 1],
    [6, 2],
    [11, 1],
    [14, 2],
  ])
    d(deep, x, 0, w, 16)
  for (const [x, y, h] of [
    [0, 0, 9],
    [3, 5, 11],
    [8, 0, 7],
    [9, 9, 7],
    [12, 2, 12],
  ])
    d(light, x, y, 1, h)
  dots(d, rim, 0, 1, 0, 2, 3, 7, 3, 8, 8, 2, 12, 4, 12, 5, 9, 11)
  dots(d, ink, 6, 4, 6, 5, 6, 12, 14, 8, 14, 9, 2, 12)
}

// Tiles of the baths, two by two, with their joints.
function tiles({ d }) {
  d('#1d4a48', 0, 0, 16, 16)
  for (const [x, y] of [
    [0, 0],
    [8, 0],
    [0, 8],
    [8, 8],
  ]) {
    d('#357566', x, y, 7, 7)
    d('#5aa287', x, y, 7, 1)
    d('#5aa287', x, y, 1, 6)
    d('#2b6157', x + 1, y + 6, 6, 1)
  }
}

export const deep = {
  'burrows-1'({ d, disk }) {
    d('#5a2f3f', 0, 0, 16, 16)
    d('#7a4147', 0, 0, 16, 10)
    d('#96524c', 0, 0, 16, 5)
    d(rose, 0, 0, 16, 2)
    d(peach, 0, 0, 16, 1)
    for (const [x, y, w] of [
      [1, 5, 4],
      [11, 5, 3],
      [2, 10, 3],
      [12, 11, 4],
      [5, 14, 4],
    ])
      d('#6d3945', x, y, w, 1)
    dots(d, '#b3624f', 2, 3, 13, 3, 4, 8, 14, 8, 2, 13, 10, 14)
    disk('#3f2136', 8, 9, 4.4, 3.4)
    disk('#c9c2c4', 8, 8, 3.4, 2.4)
    d('#fffdf2', 6, 6, 4, 2)
    d('#8f8a9c', 7, 10, 4, 1)
  },
  'burrows-2'({ d, line }) {
    d('#7c2f45', 0, 0, 16, 16)
    // Two rows of cream among the red, every stitch a small v.
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 3; i++) {
        const [x, y] = [i * 5 + 1, j * 4 - 1]
        const [light, deep] = j === 1 ? ['#ffe2b0', '#d99f78'] : ['#d9695f', '#b04a54']
        for (let n = 0; n < 2; n++) {
          d(light, x + n, y + n, 1, 3)
          d(deep, x + 3 - n, y + n, 1, 3)
        }
      }
    // One stitch has let go, and its wool hangs out.
    d('#3a1730', 9, 8, 7, 8)
    line('#ffe2b0', 9, 8, 12, 11)
    dots(
      d,
      '#ffe2b0',
      13,
      12,
      14,
      12,
      15,
      11,
      15,
      10,
      14,
      9,
      13,
      9,
      12,
      10,
      11,
      12,
      11,
      13,
      12,
      14,
      13,
      15,
    )
  },
  'burrows-3'({ d, disk }) {
    d('#8d5270', 0, 0, 16, 16)
    d('#c96f6a', 0, 4, 16, 12)
    d('#f39a66', 0, 8, 16, 8)
    disk('#ffdc94', 8, 9, 5.4)
    d('#fff3c8', 5, 7, 7, 4)
    // Three leaves hang before it from one twig.
    d('#2b2a4d', 0, 1, 16, 1)
    const leaf = ['..s...', '.gss..', 'lggss.', 'lgggs.', '.lggs.', '..lg..', '...g..']
    const tones = { s: '#1d3445', g: '#2b6260', l: '#93d594' }
    print(d, tones, leaf, 0, 1)
    print(d, tones, leaf, 10, 1)
    print(d, tones, leaf, 5, 8)
    d('#2b2a4d', 7, 2, 1, 7)
  },
  'burrows-4'(b) {
    bark(b)
    // Wide at the tip, barred across, with a bare quill.
    print(
      b.d,
      { o: ink, w: '#fff3d4', b: '#7a4a48', s: '#d9b48c', q: '#fffdf2' },
      [
        '........ooo.',
        '......oobwwo',
        '.....owwbqwo',
        '....obwwqbwo',
        '...owbwqwbso',
        '..owwbqwwso.',
        '..obwqbwbo..',
        '.owbqwwbso..',
        '.owqwbwso...',
        '.obqsbso....',
        '..qsooo.....',
        '.qoo........',
        'q...........',
      ],
      3,
      1,
    )
  },
  'waterworks-1'(b) {
    tiles(b)
    // A breaking wave, as somebody drew it round the whole pool.
    print(
      b.d,
      { o: '#1d4a48', w: '#fffdf2', s: '#a5d8d0' },
      [
        '.....ooooo......',
        '...oowwwwwoo....',
        '..owwwwwwwwwo...',
        '.owwwwoooowwwo..',
        '.owwwo....oowo..',
        'owwwwo..oo..o...',
        'owwwo..owwo.....',
        'wwwwwo.owwwo...o',
        'wwwwwwoowwwwooow',
        'wwwwwwwwwwwwwwww',
        'ssswwwwwwwssswww',
        'ooossswwssooosss',
        '...ooosso...oooo',
      ],
      0,
      2,
    )
  },
  'waterworks-2'(b) {
    const { d, disk } = b
    tiles(b)
    disk(ink, 7, 7, 6.4)
    disk('#b87848', 7, 7, 5.4)
    disk('#ffb45c', 7, 7, 4.4)
    disk('#ffe2a0', 6, 6, 3.4)
    d('#fffdf2', 4, 4, 3, 2)
    d('#ffcf8c', 3, 4, 1, 3)
    d('#ffcf8c', 5, 2, 4, 1)
  },
  'waterworks-3'({ d }) {
    d('#f4f1e6', 0, 0, 16, 16)
    d('#141418', 3, 2, 13, 2)
    d('#141418', 3, 2, 2, 14)
    d('#141418', 6, 5, 10, 1)
    d('#141418', 6, 5, 1, 11)
    d('#141418', 6, 10, 10, 1)
    d('#141418', 12, 5, 1, 11)
    dots(d, '#141418', 8, 8, 9, 7, 14, 8, 15, 7, 8, 13, 9, 12)
  },
  'waterworks-4'({ d }) {
    print(
      d,
      {
        o: ink,
        p: '#33304f',
        v: violet,
        s: '#81799b',
        l: '#b3a9c2',
        w: '#a5f3ee',
        b: '#2f7f97',
        c: '#5fb7c6',
      },
      [
        'pvspvsppppsvpsvp',
        'vspvssllllssvpsv',
        'spvslllllllssvps',
        'pvsllsllllsllsvp',
        'vssooosllsooossv',
        'spslosollosolsps',
        'pvssllsllsllssvp',
        'vspslsllllslspsv',
        'spvssloooolssvps',
        'pvsslsooooslssvp',
        'vsslloooooollssv',
        'spsloobcwcoolsps',
        'pvsssobwcbosssvp',
        'vspvsocbwcosvpsv',
        'spvpvobcwbovpvps',
        'pvspvocwbcovpsvp',
      ],
    )
  },
  'undercroft-1'({ d }) {
    d('#3f2c48', 0, 0, 16, 16)
    d('#6b4a5c', 0, 0, 16, 1)
    d(ink, 1, 1, 14, 13)
    d('#ffb45c', 2, 2, 12, 11)
    d('#ffe2a0', 8, 2, 4, 7)
    d('#33507f', 2, 2, 6, 11)
    for (const x of [2, 5]) d('#5d86b8', x, 2, 1, 11)
    d('#233760', 7, 3, 1, 9)
    d('#233760', 2, 2, 12, 1)
    // The pot on the sill.
    d('#a24b42', 10, 10, 4, 3)
    d('#d4775c', 10, 10, 4, 1)
    d('#3c7a5c', 11, 7, 2, 3)
    d('#e9626a', 10, 5, 2, 2)
    d('#e9626a', 13, 6, 1, 2)
    d(cream, 11, 5, 1, 1)
    d(peach, 0, 14, 16, 1)
    d(ink, 0, 15, 16, 1)
  },
  'undercroft-2'({ d, line }) {
    d('#191934', 0, 0, 16, 16)
    for (const [x, y, w] of [
      [-1, 0, 5],
      [5, 0, 5],
      [11, 0, 6],
      [-2, 5, 5],
      [4, 5, 5],
      [10, 5, 5],
      [-1, 10, 6],
      [6, 10, 5],
      [12, 10, 5],
      [2, 15, 6],
      [9, 15, 6],
    ]) {
      d(plum, x + 1, y, w - 2, 4)
      d('#4a4668', x, y + 1, w, 2)
      d('#4a4668', x + 1, y, w - 2, 2)
      d('#8a83a0', x + 1, y, w - 3, 1)
    }
    line('#e9e4d4', 0, 12, 15, 3, 2)
    dots(d, '#fffdf2', 2, 11, 6, 9, 10, 6, 14, 4)
  },
  // The window the ruins have lost. Its cross falls on the ground as a sign.
  'undercroft-4'({ d }) {
    d('#764458', 0, 0, 16, 16)
    d(rose, 0, 0, 16, 1)
    d('#492f46', 0, 15, 16, 1)
    d(ink, 2, 2, 12, 12)
    d('#ffb45c', 3, 3, 10, 10)
    d('#ffe2a0', 3, 3, 5, 5)
    d('#ffcc87', 9, 3, 4, 5)
    d('#6d3945', 7, 3, 2, 10)
    d('#6d3945', 3, 7, 10, 2)
    d(peach, 1, 13, 14, 1)
  },
  'undercroft-3'({ d, line }) {
    d('#d26a3c', 0, 0, 16, 16)
    for (const [x, w, tone] of [
      [0, 2, '#a4463a'],
      [3, 2, '#f39a4e'],
      [5, 1, '#ffc77c'],
      [8, 2, '#a4463a'],
      [10, 1, '#7c2f3c'],
      [12, 2, '#f39a4e'],
      [14, 1, '#ffc77c'],
    ])
      d(tone, x, 0, w, 16)
    // The rope lies over the folds and pulls them in.
    line(ink, 0, 4, 15, 9, 4)
    line('#c89858', 0, 5, 15, 10, 2)
    for (let i = 0; i < 16; i += 3) d(cream, i, 5 + Math.round(i / 3), 2, 1)
    for (let i = 2; i < 16; i += 3) d('#7a5038', i, 6 + Math.round(i / 3), 1, 1)
  },
  'mines-1'({ d }) {
    d(ink, 0, 0, 16, 16)
    d('#242644', 0, 0, 7, 3)
    d('#1d213c', 9, 2, 7, 5)
    d('#242644', 1, 6, 4, 4)
    d('#242644', 12, 9, 4, 3)
    d(plum, 0, 0, 5, 1)
    d(plum, 10, 2, 5, 1)
    print(
      d,
      { o: '#4a1f48', d: '#a13e79', p: '#e572a4', l: '#ffb7cd', w: '#fff3f0' },
      [
        '....o...',
        '...owo..',
        '...owo..',
        '...olpo.',
        '..owlpo.',
        '..owlpo.',
        '..olppdo',
        '.owlppdo',
        '.owlppdo',
        '.olpppdo',
        'owlppddo',
        'owlppddo',
        'olppppdo',
        'olpppddo',
      ],
      4,
      2,
    )
  },
  'mines-2'({ d }) {
    d('#2a1d33', 0, 0, 16, 16)
    d('#8a5a3c', 0, 0, 16, 2)
    d('#e0a25a', 0, 0, 16, 1)
    d('#5f3a34', 0, 14, 16, 2)
    d('#c98a4a', 0, 14, 16, 1)
    // The glass, brighter at its rounded sides.
    d('#5a3440', 2, 2, 12, 12)
    d('#8e4f42', 4, 4, 8, 10)
    d('#7fa7a8', 1, 2, 1, 12)
    d('#7fa7a8', 14, 2, 1, 12)
    d('#d8f3ea', 3, 3, 1, 7)
    d('#d8f3ea', 12, 9, 1, 3)
    d(ink, 6, 11, 4, 3)
    d('#d8c8a0', 7, 10, 2, 2)
    d('#ed965b', 6, 5, 4, 5)
    d(peach, 7, 4, 2, 6)
    d(cream, 7, 7, 2, 3)
  },
  'mines-3'({ d }) {
    d('#3f6f86', 0, 0, 16, 16)
    for (let x = 0; x < 16; x += 8) d('#5a8fa0', x, 0, 4, 16)
    const drum = ['w...w', '.w.w.', 'yyyyy', 'rcrcr', 'rrcrr', 'yyyyy']
    const tones = { w: '#fffdf2', y: '#ffcf6d', r: '#b8404e', c: cream }
    print(d, tones, drum, 1, 1)
    print(d, tones, drum, 9, 9)
    dots(d, '#ffcf6d', 11, 3, 12, 4, 13, 3, 12, 2, 3, 11, 4, 12, 5, 11, 4, 10)
  },
  'mines-4'({ d, disk }) {
    d('#1a304c', 0, 0, 16, 16)
    d('#21465f', 0, 5, 16, 7)
    disk('#2a5d74', 4, 6, 4.4)
    // The mushroom, just as it stands along the path.
    d('#a7fff4', 1, 4, 7, 2)
    d('#a7fff4', 2, 3, 5, 1)
    d('#4db3c8', 1, 6, 7, 1)
    d('#93e3dc', 4, 6, 1, 6)
    d('#93e3dc', 0, 11, 16, 1)
    d('#478994', 0, 12, 16, 1)
    d(violet, 0, 13, 16, 1)
    d('#242644', 0, 14, 16, 2)
    // Only the rim of a coin has come along.
    disk('#a8554c', 17, 5, 5.4, 6.4)
    disk('#e9954c', 17, 5, 4.4, 5.4)
    disk('#ffcf6d', 17, 4, 3.4, 4.4)
    d(cream, 14, 2, 1, 4)
  },
}
