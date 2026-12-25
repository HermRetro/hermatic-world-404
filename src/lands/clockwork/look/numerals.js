// Roman numerals, small: seven pixels high for plates and five for tags. Four is written as on the great dial.
export const romans = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
/** The numeral of an hour from 0 to 23. */
export const roman = (hour) => romans[Math.floor(hour) % 12]

const wideOf = (one, tall) => (one === 'I' ? 1 : tall > 5 ? 5 : 3)
export const widthOf = (word, tall = 5) =>
  [...word].reduce((sum, one) => sum + wideOf(one, tall) + 1, -1)

/** Writes one with its middle at `x` and its upper edge at `y`. */
export function numeral(d, word, x, y, color, tall = 5) {
  let u = x - (widthOf(word, tall) >> 1)
  for (const one of word) {
    const wide = wideOf(one, tall)
    for (let v = 0; v < tall; v++) {
      const part = v / (tall - 1)
      const mid = (wide - 1) / 2
      if (one === 'I') d(color, u, y + v)
      else if (one === 'V')
        for (const s of [-1, 1]) d(color, u + mid + s * Math.round(mid * (1 - part)), y + v)
      else for (const s of [-1, 1]) d(color, u + Math.round(mid + s * mid * (1 - 2 * part)), y + v)
    }
    u += wide + 1
  }
}
