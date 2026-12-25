import { tones } from '../../../kit/paint/oldpage.js'
import { sewn, sleeveOf } from '../../../kit/parts/folk/clothes.js'
import { children } from '../../../kit/parts/folk/children.js'
import { head } from '../../../kit/parts/folk/figure.js'
import { folk } from '../../../kit/parts/folk/folk.js'

// Who came to the quay on the day the ship was due. They are seen in four greys only, so what tells them apart is
// how dark their coats are, what they do while they wait, and the hats, which are drawn separately.
const [black, dark, pale, white] = tones
const coats = {
  dark: [dark, pale, black, white, pale],
  light: [white, white, pale, dark, black],
  middle: [pale, white, dark, white, pale],
}
const skins = {
  fair: { F: white, f: pale, h: pale },
  dark: { F: pale, f: dark, h: dark },
}
const hairs = {
  black: { H: dark, h: black },
  grey: { H: pale, h: dark },
  white: { H: white, h: pale },
}
const up = (n, at, wide) => ({
  near: [6, -5, 7 + wide, -14 - (n & 1) * 2],
  far: [-13, -5, -14 - wide, -14 - ((n + 1) & 1) * 2],
  gaze: 1,
})
/** Both arms in the air, for a ship. */
const cheers = (n, at) => up(n, at, n >> 1 && 1)

/** @param {any} who */
function visitor({ cut = 'coat', cloth, skin = skins.fair, hair = hairs.black, worn, long = false }) {
  return folk({
    parts: {
      body: sewn(cut, coats[cloth]),
      face: head({ skin, hair, worn }),
      sleeve: sleeveOf(coats[cloth]),
      skin,
      work: cheers,
      long,
      lap: [coats[cloth][0], coats[cloth][2]],
    },
  })
}

const beard = (b) => {
  b.d(black, 0, 8, 9, 5)
  b.d(white, 1, 8, 7, 4)
}
const glasses = (b) => {
  for (const x of [-1, 5]) b.d(black, x - 1, 4, 5, 5)
  for (const x of [-1, 5]) b.d(white, x, 5, 3, 3)
}

/** The twelve from the back row to the first, and what each does until the ship comes. */
export const guests = [
  { look: visitor({ cloth: 'middle', hair: hairs.grey }), waits: 'reads' },
  { look: visitor({ cloth: 'dark', hair: hairs.white, worn: beard }), waits: null },
  { look: visitor({ cloth: 'light', cut: 'dress', skin: skins.dark, long: true }), waits: 'drinks' },
  { look: visitor({ cloth: 'dark', hair: hairs.black }), waits: 'asleep' },
  { look: visitor({ cloth: 'middle', skin: skins.dark, worn: glasses }), waits: null },
  { look: visitor({ cloth: 'light', cut: 'cardigan', hair: hairs.black }), waits: 'knits' },
  { look: visitor({ cloth: 'dark', cut: 'jacket', skin: skins.fair }), waits: null, chats: true },
  { look: visitor({ cloth: 'light', hair: hairs.black, worn: beard }), waits: null },
  { look: visitor({ cloth: 'middle', cut: 'dress', hair: hairs.white, long: true }), waits: 'drinks' },
  { look: visitor({ cloth: 'dark', skin: skins.dark }), waits: 'reads' },
  { look: visitor({ cloth: 'light', cut: 'jacket', skin: skins.dark }), waits: null, chats: true },
  { look: visitor({ cloth: 'middle', hair: hairs.grey, worn: glasses }), waits: null },
]

// The band. An instrument hides most of whoever plays it.
const brass = [dark, white, pale]
function tuba(b, x, y) {
  b.disk(black, x, y, 9, 9)
  b.disk(brass[2], x, y, 8, 8)
  b.disk(brass[1], x - 1, y - 1, 6, 6)
  b.disk(black, x, y, 4, 4)
  b.disk(brass[0], x, y, 3, 3)
  b.d(black, x + 1, y - 22, 9, 20)
  b.d(brass[2], x + 2, y - 21, 7, 19)
  b.d(brass[1], x + 2, y - 21, 2, 19)
  b.d(black, x - 5, y - 27, 21, 7)
  b.d(brass[1], x - 4, y - 26, 19, 3)
  b.d(brass[0], x - 2, y - 23, 15, 2)
}
function drum(b, x, y) {
  b.d(black, x - 8, y - 6, 18, 13)
  b.d(white, x - 7, y - 5, 16, 11)
  for (let u = 0; u < 16; u++) b.d(dark, x - 7 + u, y - 5 + (u % 8 < 4 ? u % 4 : 4 - (u % 4)) * 2, 1, 2)
  b.d(pale, x - 7, y - 5, 16, 2)
}
const player = (cloth, skin, hair, work) =>
  folk({
    pace: 3,
    parts: {
      body: sewn('jacket', coats[cloth]),
      face: head({ skin, hair, hat: (b) => bandCap(b) }),
      sleeve: sleeveOf(coats[cloth]),
      skin,
      work,
    },
  })
const bandCap = (b) => {
  b.d(black, -7, -3, 16, 6)
  b.d(coats.dark[0], -6, -2, 14, 4)
  b.d(white, -6, 1, 14, 1)
  b.d(black, 6, 3, 7, 2)
}
export const band = [
  player('dark', skins.fair, hairs.black, (n, at) => ({
    near: [7, 4, 9, 1 + (n & 1)],
    far: [-3, 7, 5, 8],
    prop: (b) => tuba(b, ...at(9, 5)),
  })),
  player('dark', skins.dark, hairs.black, (n, at) => ({
    near: [6, 3, 9, n & 1 ? 2 : -3],
    far: [-3, 5, 5, n & 1 ? -3 : 2],
    gaze: -1,
    prop: (b) => drum(b, ...at(6, 11)),
  })),
  player('dark', skins.dark, hairs.black, (n, at) => ({
    near: [6, 1, 9, -4],
    far: [-1, 3, 7, -3],
    prop(b) {
      const [x, y] = at(6, -5)
      b.d(black, x, y - 1, 15, 4)
      b.d(brass[1], x, y, 14, 2)
      b.d(black, x + 13, y - 4, 5, 10)
      b.d(brass[1], x + 14, y - 3, 3, 8)
      b.d(brass[2], x + 5, y + 2, 5, 3)
    },
  })),
  player('dark', skins.fair, hairs.white, (n, at) => ({
    near: [7, 1, 11, [-2, -5, -2, 1][n & 3]],
    far: [-10, 5, -8, 9],
    prop(b) {
      const [x, y] = at(11, [-2, -5, -2, 1][n & 3])
      b.line(black, x, y, x + 7, y - 6, 2)
      b.line(white, x + 1, y - 1, x + 7, y - 6)
    },
  })),
]

/** A father, and who sees more than everybody else from his shoulders. */
export const father = visitor({ cloth: 'middle', hair: hairs.black, worn: beard })
export const small = children[1]
