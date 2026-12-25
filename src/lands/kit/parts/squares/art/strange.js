import { ink, plum, violet, rose, peach, cream } from '../../../../../art/brush.js'
import { dots } from './print.js'

// Pieces cut out of the lands behind the world, where nothing is quite what it was.
const blue = '#2f5597'
const chalk = '#f4f1e6'

const rock = ({ d }) => {
  d(ink, 0, 0, 16, 16)
  d('#242644', 0, 1, 7, 5)
  d(plum, 0, 0, 6, 1)
  d('#1d213c', 3, 8, 7, 4)
  d('#242644', 1, 13, 6, 3)
  d(plum, 2, 12, 4, 1)
}

export const strange = {
  'overflow-1'({ d }) {
    d('#33304f', 0, 0, 16, 16)
    // The lower corner of a slab, with the end of a three on it.
    d('#fff3d4', 0, 0, 13, 13)
    d('#fffdf2', 0, 0, 12, 1)
    d('#d9b48c', 13, 0, 1, 13)
    d('#a8714f', 0, 13, 14, 2)
    d('#33304f', 12, 12, 2, 3)
    d('#d9b48c', 11, 12, 1, 1)
    d('#a45658', 0, 0, 8, 2)
    d('#a45658', 6, 1, 3, 7)
    d('#a45658', 0, 7, 8, 3)
    d('#7c2f45', 0, 9, 7, 1)
    d('#7c2f45', 8, 2, 1, 5)
  },
  'overflow-2'({ d }) {
    d('#1d2a44', 0, 0, 16, 16)
    d('#16384f', 4, 0, 8, 5)
    d('#2f7f97', 4, 5, 8, 11)
    d('#a5f3ee', 4, 5, 8, 1)
    d('#5fb7c6', 5, 7, 1, 8)
    d('#1f5a7d', 9, 7, 2, 9)
    dots(d, '#d8f3ea', 7, 9, 8, 12, 6, 14, 10, 8)
    for (const x of [2, 12]) {
      d('#8fb8bc', x, 0, 2, 16)
      d('#e8fbf4', x, 0, 1, 16)
    }
    // Marks beside it, to be read from the floor.
    for (const y of [2, 5, 8, 11, 14]) d(peach, 14, y, y === 8 ? 2 : 1, 1)
  },
  'overflow-3'({ d }) {
    d('#2f5a5c', 0, 0, 16, 16)
    d('#6fa89a', 0, 0, 16, 1)
    d('#1d3b42', 0, 14, 16, 2)
    d('#6fa89a', 1, 13, 14, 1)
    d(ink, 2, 2, 12, 11)
    d('#ffb45c', 3, 3, 10, 9)
    d('#ffe2a0', 4, 5, 8, 5)
    // The lamp for sale behind it.
    d('#7a3a4c', 8, 3, 1, 2)
    d('#7a3a4c', 6, 5, 5, 2)
    d('#7a3a4c', 5, 7, 7, 1)
    d('#fffdf2', 7, 8, 3, 2)
    d('#d7774f', 3, 11, 10, 1)
  },
  'overflow-4'(b) {
    rock(b)
    const { d, line } = b
    line('#5b2f7a', 0, 5, 9, 13, 3)
    line('#a26bd0', 0, 5, 9, 13, 2)
    dots(d, '#e2bdf6', 1, 6, 3, 8, 5, 9, 8, 12)
    d('#a26bd0', 3, 11, 1, 3)
    // The pipe goes on where the picture ends.
    d(ink, 9, 0, 7, 16)
    d('#4a4668', 10, 0, 6, 16)
    d('#81799b', 11, 0, 2, 16)
    d(ink, 10, 6, 6, 3)
    d('#81799b', 9, 6, 7, 1)
    d(violet, 9, 7, 7, 1)
  },
  'overflow-5'({ d, disk }) {
    d('#a8714f', 0, 0, 16, 16)
    d('#e0a878', 0, 0, 16, 1)
    d('#c08a60', 0, 1, 16, 3)
    d('#6b4238', 0, 15, 16, 1)
    for (const [x, y, w] of [
      [0, 4, 9],
      [9, 6, 7],
      [2, 12, 9],
    ])
      d('#8f5c44', x, y, w, 1)
    disk('#5a3430', 8, 8, 6.4, 5.4)
    disk('#b57e58', 8, 8, 5.4, 4.4)
    d('#8f5c44', 5, 9, 7, 1)
    // Whoever put the cup down spilled a little.
    d('#b57e58', 12, 4, 2, 2)
    dots(d, '#5a3430', 14, 12, 13, 13)
  },
  'overflow-6'({ d, disk }) {
    d('#6a4568', 0, 0, 16, 16)
    d('#a85a6c', 0, 2, 16, 9)
    d('#d97a66', 0, 5, 16, 6)
    d('#f39a66', 0, 8, 16, 3)
    disk('#ffdc94', 8, 10, 5.4)
    d('#fff3c8', 5, 7, 7, 4)
    d('#242644', 0, 13, 16, 3)
    d('#3a3656', 0, 12, 16, 1)
    d(rose, 0, 11, 16, 1)
    d(peach, 0, 10, 16, 1)
    // Standing against the sun it is dark, beside it the tips are lit.
    for (const [x, h, lean] of [
      [0, 6, 1],
      [2, 3, 0],
      [4, 5, -1],
      [6, 3, 1],
      [9, 6, 1],
      [11, 3, 0],
      [13, 5, 1],
      [15, 7, -1],
    ]) {
      d('#5a2440', x, 10 - h, 1, h)
      d(x > 3 && x < 12 ? '#5a2440' : peach, x + lean, 9 - h, 1, 2)
    }
  },
  'samehill-1'({ d }) {
    d('#5d6f74', 0, 0, 16, 16)
    d('#76888a', 0, 4, 16, 5)
    // So small a lamp, and somebody has lit it.
    d(ink, 7, 3, 3, 8)
    d('#4a4668', 8, 5, 1, 6)
    d('#ffcf6d', 7, 2, 3, 3)
    d('#fffdf2', 8, 3, 1, 1)
    d(ink, 7, 1, 3, 1)
    dots(d, '#b9b48a', 5, 3, 11, 3, 6, 5, 10, 5, 6, 1, 10, 1)
    d('#5f8a55', 0, 10, 16, 3)
    d('#9cc06c', 0, 10, 16, 1)
    d('#33543f', 0, 13, 16, 3)
    for (const [x, h] of [
      [0, 2],
      [2, 4],
      [4, 2],
      [12, 3],
      [14, 5],
    ])
      d('#9cc06c', x, 10 - h, 1, h)
    dots(d, '#5f8a55', 3, 14, 10, 14, 6, 13, 13, 15)
  },
  'samehill-2'({ d, disk }) {
    d('#5b6a80', 0, 0, 16, 16)
    d('#76879a', 0, 10, 11, 1)
    disk('#7f8690', 8, 6, 6.4)
    disk('#a99e88', 8, 6, 5.4)
    disk('#d9bb82', 8, 6, 3.4)
    d('#fff3bb', 7, 5, 3, 3)
    d('#ffcf6d', 7, 4, 3, 1)
    d('#3b4860', 6, 3, 5, 1)
    d('#3b4860', 8, 9, 1, 7)
    d('#93a4b0', 0, 13, 7, 2)
    d('#93a4b0', 10, 12, 6, 2)
    d('#76879a', 0, 2, 4, 1)
  },
  'thumbnail-1'({ d }) {
    d('#8cc8e8', 0, 0, 16, 16)
    d('#b4dff0', 0, 6, 16, 5)
    d('#fffdf2', 1, 3, 4, 1)
    d('#fffdf2', 2, 2, 2, 1)
    for (const [y, x, w] of [
      [6, 6, 5],
      [7, 4, 9],
      [8, 3, 11],
      [9, 2, 13],
      [10, 1, 14],
      [11, 0, 16],
      [12, 0, 16],
    ]) {
      d('#6fa05c', x, y, w, 1)
      d('#a8cc74', x, y, 3, 1)
      d('#456f50', x + w - 2, y, 2, 1)
    }
    // A tree, a door and a way up to it.
    d('#33543f', 9, 1, 3, 4)
    d('#33543f', 8, 2, 5, 2)
    d('#6d3945', 10, 5, 1, 2)
    d(ink, 5, 8, 2, 2)
    dots(d, '#fff0c4', 6, 10, 7, 11, 6, 12)
    d('#456f50', 0, 13, 16, 1)
    d('#6d3945', 0, 14, 16, 2)
  },
  'thumbnail-2'({ d }) {
    d('#e8dcb8', 0, 0, 16, 16)
    // A leaf that had to be told in sixteen words.
    const leaf = [
      '......da',
      '...dddla',
      '..dllla.',
      '.dlallg.',
      '.dalllg.',
      '.allgg..',
      'da.gg...',
      'd.......',
    ]
    const tones = { d: '#3c6a4c', l: '#8fb860', a: '#5f9050', g: '#33543f' }
    for (const [j, row] of leaf.entries())
      for (const [i, sign] of [...row].entries()) if (sign !== '.') d(tones[sign], 2 * i, 2 * j, 2, 2)
  },
  'seam-1'({ d }) {
    d(ink, 0, 0, 16, 16)
    for (const [x, w, y, face, light] of /** @type {[number, number, number, string, string][]} */ ([
      [0, 3, 1, '#a4463a', '#d4775c'],
      [3, 4, 3, '#2f6b6a', '#5fa895'],
      [7, 2, 0, '#c9a45a', '#ffdc92'],
      [9, 4, 2, '#5b3f78', '#8d6caa'],
      [13, 3, 4, '#8a5a3c', '#c08a60'],
    ])) {
      d(face, x, y, w, 14 - y)
      d(light, x, y, 1, 14 - y)
      d('#ffdc92', x, y + 2, w, 1)
      d('#ffdc92', x, 11, w, 1)
      d(ink, x + w - 1, y, 1, 14 - y)
    }
    d('#c08a60', 0, 14, 16, 1)
    d('#6b4238', 0, 15, 16, 1)
  },
  'seam-2'({ d, line }) {
    d('#2f7f97', 0, 0, 16, 16)
    d('#1f5a7d', 11, 0, 3, 16)
    d('#5fb7c6', 14, 3, 1, 9)
    // One half of an open book. Of the other only the lines swim on.
    d(ink, 0, 1, 9, 14)
    d('#a4463a', 0, 2, 8, 12)
    d('#fff0d0', 0, 3, 7, 10)
    d('#d9b48c', 6, 3, 1, 10)
    for (const y of [5, 7, 9, 11]) d('#8c7a78', 0, y, y === 11 ? 3 : 5, 1)
    d('#a5f3ee', 8, 0, 1, 16)
    line('#a5f3ee', 9, 5, 13, 4)
    line('#a5f3ee', 9, 7, 12, 8)
    line('#a5f3ee', 9, 10, 14, 9)
    dots(d, '#d8f3ea', 12, 2, 14, 13, 11, 13, 10, 1)
  },
  'underside-1'({ d }) {
    d('#1b3a4e', 0, 0, 16, 16)
    d('#2f8f90', 0, 0, 16, 4)
    d('#1f6470', 0, 0, 16, 1)
    d('#7fe0d0', 0, 4, 16, 1)
    dots(d, '#1f6470', 3, 2, 4, 2, 11, 1, 12, 1, 14, 3)
    d('#c08a60', 7, 5, 2, 2)
    // It grows down as if down were up.
    for (const [n, w] of [10, 8, 6, 8, 6, 4, 4, 2, 2].entries()) {
      d('#458575', 8 - w / 2, 6 + n, w, 1)
      d('#2b6260', 8, 6 + n, w / 2, 1)
      if (n === 0 || n === 3 || n === 6) d('#93d594', 8 - w / 2, 6 + n, 2, 1)
    }
    dots(d, cream, 1, 12, 13, 14, 14, 9)
  },
  'underside-2'({ d }) {
    d('#1b3a63', 0, 0, 16, 16)
    d('#245a7c', 0, 3, 16, 5)
    d('#2f7f97', 0, 7, 16, 4)
    // Its surface lies below, and under that are air and evening.
    d('#f39a66', 0, 11, 16, 5)
    d('#ffdc94', 5, 14, 7, 2)
    d('#ffdc94', 6, 13, 5, 1)
    for (const [x, w, h] of [
      [0, 3, 1],
      [3, 4, 3],
      [7, 4, 1],
      [11, 4, 3],
      [15, 1, 1],
    ]) {
      d('#2f7f97', x, 10, w, h)
      d('#a5f3ee', x, 10 + h, w, 1)
    }
    dots(d, '#d8f3ea', 5, 2, 5, 4, 11, 1, 6, 7, 12, 5)
    d('#5fb7c6', 0, 5, 4, 1)
    d('#5fb7c6', 8, 8, 5, 1)
  },
  'still-1'({ d, disk }) {
    // The lower right corner, where four o'clock is.
    d('#a06a3c', 0, 0, 16, 16)
    d('#5a3430', 15, 0, 1, 16)
    d('#5a3430', 0, 15, 16, 1)
    disk('#5a3430', 0, 0, 14.4)
    disk('#f3ecd6', 0, 0, 13.4)
    disk('#1f1c30', 0, 0, 12.4)
    disk('#f3ecd6', 0, 0, 11.4)
    dots(d, '#f3ecd6', 11, 5, 9, 8, 6, 11, 12, 1)
    for (const x of [1, 3, 5, 7]) d('#1f1c30', x, 3, 1, 5)
    d('#1f1c30', 0, 2, 9, 1)
    d('#1f1c30', 0, 8, 8, 1)
    disk('#ffdc92', 12, 12, 1.4)
    dots(d, '#fff3bb', 11, 11, 14, 9, 9, 14)
  },
  'still-2'({ d, line, disk }) {
    d('#fffdf2', 0, 0, 16, 16)
    // The ring of the seconds, and the hand that runs along it.
    disk('#4a4668', 3, 18, 17.4)
    disk('#fffdf2', 3, 18, 16.4)
    for (const [x, y, u, v] of [
      [3, 3, 3, 5],
      [8, 4, 7, 5],
      [12, 6, 11, 7],
      [15, 9, 14, 10],
    ])
      line('#4a4668', x, y, u, v)
    line('#ddd6c8', 1, 15, 11, 5)
    line('#c4343c', 0, 15, 11, 4)
    line('#c4343c', 1, 15, 5, 11)
    disk('#c4343c', 4, 11, 1.4)
    d('#ffb0a0', 4, 11, 1, 1)
  },
  'unfinished-1'({ d }) {
    d(blue, 0, 0, 16, 16)
    for (let i = 1; i < 16; i += 5) {
      d('#4672b4', i, 0, 1, 16)
      d('#4672b4', 0, i, 16, 1)
    }
    // Two lines have met, and somebody has measured them.
    d(chalk, 5, 5, 11, 2)
    d(chalk, 5, 5, 2, 11)
    d(chalk, 9, 9, 1, 1)
    d(chalk, 7, 9, 2, 1)
    d(chalk, 9, 7, 1, 2)
    d('#a9c4e8', 5, 2, 11, 1)
    dots(d, '#a9c4e8', 6, 1, 6, 3, 5, 0, 5, 1, 5, 3)
    d('#a9c4e8', 2, 5, 1, 11)
    dots(d, '#a9c4e8', 1, 6, 3, 6, 0, 5, 1, 5, 3, 5)
  },
  'unfinished-2'({ d, line }) {
    d('#f2e6c9', 0, 0, 16, 16)
    const lead = '#4f4a58'
    line('#a89c98', 0, 13, 15, 12)
    // Blades drawn in one go each, up and gone.
    for (const [x, u, v, y] of [
      [1, 1, 0, 6],
      [4, 4, 6, 3],
      [7, 6, 5, 8],
      [9, 10, 12, 1],
      [12, 12, 10, 7],
      [14, 14, 15, 5],
    ]) {
      const bend = Math.round((13 + y) / 2)
      line(lead, x, 13, u, bend)
      line(lead, u, bend, v, y)
    }
    for (const x of [2, 7, 12]) line('#a89c98', x, 15, x + 2, 13)
  },
  'deadair-1'({ d, line }) {
    d('#1c1f24', 0, 0, 16, 16)
    d('#262b30', 1, 2, 11, 10)
    d('#30363a', 3, 11, 9, 2)
    line('#e9ece4', 3, 3, 12, 12, 2)
    line('#e9ece4', 12, 3, 3, 12, 2)
    // Chalk never covers all of it.
    dots(d, '#80868a', 5, 5, 10, 10, 11, 5, 4, 12, 8, 7, 3, 4)
    dots(d, '#1c1f24', 6, 5, 9, 11, 5, 11, 12, 13)
    dots(d, '#5a6064', 2, 14, 7, 14, 13, 14, 10, 15, 14, 6)
  },
  'deadair-2'({ d }) {
    const bars = ['#d9d6cc', '#d6b94a', '#58b4b0', '#5fa850', '#b45a9c', '#c4504a', '#3f5aa8', '#22242c']
    for (const [i, tone] of bars.entries()) d(tone, i * 2, 0, 2, 11)
    for (const [i, tone] of [...bars].reverse().entries()) d(tone, i * 2, 11, 2, 2)
    d('#22242c', 0, 13, 16, 3)
    d('#d9d6cc', 2, 13, 4, 3)
    d('#7b7c84', 9, 13, 3, 3)
  },
  'blank-1'({ d }) {
    d('#fffdf2', 0, 0, 16, 16)
    d('#141418', 0, 0, 16, 4)
    d('#fffdf2', 0, 1, 16, 1)
    // Teeth, as black as only a stamp has them.
    for (const [n, w] of [5, 5, 5, 5, 3, 3, 3, 1, 1].entries())
      for (const x of [1, 8, 15]) d('#141418', x - (w >> 1) + 1, 4 + n, w, 1)
  },
  'blank-2'({ d, line }) {
    // Wall above, wood below and to the right: the corner of a frame.
    d('#5a3440', 0, 0, 16, 16)
    d('#6d4048', 0, 0, 4, 16)
    d(ink, 0, 9, 16, 1)
    d(ink, 8, 0, 1, 10)
    d('#94593f', 0, 10, 16, 5)
    d('#94593f', 9, 0, 6, 15)
    d('#d99c5c', 0, 10, 10, 1)
    d('#d99c5c', 9, 0, 1, 11)
    d('#6b3c36', 0, 14, 16, 1)
    d('#6b3c36', 14, 0, 1, 15)
    d(ink, 15, 0, 1, 16)
    d(ink, 0, 15, 16, 1)
    line('#6b3c36', 10, 11, 14, 15)
    // Its lamp is gone, the brass arm is not.
    d(ink, 1, 3, 9, 3)
    d('#ffcf6d', 2, 4, 9, 1)
    d('#c08340', 1, 1, 3, 4)
    d('#ffcf6d', 1, 1, 1, 4)
    d('#c08340', 10, 2, 3, 6)
    d('#fff3bb', 11, 3, 1, 1)
    d('#fff3bb', 11, 6, 1, 1)
  },
}
