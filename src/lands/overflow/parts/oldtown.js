import { tones } from '../../kit/paint/oldpage.js'
import { decor } from '../../kit/paint/decor.js'

// What the pieces were before they were pieces, on the old page: a bin that was a tub of geraniums, a cabinet that
// was the counter of a café, and railings along two bridges.
const [dark, dim, pale, light] = tones

const then = (w, h, paint, layer = 2) => ({
  kind: { ...decor({ w, h, paint, layer }), era: 'then' },
  era: 'then',
  w,
  h,
  free: true,
})

/** A bottom for the bin and what grew in it. Its square is that of the bin. */
export const geraniums = () =>
  then(128, 124, ({ d, disk, line }, w, h) => {
    d(dark, 10, h - 10, w - 20, 10)
    d(pale, 11, h - 9, w - 22, 4)
    d(dim, 11, h - 5, w - 22, 4)
    for (let n = 0; n < 9; n++) {
      const [x, y] = [14 + n * 12, 12 + ((n * 7) % 11)]
      line(dark, x, y, 18 + n * 11, 34, 2)
      for (const [u, v] of [[-5, 8], [5, 12], [-3, 17]]) disk(n % 2 ? dim : pale, x + u, y + v, 4, 3) // prettier-ignore
      disk(dark, x, y, 5)
      disk(light, x, y, 4)
      d(pale, x - 1, y, 3, 2)
    }
  })

/** Cups, a cake under glass and a till on the cabinet. Its square is the foot of the cabinet. */
export const cafe = () =>
  then(240, 128, ({ d, disk, line }, w, h) => {
    const top = h - 82
    d(dark, 2, top - 4, w - 4, 6)
    d(light, 3, top - 3, w - 6, 3)
    for (let u = 6; u < w - 14; u += 16) {
      d(u % 32 === 6 ? light : dim, u, top + 3, 16, 9)
      d(dark, u, top + 12, 16, 1)
    }
    for (const u of [22, 40, 58, 190]) {
      d(dark, u, top - 13, 11, 9)
      d(light, u + 1, top - 12, 8, 7)
      d(dark, u + 10, top - 11, 3, 5)
      line(pale, u + 4, top - 16, u + 6, top - 21, 1)
    }
    disk(dark, 108, top - 8, 20, 18)
    disk(pale, 108, top - 8, 18, 16)
    d(dark, 88, top - 5, 41, 3)
    d(dark, 96, top - 14, 24, 9)
    d(light, 97, top - 13, 22, 3)
    d(dim, 97, top - 9, 22, 3)
    d(dark, 146, top - 26, 26, 22)
    d(pale, 147, top - 25, 24, 20)
    d(light, 151, top - 22, 16, 5)
    for (let n = 0; n < 6; n++) d(dark, 151 + (n % 3) * 6, top - 14 + (n > 2 ? 5 : 0), 3, 3)
  })

/** A railing along `long` pixels of a bridge. */
export const railing = (long) =>
  then(long, 26, ({ d }, w, h) => {
    d(dark, 0, 0, w, 4)
    d(light, 0, 1, w, 1)
    for (let u = 0; u < w; u += 8) {
      d(dark, u, 4, 3, h - 4)
      d(pale, u + 1, 4, 1, h - 5)
    }
    for (const u of [0, w - 5]) {
      d(dark, u, 0, 5, h)
      d(light, u + 1, 1, 2, h - 2)
    }
  })
