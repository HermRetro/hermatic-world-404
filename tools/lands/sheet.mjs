// A canvas for Node: whole pixels, plain colours, pictures laid on each other. Enough for everything that
// is painted with a brush, and much quicker than a browser. Tests and papers.mjs paint on it.
//
//   globalThis.OffscreenCanvas = Sheet
const colors = new Map()
function rgba(style) {
  let found = colors.get(style)
  if (found) return found
  const hex = /^#([0-9a-f]{3,8})$/i.exec(style)?.[1]
  if (!hex) throw Error('Only colours like #ffcc87 can be painted here, not ' + style)
  const full = hex.length < 6 ? [...hex].map((one) => one + one).join('') : hex
  found = [0, 2, 4, 6].map((n) => (n < full.length ? parseInt(full.slice(n, n + 2), 16) : 255))
  colors.set(style, found)
  return found
}

export class Sheet {
  constructor(width, height) {
    this.width = width
    this.height = height
    /** Red, green, blue and how solid it is, for every pixel. */
    this.data = new Uint8ClampedArray(width * height * 4)
    this.context = new Ink(this)
  }
  getContext() {
    return this.context
  }
}

class Ink {
  constructor(canvas) {
    this.canvas = canvas
    this.fillStyle = '#000'
    this.globalAlpha = 1
    this.x = 0
    this.y = 0
    this.stack = []
  }
  save() {
    const { fillStyle, globalAlpha, x, y } = this
    this.stack.push({ fillStyle, globalAlpha, x, y })
  }
  restore() {
    Object.assign(this, this.stack.pop())
  }
  translate(x, y) {
    this.x += x
    this.y += y
  }
  #dot(u, v, [r, g, b, a], strength) {
    const { data, width } = this.canvas
    const at = (v * width + u) * 4
    const over = (a / 255) * strength
    const under = (data[at + 3] / 255) * (1 - over)
    const solid = over + under
    if (!solid) return
    data[at] = (r * over + data[at] * under) / solid
    data[at + 1] = (g * over + data[at + 1] * under) / solid
    data[at + 2] = (b * over + data[at + 2] * under) / solid
    data[at + 3] = solid * 255
  }
  #each(x, y, w, h, use) {
    const { width, height } = this.canvas
    const [left, top] = [Math.round(x + this.x), Math.round(y + this.y)]
    for (let v = Math.max(0, top); v < Math.min(height, top + h); v++)
      for (let u = Math.max(0, left); u < Math.min(width, left + w); u++) use(u, v, u - left, v - top)
  }
  fillRect(x, y, w, h) {
    const color = rgba(this.fillStyle)
    this.#each(x, y, w, h, (u, v) => this.#dot(u, v, color, this.globalAlpha))
  }
  clearRect(x, y, w, h) {
    const { data, width } = this.canvas
    this.#each(x, y, w, h, (u, v) => data.fill(0, (v * width + u) * 4, (v * width + u) * 4 + 4))
  }
  /** As in a browser: `(image, x, y)`, `(image, x, y, w, h)` or `(image, from…, to…)`. */
  drawImage(image, ...at) {
    if (at.length < 8) at = [0, 0, image.width, image.height, ...at]
    const [sx, sy, sw, sh, x, y, w = sw, h = sh] = at
    this.#each(x, y, w, h, (u, v, i, j) => {
      const from = [sx + Math.floor((i * sw) / w), sy + Math.floor((j * sh) / h)]
      if (from[0] < 0 || from[1] < 0 || from[0] >= image.width || from[1] >= image.height) return
      const n = (from[1] * image.width + from[0]) * 4
      this.#dot(u, v, image.data.subarray(n, n + 4), this.globalAlpha)
    })
  }
}
