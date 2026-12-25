// Pictures without a browser: a sheet of pixels, small letters, and a PNG at the end.
// Used by plan.mjs and explore.mjs.
import { writeFileSync } from 'node:fs'
import { crc32, deflateSync } from 'node:zlib'

// Letters five wide and seven tall, one byte for every column, top pixel first.
const first = 32
const glyphs = Buffer.from(
  '000000000000005f00000007000700147f147f14242a7f2a12231308646236495522500005030000001c2241' +
    '000041221c00082a1c2a0808083e080800503000000808080808006060000020100804023e5149453e' +
    '00427f400042615149462141454b311814127f1027454545393c4a49493001710905033649494936' +
    '064949291e003636000000563600000008142241141414141441221408000201510906324979413e' +
    '7e1111117e7f494949363e414141227f4141221c7f494949417f090901013e414151327f0808087f' +
    '00417f41002040413f017f081422417f404040407f0204027f7f0408107f3e4141413e7f09090906' +
    '3e4151215e7f09192946464949493101017f01013f4040403f1f2040201f7f2018207f6314081463' +
    '0304780403615149454300007f4141020408102041417f000004020102044040404040' +
    '00010204002054545478' +
    '7f484444383844444420384444487f3854545418087e0901020814545' +
    '43c7f0804047800447d40002040443d00' +
    '007f10284400417f40007c041804787c0804047838444444387c141414080814141' +
    '87c7c080404084854545420043f4440203c4040207c1c2040201c3c4030403c44281028440c5050503c' +
    '4464544c44' +
    '000836410000007f000000413608000201020402',
  'hex',
)

const parse = (hex) => {
  const n = parseInt(hex.slice(1, 7), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

/** A sheet of pixels with its own zero in the upper left corner. */
export function picture(width, height, back = '#11172f') {
  const data = Buffer.alloc(width * height * 3)
  const known = new Map()
  const tone = (hex) => known.get(hex) ?? known.set(hex, parse(hex)).get(hex)

  /** Fills a rectangle. `strength` below 1 lets what is there show through. */
  function d(color, x, y, w = 1, h = 1, strength = 1) {
    const [r, g, b] = tone(color)
    const x0 = Math.max(0, Math.round(x))
    const y0 = Math.max(0, Math.round(y))
    const x1 = Math.min(width, Math.round(x + w))
    const y1 = Math.min(height, Math.round(y + h))
    for (let v = y0; v < y1; v++) {
      for (let i = (v * width + x0) * 3, end = (v * width + x1) * 3; i < end; i += 3) {
        data[i] += (r - data[i]) * strength
        data[i + 1] += (g - data[i + 1]) * strength
        data[i + 2] += (b - data[i + 2]) * strength
      }
    }
  }

  function line(color, x0, y0, x1, y1, thick = 1, dash = 0) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))))
    for (let i = 0; i <= steps; i++) {
      if (dash && Math.floor(i / dash) % 2) continue
      d(color, x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps, thick, thick)
    }
  }

  function frame(color, x, y, w, h, thick = 1) {
    d(color, x, y, w, thick)
    d(color, x, y + h - thick, w, thick)
    d(color, x, y, thick, h)
    d(color, x + w - thick, y, thick, h)
  }

  /** Writes a line of text; `on` lays a plate under it. Returns its width. */
  function text(words, x, y, { color = '#fff3bb', on = null, scale = 1 } = {}) {
    const long = words.length * 6 * scale
    if (on) d(on, x - 2, y - 2, long + 3, 7 * scale + 4)
    for (const [n, char] of [...words].entries()) {
      const code = char.charCodeAt(0) - first
      const at = (code >= 0 && code < glyphs.length / 5 ? code : 31) * 5
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 7; j++)
          if (glyphs[at + i] & (1 << j)) d(color, x + (n * 6 + i) * scale, y + j * scale, scale, scale)
    }
    return long
  }

  d(back, 0, 0, width, height)
  return { width, height, data, d, line, frame, text, png, save: (file) => writeFileSync(file, png()) }

  function png() {
    const raw = Buffer.alloc((width * 3 + 1) * height)
    for (let v = 0; v < height; v++)
      data.copy(raw, v * (width * 3 + 1) + 1, v * width * 3, (v + 1) * width * 3)
    const head = Buffer.alloc(13)
    head.writeUInt32BE(width, 0)
    head.writeUInt32BE(height, 4)
    head.set([8, 2, 0, 0, 0], 8)
    return Buffer.concat([
      Buffer.from('89504e470d0a1a0a', 'hex'),
      chunk('IHDR', head),
      chunk('IDAT', deflateSync(raw)),
      chunk('IEND', Buffer.alloc(0)),
    ])
  }
}

function chunk(name, body) {
  const named = Buffer.concat([Buffer.from(name), body])
  const result = Buffer.alloc(named.length + 8)
  result.writeUInt32BE(body.length, 0)
  named.copy(result, 4)
  result.writeUInt32BE(crc32(named), named.length + 4)
  return result
}
