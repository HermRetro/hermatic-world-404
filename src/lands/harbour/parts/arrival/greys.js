import { tones } from '../../../kit/paint/oldpage.js'

// A crowd in four greys falls apart into dots when every coat is dithered. Colours that are sorted by hand come out
// as plain areas, so twelve people beside each other stay twelve people.
const light = (hex) => [1, 3, 5].map((n) => parseInt(hex.slice(n, n + 2), 16))

/** The one of the four tones of the old page that is nearest to a colour. */
export function aged(color) {
  const [r, g, b] = light(color)
  const value = r * 0.3 + g * 0.59 + b * 0.11
  return tones[value < 50 ? 0 : value < 118 ? 1 : value < 180 ? 2 : 3]
}
