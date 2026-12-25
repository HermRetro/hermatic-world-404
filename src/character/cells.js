// Her drawings are made of cells: black, white or nothing.
export const K = 1
export const W = 2
const signs = { K, W }

export const cells = (rows) => rows.map((row) => [...row].map((sign) => signs[sign] ?? 0))

export const stamp = (put, rows, x, y, mirrored = false) => {
  for (const [j, row] of rows.entries())
    for (const [i, value] of row.entries())
      if (value) put(x + (mirrored ? row.length - i - 1 : i), y + j, value)
}

// The whole cells between two points, for a brush two cells wide.
export function trace(path, touch) {
  for (let n = 1; n < path.length; n++) {
    const [x0, y0] = path[n - 1]
    const [x1, y1] = path[n]
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)
    for (let i = 0; i <= steps; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / steps)
      const y = Math.round(y0 + ((y1 - y0) * i) / steps)
      for (const [u, v] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ])
        touch(x + u, y + v)
    }
  }
}
