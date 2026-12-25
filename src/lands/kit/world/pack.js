// Many small numbers as one short text, for `land.kept`: a drawing, a walk, a row of drawers.
const signs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
const valueOf = new Map([...signs].map((sign, n) => [sign, n]))
const per = 6
const widest = 30

/**
 * Writes whole numbers from 0 on as a text, each with as few bits as the largest needs: 4200 numbers
 * below 8 become 2102 signs. The first two signs say how wide a number is and how much is left over.
 * @param {ArrayLike<number>} numbers
 */
export function pack(numbers) {
  let width = 1
  for (const n of Array.from(numbers)) {
    if (!Number.isInteger(n) || n < 0 || n >= 2 ** widest) throw Error('Only whole numbers fit: ' + n)
    while (n >= 2 ** width) width++
  }
  let text = ''
  let open = 0
  let space = per
  for (let i = 0; i < numbers.length; i++)
    for (let bit = width - 1; bit >= 0; bit--) {
      open = open * 2 + (Math.floor(numbers[i] / 2 ** bit) % 2)
      if (--space) continue
      text += signs[open]
      open = 0
      space = per
    }
  const over = space % per
  if (over) text += signs[open * 2 ** over]
  return signs[width] + signs[over] + text
}

/**
 * Reads such a text back. Give the `length` the list must have: what is missing becomes 0. A text that
 * cannot be read gives an empty list, or one of nothing but 0.
 * @param {string} text
 */
export function unpack(text, length = null) {
  const numbers = read(typeof text === 'string' ? text : '')
  if (length === null) return numbers
  return Array.from({ length }, (_, i) => numbers[i] ?? 0)
}

function read(text) {
  const [width, over, ...rest] = Array.from(text, (sign) => valueOf.get(sign) ?? NaN)
  const count = (rest.length * per - over) / width
  if (!(width >= 1 && width <= widest && over < per) || !Number.isInteger(count)) return []
  if (rest.some(Number.isNaN)) return []
  const bitAt = (n) => (rest[Math.floor(n / per)] >> (per - 1 - (n % per))) & 1
  return Array.from({ length: count }, (_, i) => {
    let value = 0
    for (let bit = 0; bit < width; bit++) value = value * 2 + bitAt(i * width + bit)
    return value
  })
}
