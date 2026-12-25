// The world is laid in squares of this many pixels, counted from the lower left corner.
export const size = 16

export const paper = '#111939'
export const plan = {
  land: '#141f4d',
  line: '#22316c',
  dot: '#34468a',
  edge: '#6d97ea',
  idea: '#4663b4',
}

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
      let seen = 0,
        all = 0
      const sum = [0, 0, 0]
      for (let j = Math.max(0, y); j < y + size; j += 2)
        for (let i = x; i < Math.min(W, x + size); i += 2) {
          const at = (j * W + i) * 4
          all++
          if (data[at + 3] < 128) continue
          seen++
          for (let k = 0; k < 3; k++) sum[k] += data[at + k]
        }
      if (!seen) continue
      const color = 'rgb(' + sum.map((n) => Math.round(n / seen)).join() + ')'
      cells.push({ c, r, x, y, color, share: seen / all })
    }
  return cells
}

/** Finds the separate things on a sheet. Wide ones come apart into upright strips. */
export function pieces(sheet, strip = 16) {
  const { width: W, height: H } = sheet
  const { data } = sheet.getContext('2d').getImageData(0, 0, W, H)
  const step = 4
  const cols = Math.ceil(W / step),
    rows = Math.ceil(H / step)
  const full = new Uint8Array(cols * rows)
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      if (data[(y * W + x) * 4 + 3] > 90) full[Math.floor(y / step) * cols + Math.floor(x / step)] = 1
  const boxes = []
  for (let start = 0; start < full.length; start++) {
    if (full[start] !== 1) continue
    const found = [start]
    full[start] = 2
    for (const at of found)
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const c = (at % cols) + dx,
            r = Math.floor(at / cols) + dy
          if (c < 0 || r < 0 || c >= cols || r >= rows || full[r * cols + c] !== 1) continue
          full[r * cols + c] = 2
          found.push(r * cols + c)
        }
    const strips = new Map()
    const left = Math.min(...found.map((at) => at % cols))
    const right = Math.max(...found.map((at) => at % cols))
    const width = right - left > 18 ? strip / step : right - left + 1
    for (const at of found) {
      const n = Math.floor(((at % cols) - left) / width)
      const r = Math.floor(at / cols)
      const [top, bottom] = strips.get(n) ?? [r, r]
      strips.set(n, [Math.min(top, r), Math.max(bottom, r)])
    }
    for (const [n, [top, bottom]] of strips)
      boxes.push({
        x: (left + n * width) * step,
        y: top * step,
        w: width * step,
        h: (bottom - top + 1) * step,
      })
  }
  return boxes
}
