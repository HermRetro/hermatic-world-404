import { still } from '../../kit/paint/decor.js'

const [ink, shade, stone, light] = ['#2a2440', '#8a6552', '#c99e78', '#ffe3a3']
export const engraved = ink

/** A slab of the tower's own stone to write on, drawn once, with a line around the words. */
export const tablet = (wide, high) =>
  still(wide, high, ({ d }) => {
    d(ink, 0, 0, wide, high)
    d(shade, 1, 1, wide - 2, high - 2)
    d(stone, 1, 1, wide - 4, high - 4)
    d(light, 1, 1, wide - 3, 1)
    d(light, 1, 1, 1, high - 3)
    d(shade, 5, 4, wide - 10, 1)
    d(shade, 5, high - 6, wide - 10, 1)
    // A corner has gone.
    for (let v = 0; v < 5; v++) d(shade, wide - 7 + v, v + 1, 6 - v, 1)
  })
