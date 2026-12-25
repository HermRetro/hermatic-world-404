import { ink, plum, violet, peach, cream } from '../../../../../art/brush.js'
import { bark } from './deep.js'
import { print, dots } from './print.js'

// Pieces cut out of the canopy, the night train and the old road.
export const high = {
  'canopy-1'(b) {
    const { d, disk } = b
    bark(b, ['#6d4a44', '#4a3238', '#94694f', '#b8895f'])
    disk('#b8895f', 7, 8, 6.4, 7.4)
    disk('#4a3238', 7, 8, 5.4, 6.4)
    disk('#94694f', 7, 8, 4.4, 5.4)
    disk(ink, 7, 8, 3.4, 4.4)
    d('#ffcc87', 4, 2, 5, 1)
    d('#ffcc87', 2, 4, 1, 3)
    d('#3a2a4a', 6, 10, 3, 2)
  },
  'canopy-2'({ d }) {
    d('#a45a2c', 0, 0, 16, 16)
    const cell = ['.yaa..', 'yaaaa.', 'yalaao', 'yaaaao', '.aaao.', '..oo..']
    const tones = { y: '#ffdc7a', a: '#eda03a', l: '#fff3bb', o: '#c4702a' }
    const dry = { y: '#7a3a24', a: '#5a2820', l: '#5a2820', o: '#8c4a28' }
    for (const [n, [x, y]] of [
      [-2, -2],
      [5, -2],
      [12, -2],
      [-5, 3],
      [2, 3],
      [9, 3],
      [16, 3],
      [-2, 8],
      [5, 8],
      [12, 8],
      [-5, 13],
      [2, 13],
      [9, 13],
    ].entries())
      print(d, n === 5 ? dry : tones, cell, x, y)
    // One is empty, and one runs over.
    d('#ffdc7a', 7, 13, 2, 2)
    d('#fff3bb', 7, 13, 1, 1)
  },
  'canopy-3'({ d, line }) {
    d('#2c2238', 0, 0, 16, 16)
    d('#3d2c42', 0, 0, 16, 6)
    d('#5a3f4c', 0, 0, 16, 1)
    for (const [x, y, w] of [
      [1, 4, 3],
      [11, 3, 3],
      [1, 12, 4],
      [12, 13, 3],
    ])
      d('#1b1628', x, y, w, 2)
    line(ink, 5, 0, 8, 7, 4)
    line(ink, 7, 7, 12, 15, 3)
    line(ink, 6, 7, 2, 12, 3)
    line('#c9714f', 6, 0, 9, 7, 2)
    line('#c9714f', 8, 7, 13, 15, 2)
    line('#c9714f', 7, 7, 3, 12, 1)
    line('#c9714f', 11, 10, 14, 9, 1)
    dots(d, '#ffb27e', 6, 0, 6, 1, 7, 3, 7, 4, 8, 6, 9, 8, 10, 10, 11, 12, 5, 9, 4, 10)
  },
  'canopy-4'({ d, disk }) {
    d('#5a2436', 0, 0, 16, 16)
    for (let j = 0; j < 4; j++)
      for (let i = -1; i < 4; i++) {
        const [x, y] = [i * 5 + (j % 2 ? 2 : 0), j * 4]
        d('#c4545c', x, y, 4, 3)
        d('#e88478', x, y, 4, 1)
        d('#8c3a4a', x + 1, y + 3, 2, 1)
      }
    disk('#5a2436', 8, 8, 5.4)
    disk('#e0a25a', 8, 8, 4.4)
    disk(ink, 8, 8, 3.4)
    d(cream, 6, 4, 3, 1)
    d('#33294a', 7, 10, 3, 1)
  },
  'sleeper-1'({ d }) {
    d('#5b2850', 0, 0, 16, 16)
    for (const x of [0, 5, 11]) {
      d('#8c4274', x, 4, 2, 12)
      d('#b5628c', x, 4, 1, 12)
      d('#35152f', x + 3, 5, 1, 11)
    }
    d('#241a35', 0, 0, 16, 3)
    d('#c08340', 0, 1, 16, 2)
    d('#ffd98a', 0, 1, 16, 1)
    // The ring on its rod.
    d('#5a3430', 5, 0, 6, 8)
    d('#ffcf6d', 6, 0, 4, 1)
    d('#ffcf6d', 5, 1, 1, 5)
    d('#c08340', 10, 1, 1, 5)
    d('#ffcf6d', 6, 6, 4, 1)
    d('#8c4274', 7, 3, 2, 3)
    d('#241a35', 6, 3, 4, 1)
    d('#c08340', 6, 1, 4, 2)
    d(cream, 5, 2, 1, 2)
  },
  'sleeper-2'({ d }) {
    d('#1a1420', 0, 0, 16, 16)
    d('#a4404c', 0, 0, 16, 2)
    d('#c9605c', 0, 0, 16, 1)
    d('#f0e4c8', 1, 2, 8, 13)
    d('#fffdf2', 1, 2, 2, 12)
    d('#c4ad92', 1, 13, 8, 2)
    d('#a48c78', 8, 2, 1, 13)
    d('#f0e4c8', 10, 2, 6, 13)
    d('#c4ad92', 10, 13, 6, 2)
    d('#1a1420', 7, 2, 7, 9)
    d('#2f2838', 8, 2, 5, 8)
    d('#5f566c', 8, 2, 1, 7)
    d('#81799b', 8, 8, 5, 1)
  },
  'sleeper-3'({ d }) {
    d('#5b6a80', 0, 0, 16, 16)
    // Bank before bank, and paler in the middle than anywhere else.
    for (const [x, y, w, h, tone] of [
      [0, 3, 13, 5, '#76879a'],
      [4, 9, 12, 5, '#76879a'],
      [2, 4, 12, 9, '#93a4b0'],
      [4, 5, 9, 7, '#b4c2c6'],
      [5, 6, 6, 5, '#d3dcd8'],
      [6, 7, 4, 3, '#eef0e6'],
    ])
      d(tone, x, y, w, h)
    d('#93a4b0', 0, 10, 6, 1)
    d('#93a4b0', 11, 2, 5, 1)
    d('#4b586e', 0, 15, 7, 1)
    d('#4b586e', 9, 0, 7, 1)
    d('#b4c2c6', 1, 7, 4, 1)
    d('#b4c2c6', 12, 10, 3, 1)
  },
  'sleeper-4'({ d }) {
    // The side of an old carriage, cut through one of its windows.
    d('#9a4556', 0, 0, 16, 16)
    d('#ff996a', 0, 0, 16, 1)
    d('#d4825f', 0, 1, 16, 1)
    d('#6d2f45', 0, 13, 16, 1)
    d(peach, 0, 14, 16, 1)
    d('#6d2f45', 0, 15, 16, 1)
    d(ink, 7, 3, 9, 9)
    d('#ffcc87', 8, 4, 8, 7)
    d('#fff3bb', 8, 4, 8, 4)
    d('#6d3945', 12, 7, 4, 4)
    d('#6d3945', 13, 5, 3, 2)
    d('#ff996a', 2, 4, 1, 7)
    d('#c4606a', 3, 3, 1, 9)
  },
  'road-1'({ d }) {
    for (const [n, y] of [0, 5, 10, 15].entries()) {
      d(n % 2 ? '#66374a' : '#603950', 0, y, 16, 5)
      d('#9d5456', 0, y, 16, 1)
      d('#412c46', 0, y + 4, 16, 1)
    }
    dots(d, '#412c46', 12, 2, 13, 2, 3, 7, 11, 12, 12, 12, 14, 7)
    // Half of a hinge, still oiled.
    d(ink, 0, 4, 11, 7)
    d('#81799b', 0, 5, 9, 1)
    d(violet, 0, 6, 10, 3)
    d(plum, 0, 9, 9, 1)
    d(ink, 3, 2, 4, 11)
    d('#b3a9c2', 4, 3, 1, 9)
    d('#81799b', 5, 3, 1, 9)
    dots(d, peach, 1, 7, 8, 7)
  },
  // A block of the big figures, like the one that is missing from the zero.
  gold({ d }) {
    d('#ffecad', 0, 0, 16, 16)
    d('#ffdc92', 1, 10, 14, 4)
    d('#fff9d6', 0, 0, 16, 1)
    d('#fff9d6', 0, 0, 1, 15)
    d('#fff9d6', 1, 1, 10, 1)
    d('#e9995c', 15, 1, 1, 14)
    d('#e9995c', 1, 14, 14, 1)
    d('#a8554c', 0, 15, 16, 1)
    d('#ffbf73', 7, 7, 4, 4)
    d('#fff9d6', 7, 11, 4, 1)
    d('#fff9d6', 3, 4, 2, 1)
    d('#ffbf73', 3, 12, 2, 1)
  },
}
