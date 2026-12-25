import { mock } from 'node:test'

const canvasOf = (told) => {
  const image = { width: 1, height: 1, pixels: null, calls: [], drawn: [] }
  const ctx = new Proxy(
    { canvas: image },
    {
      get: (own, name) => {
        if (name in own) return own[name]
        if (name === 'getTransform') return () => ({ a: 1, d: 1, e: 0, f: 0 })
        if (name === 'createImageData')
          return (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) })
        if (name === 'getImageData')
          return (x, y, w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) })
        if (name === 'putImageData') return ({ data }) => (image.pixels = new Uint32Array(data.buffer))
        return (...call) => {
          image.calls.push([name, ...call].filter((v) => typeof v !== 'object').join())
          if (name !== 'drawImage') return
          image.drawn.push(call[0])
          told(...call, own.globalAlpha ?? 1)
        }
      },
      set: (own, name, value) => ((own[name] = value), true),
    },
  )
  return Object.assign(image, { getContext: () => ctx })
}

/**
 * A page on which every pixel takes time, so that a test can tell how long a frame was without looking at a real
 * clock. `price` is what one pixel costs in milliseconds; `spend()` has to be called for every one.
 */
export function slow({ price = 1 / 500 } = {}) {
  const before = globalThis.document
  let now = 0
  const copies = []
  globalThis.document = /** @type {any} */ ({
    createElement: () => canvasOf(() => {}),
    querySelector: () => null,
  })
  const clock = mock.method(performance, 'now', () => now)
  return {
    /** Every copy of a picture onto the screen: the picture, where, and how strong. */
    copies,
    screen: canvasOf((image, ...box) => copies.push([image, ...box])),
    spend: () => void (now += price),
    now: () => now,
    end() {
      clock.mock.restore()
      globalThis.document = before
    },
  }
}
