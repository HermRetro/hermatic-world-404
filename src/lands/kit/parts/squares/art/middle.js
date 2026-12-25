import { ink, violet, rose, red, peach, cream } from '../../../../../art/brush.js'
import { bark } from './deep.js'
import { print, dots } from './print.js'

// Pieces cut out of the clockwork, the marsh, the harbour and the edge.
export const middle = {
  'clockwork-1'({ d, disk, line }) {
    d('#5f4a48', 0, 0, 16, 16)
    disk('#f3ecd6', 1, 17, 17.4)
    disk('#c9b89a', 1, 17, 15.4)
    disk('#f3ecd6', 1, 17, 14.4)
    d('#fffdf2', 0, 4, 6, 1)
    // The left half of a five.
    d('#1f1c30', 5, 5, 6, 2)
    line('#1f1c30', 7, 6, 13, 16, 3)
    dots(d, '#1f1c30', 1, 1, 1, 2, 6, 2, 10, 4)
  },
  'clockwork-2'({ d, disk }) {
    d('#c08340', 0, 0, 16, 16)
    d('#ffd98a', 0, 0, 16, 1)
    d('#ffd98a', 0, 0, 1, 16)
    d('#7d4c34', 0, 14, 16, 2)
    d('#7d4c34', 14, 0, 2, 16)
    // Brushed, with the light sliding over it.
    for (let i = 0; i < 12; i++) d(i % 5 < 2 ? '#e2a85a' : '#d1954b', 1 + i, 12 - i, 2, 1)
    d('#e2a85a', 2, 5, 3, 1)
    d('#a86c38', 9, 12, 4, 1)
    disk('#5a3430', 8, 8, 4.4)
    disk('#e2a85a', 7, 7, 3.4)
    d('#fff3bb', 5, 5, 3, 2)
    d('#a86c38', 8, 9, 2, 1)
  },
  'clockwork-3'({ d, disk, line }) {
    d('#6a2f58', 0, 0, 16, 16)
    // Padding drawn in towards the button.
    for (const [x, y] of [
      [0, 0],
      [15, 0],
      [0, 15],
      [15, 15],
    ])
      line('#3f1b3c', x, y, 7, 7, 2)
    for (const [x, y] of [
      [7, 1],
      [2, 6],
      [13, 7],
      [7, 13],
    ]) {
      disk('#8c4470', x, y, 2.4)
      d('#b5628c', x - 1, y - 1, 2, 1)
    }
    disk('#3f1b3c', 8, 8, 4.4)
    disk('#c08340', 8, 8, 3.4)
    disk('#ffcf6d', 7, 7, 2.4)
    d(cream, 6, 6, 2, 1)
    dots(d, '#7d4c34', 8, 8, 9, 9)
  },
  'clockwork-4'({ d, disk }) {
    d('#c9bfae', 0, 0, 16, 16)
    d('#fffdf2', 0, 0, 16, 14)
    disk('#c9bfae', -6, 20, 14.4)
    disk('#fffdf2', -6, 20, 13.4)
    d('#1f1c30', 4, 2, 9, 3)
    d('#1f1c30', 4, 5, 1, 1)
    print(
      d,
      { o: '#1f1c30' },
      ['...ooo', '..ooo.', '..ooo.', '.ooo..', '.ooo..', 'ooo...', 'ooo...', 'ooo...'],
      7,
      5,
    )
    dots(d, '#1f1c30', 1, 1, 1, 2, 2, 1)
    // Where the enamel has chipped the iron shows.
    dots(d, '#7d4c34', 14, 12, 15, 12, 15, 13, 14, 13, 15, 14)
  },
  'marsh-1'({ d }) {
    d('#8c6c5b', 0, 0, 16, 16)
    d('#b8937a', 0, 0, 16, 1)
    d('#4d3a3f', 0, 15, 16, 1)
    for (const [x, y, w] of [
      [0, 3, 5],
      [11, 2, 5],
      [0, 13, 6],
      [12, 11, 4],
    ])
      d('#6f5349', x, y, w, 1)
    // Four toes, skin between them, and still wet.
    print(
      d,
      { o: '#1f3040', w: '#3a5663', l: '#a5f3ee' },
      [
        '...lo...lo...',
        '...oo...oo...',
        'lo..o...o..lo',
        'oo..ow.wo..oo',
        '..o.owwwo.o..',
        '..owwwwwwwo..',
        '...owwwwwo...',
        '....olwwo....',
        '....oowoo....',
        '.....ooo.....',
      ],
      1,
      3,
    )
    dots(d, '#a5f3ee', 14, 13, 3, 14)
  },
  'marsh-2'({ d }) {
    d('#0b1230', 0, 0, 16, 16)
    d('#131d42', 0, 5, 16, 5)
    d('#1b2a50', 0, 10, 16, 6)
    // One light over the water, and its long reflection.
    d('#5f4a48', 6, 1, 4, 5)
    d('#ffcf6d', 7, 1, 2, 4)
    d('#fffdf2', 7, 2, 2, 2)
    dots(d, '#ffb45c', 5, 3, 10, 3)
    for (const [y, w] of [
      [7, 2],
      [8, 4],
      [10, 5],
      [11, 2],
      [13, 7],
      [15, 4],
    ])
      d(y % 2 ? '#ffb45c' : '#ffe2a0', 8 - (w >> 1), y, w, 1)
    d('#33507f', 0, 9, 3, 1)
    d('#33507f', 12, 12, 4, 1)
    d('#33507f', 1, 14, 2, 1)
  },
  'marsh-3'({ d }) {
    // What far away hills are made of when nobody is near.
    d('#8ea36a', 0, 0, 8, 8)
    d('#57794f', 8, 0, 8, 8)
    d(rose, 0, 8, 8, 8)
    d(violet, 8, 8, 8, 8)
    for (const [x, y, tone] of [
      [0, 0, '#c3cf86'],
      [8, 0, '#7f9b5c'],
      [0, 8, peach],
      [8, 8, '#81799b'],
    ])
      d(tone, x, y, 8, 1)
  },
  'marsh-4'(b) {
    bark(b)
    b.disk('#94505a', 15, 8, 8.4, 7.4)
    b.disk('#402d41', 15, 8, 7.4, 6.4)
    b.disk('#874755', 15, 8, 6.4, 5.4)
    b.disk(ink, 15, 8, 5.4, 4.4)
    b.d('#ffcc87', 8, 4, 2, 1)
    b.d('#ffcc87', 7, 6, 1, 2)
  },
  'harbour-1'({ d }) {
    d('#5c6a7d', 0, 0, 16, 16)
    for (const x of [1, 14]) {
      d('#2b3550', x, 0, 1, 16)
      d('#8c9cab', x + 1, 0, 1, 16)
    }
    d('#4c586e', 4, 0, 1, 16)
    dots(d, '#2b3550', 3, 2, 12, 13, 13, 13, 3, 13)
    // A rope comes down, is whipped with twine and frays.
    d(ink, 5, 0, 7, 11)
    d('#d8b078', 6, 0, 5, 9)
    d('#fff0c4', 6, 0, 1, 9)
    for (const y of [-1, 2]) for (let n = 0; n < 5; n++) d('#8c6444', 6 + n, y + 4 - (n >> 1), 1, 1)
    d('#a45658', 5, 7, 7, 3)
    d('#d9847c', 5, 7, 6, 1)
    d('#7c2f45', 5, 9, 7, 1)
    for (const [x, y, h] of [
      [3, 13, 2],
      [4, 11, 3],
      [5, 10, 2],
      [6, 11, 5],
      [8, 10, 5],
      [10, 11, 4],
      [11, 10, 2],
      [12, 11, 3],
      [13, 13, 3],
    ]) {
      d(ink, x + 1, y, 1, h)
      d(x % 4 ? '#d8b078' : '#fff0c4', x, y, 1, h)
    }
  },
  'harbour-2'({ d }) {
    d('#6fb1dc', 0, 0, 16, 16)
    d('#8cc8e8', 0, 7, 16, 9)
    d('#b4dff0', 0, 12, 16, 4)
    d('#e8f7f8', 0, 14, 6, 2)
    d('#e8f7f8', 1, 13, 3, 1)
    d('#e8f7f8', 12, 15, 4, 1)
    print(
      d,
      { w: '#fffdf2', s: '#a9b7c8', k: '#1f2a50', y: '#f39a4e' },
      [
        '.kk..........kk.',
        'kwww........wwwk',
        '..wwww....wwww..',
        '...swwwwwwwws...',
        '.....swwwwws....',
        '..swwwwwwwwkwy..',
        '....sswwwwww....',
        '.......sss......',
      ],
      0,
      2,
    )
  },
  'harbour-3'({ d }) {
    d('#55565e', 0, 0, 16, 16)
    // It fell here as snow, and still cannot keep still.
    const tones = ['#33343c', '#7b7c84', '#a9aab0', '#d8d8d8', '#1f2028']
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        const n = (x * 73 + y * 151 + x * y * 37 + ((x * x) % 11) * y) % 17
        if (n < 9) d(tones[n % 5], x, y, n % 4 === 1 ? 2 : 1, 1)
      }
    d('#d8d8d8', 0, 12, 16, 4)
    d('#f0f0ee', 2, 11, 8, 1)
    for (const x of [1, 6, 9, 13]) d('#a9aab0', x, 14, 2, 1)
    dots(d, '#7b7c84', 4, 13, 11, 12, 15, 15, 8, 15)
  },
  'harbour-4'({ d }) {
    d('#d95f63', 0, 0, 16, 16)
    d('#f78678', 0, 0, 4, 16)
    d('#f78678', 12, 0, 2, 16)
    d(red, 8, 0, 2, 16)
    d(red, 15, 0, 1, 16)
    d('#ffa481', 0, 0, 16, 1)
    for (let j = 0; j < 6; j++) d('#7c2f45', 7 - j, 3 + j, 2 * j + 2, 11 - 2 * j)
    for (let j = 0; j < 5; j++) d('#fff3d4', 7 - j, 4 + j, 2 * j + 2, 9 - 2 * j)
    d('#d9b8a0', 8, 11, 2, 1)
    d('#d9b8a0', 9, 10, 2, 1)
    d('#d9b8a0', 10, 9, 2, 1)
  },
  'edge-1'({ d }) {
    d('#33202f', 0, 0, 16, 16)
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 3; i++) {
        const [x, y] = [i * 8 - (j % 2 ? 4 : 0), j * 4]
        d((i + j) % 3 ? '#8a4a45' : '#74403f', x, y, 7, 3)
        d('#b56a55', x, y, 7, 1)
      }
    // Oil runs slowly.
    d('#c98a2e', 8, 0, 1, 7)
    print(
      d,
      { o: '#5a3420', a: '#e59a2c', l: '#ffd36e', w: '#fffdf2' },
      [
        '...o...',
        '..oao..',
        '..oao..',
        '.oalao.',
        'oalwaao',
        'oalaaao',
        'oalaaao',
        '.oaaao.',
        '..ooo..',
      ],
      5,
      5,
    )
  },
  'edge-2'({ d, disk }) {
    // Looking into the end of a stovepipe.
    d('#1d191f', 0, 0, 16, 16)
    disk('#0d0b10', 8, 8, 7.4)
    disk('#6d6364', 7, 7, 6.4)
    disk('#3a353c', 8, 8, 6.4)
    disk('#050409', 8, 8, 5.4)
    dots(d, '#a89c98', 3, 4, 4, 3, 5, 2, 6, 1)
    // What it has breathed out for years hangs from it in flakes.
    d('#0d0b10', 5, 13, 3, 3)
    d('#0d0b10', 10, 12, 4, 2)
    d('#0d0b10', 11, 14, 2, 1)
    dots(d, '#3a353c', 1, 14, 14, 2, 3, 12, 9, 15, 6, 14)
    dots(d, '#262229', 7, 6, 10, 9, 6, 10, 9, 5)
    dots(d, '#c4545c', 9, 10, 8, 11)
  },
  'edge-3'({ d, disk }) {
    d('#2f5597', 0, 0, 16, 16)
    d('#3b66aa', 0, 0, 16, 1)
    dots(d, '#3b66aa', 3, 4, 11, 3, 13, 12, 2, 13, 7, 14)
    // One stroke of a wing.
    disk('#f4f1e6', 16, 16, 13.4)
    disk('#2f5597', 16, 16, 11.4)
    d('#3b66aa', 10, 14, 1, 1)
  },
  'edge-4'({ d, disk }) {
    d('#3c7a70', 0, 0, 16, 16)
    d('#55998a', 0, 0, 12, 16)
    d('#8cc9ac', 0, 0, 16, 1)
    d('#8cc9ac', 1, 1, 2, 11)
    for (const [x, h] of [
      [5, 6],
      [9, 9],
      [13, 12],
    ])
      d('#b5dcc0', x, 1, 1, h)
    d('#1f4a4a', 0, 12, 16, 1)
    d('#2c6260', 0, 13, 16, 3)
    d('#8cc9ac', 0, 13, 16, 1)
    // Bare copper round the rivet, where the rain runs off.
    disk('#1f4a4a', 7, 6, 4.4)
    disk('#c47a4c', 7, 6, 3.4)
    disk('#e9a56c', 6, 5, 2.4)
    d(cream, 5, 4, 2, 1)
    d('#a85f42', 7, 10, 2, 4)
  },
}
