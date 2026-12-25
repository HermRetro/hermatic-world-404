// A picture as large as a thumbnail for every land, fourteen by thirteen pixels.
const dark = '#0e1530'

const drawings = {
  // A hole in the earth with a lamp in it.
  burrows({ d, disk }) {
    d('#8c5a5c', 0, 0, 14, 13)
    d('#c57351', 0, 0, 14, 2)
    disk(dark, 6, 8, 5, 4)
    d('#ffcc87', 6, 7, 2, 3)
  },
  // A wave out of a pipe.
  waterworks({ d }) {
    d('#1b3a63', 0, 0, 14, 13)
    d('#3d8f8a', 0, 2, 7, 5)
    d('#a5f3ee', 6, 3, 3, 9)
    d('#5fb7c6', 0, 9, 14, 4)
    d('#a5f3ee', 1, 9, 4, 1)
  },
  // Three windows in a street without a sky.
  undercroft({ d }) {
    d('#2b2a4d', 0, 0, 14, 13)
    d('#8f84a8', 1, 3, 5, 10)
    d('#605878', 7, 5, 6, 8)
    d('#ffcc87', 2, 5, 2, 3)
    d('#ffcc87', 9, 7, 2, 3)
  },
  mines({ d }) {
    d('#1b1a3c', 0, 0, 14, 13)
    for (const [x, h, tone] of /** @type {[number, number, string][]} */ ([
      [2, 6, '#6a4fa8'],
      [5, 10, '#d58fc0'],
      [8, 8, '#8f6fd0'],
      [11, 4, '#6a4fa8'],
    ]))
      d(tone, x, 13 - h, 2, h)
  },
  // A dial.
  clockwork({ d, disk }) {
    d('#3b2440', 0, 0, 14, 13)
    disk('#c9875f', 6, 6, 6)
    disk('#fff3d6', 6, 6, 4)
    d(dark, 6, 3, 1, 4)
    d(dark, 6, 6, 3, 1)
  },
  canopy({ d, disk }) {
    d('#24476b', 0, 0, 14, 13)
    d('#6d3945', 6, 5, 3, 8)
    disk('#2f6a4a', 7, 5, 6, 4)
    disk('#5d9a5f', 5, 4, 4, 2)
  },
  // Reeds and one light over the water.
  marsh({ d }) {
    d('#2a3f52', 0, 0, 14, 13)
    d('#1d2c3c', 0, 9, 14, 4)
    for (const x of [1, 3, 11]) d('#6f8f84', x, 3 + (x % 3), 1, 8)
    d('#fff3bb', 7, 5, 2, 2)
    d('#fff3bb', 7, 10, 2, 1)
  },
  // A balloon.
  harbour({ d, disk }) {
    d('#6fa5d8', 0, 0, 14, 13)
    disk('#c96f6a', 6, 4, 4)
    d('#fff3d6', 6, 1, 1, 7)
    d('#6d3945', 5, 10, 4, 2)
  },
  // A lighthouse at the end of everything.
  edge({ d }) {
    d('#5d4c6c', 0, 0, 14, 13)
    d('#c9b3bd', 5, 3, 4, 10)
    d('#9f514b', 5, 6, 4, 2)
    d('#fff3bb', 5, 1, 9, 2)
    d(dark, 0, 11, 10, 2)
  },
  // A carriage by night.
  sleeper({ d }) {
    d('#1b1a3c', 0, 0, 14, 13)
    d('#8a4a6a', 0, 3, 14, 7)
    for (const x of [1, 5, 9]) d('#ffcc87', x, 5, 3, 2)
    d('#a9a2c0', 0, 11, 14, 1)
  },
  // The arrow, and what is under it.
  overflow({ d }) {
    d('#3d4f7c', 0, 0, 14, 13)
    for (let n = 0; n < 7; n++) d('#f7f7ea', 5, 1 + n, 1 + n, 1)
    d('#f7f7ea', 7, 8, 2, 3)
    d('#9fb4e0', 0, 11, 14, 2)
  },
  // Trees that hang.
  underside({ d }) {
    d('#1c4a56', 0, 0, 14, 13)
    d('#4fc0b4', 0, 0, 14, 2)
    for (const [x, h] of [
      [2, 6],
      [7, 9],
      [11, 5],
    ]) {
      d('#4fc0b4', x, 2, 1, h)
      d('#2f8a86', x - 1, 3, 3, h - 3)
    }
  },
  // Two sides of a cloth, and the thread between them.
  seam({ d }) {
    d('#6d5a40', 0, 0, 14, 13)
    d('#b59a6a', 0, 0, 6, 13)
    for (let y = 1; y < 12; y += 3) d('#fff3d6', 4, y, 5, 1)
  },
  // A lake with a moon in it and no wave.
  still({ d, disk }) {
    d('#d8c79a', 0, 0, 14, 7)
    d('#a99a78', 0, 7, 14, 6)
    disk('#fff6dc', 7, 4, 2)
    disk('#d8c79a', 7, 9, 2)
  },
  // Lines on blue paper.
  unfinished({ d }) {
    d('#2f58a8', 0, 0, 14, 13)
    d('#e4f0f5', 2, 3, 10, 1)
    d('#e4f0f5', 2, 3, 1, 8)
    for (let x = 2; x < 12; x += 3) d('#e4f0f5', x, 10, 2, 1)
  },
  // The first hill, once more.
  samehill({ d, disk }) {
    d('#8d5270', 0, 0, 14, 13)
    disk('#7d8cab', 7, 13, 8, 6)
    d('#6d3945', 5, 5, 4, 3)
    d('#ffcc87', 6, 6, 1, 1)
  },
  // Four coarse blocks.
  thumbnail({ d }) {
    d('#a39a4a', 0, 0, 7, 7)
    d('#5d7a3a', 7, 0, 7, 7)
    d('#7d6a3a', 0, 7, 7, 6)
    d('#c9b95a', 7, 7, 7, 6)
  },
  // Snow without a picture.
  deadair({ d }) {
    d('#555a66', 0, 0, 14, 13)
    for (let n = 0; n < 40; n++) d(n % 3 ? '#c9cdd4' : '#2b2e38', (n * 5) % 14, (n * 7) % 13, 2, 1)
  },
  // The corner of a window, and nothing in it.
  blank({ d }) {
    d('#e8e8e8', 0, 0, 14, 13)
    d(dark, 2, 3, 9, 1)
    d(dark, 2, 3, 1, 7)
  },
}

export function icon(b, name, x, y) {
  const { ctx } = b
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, 14, 13)
  ctx.clip()
  ctx.translate(x, y)
  drawings[name](b)
  ctx.restore()
}
