// The world is laid in squares of this many pixels, counted from the lower left corner.
export const size = 16

export const paper = '#111939'
export const edge = '#719bf4'

/** The same number between 0 and 1 for the same question, always. */
export function chance(n) {
  let m = Math.imul(n ^ (n >>> 16), 0x45d9f3b)
  m = Math.imul(m ^ (m >>> 16), 0x45d9f3b)
  return ((m ^ (m >>> 16)) >>> 0) / 4294967296
}

/** Some browsers refuse to tell what has been painted. */
export function legible(sheet) {
  try {
    return !!sheet.getContext('2d').getImageData(0, 0, 1, 1)
  } catch {
    return false
  }
}

/** Cuts a picture into its squares and leaves out the empty ones. */
export function cut(sheet) {
  const { width: W, height: H } = sheet
  const { data } = sheet.getContext('2d').getImageData(0, 0, W, H)
  const cells = []
  for (let r = 0; r * size < H; r++)
    for (let c = 0; c * size < W; c++) {
      const x = c * size
      const y = H - (r + 1) * size
      let seen = 0
      const sum = [0, 0, 0]
      for (let j = Math.max(0, y); j < y + size; j += 2)
        for (let i = x; i < Math.min(W, x + size); i += 2) {
          const at = (j * W + i) * 4
          if (data[at + 3] < 128) continue
          seen++
          for (let k = 0; k < 3; k++) sum[k] += data[at + k]
        }
      if (!seen) continue
      const color = 'rgb(' + sum.map((n) => Math.round(n / seen)).join() + ')'
      cells.push({ x, y, color })
    }
  return cells
}
