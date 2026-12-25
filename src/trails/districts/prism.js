import { cream, ink, peach, plum } from '../../art/brush.js'

const colours = ['#f88684', '#ffad67', '#f9ec9e', '#93ddb3', '#6edfd9', '#85aaec', '#c899ea']

function shard({ d }, f, x, height, tilt, cold) {
  const y = f.ground(x)
  for (let j = 0; j <= height; j++) {
    const u = x + Math.round(tilt * (1 - j / height))
    const w = Math.floor(Math.min(j * 0.52, height * 0.17))
    const h = j === height ? 14 : 1
    d(ink, u - w - 1, y - height + j, w * 2 + 3, h)
    d(cold ? '#5479a3' : '#307786', u - w, y - height + j, w * 2 + 1, h)
    d(cold ? '#9ecfea' : '#60c1be', u - w, y - height + j, w + 1, h)
    if (j < height * 0.42) d('#ddfff6', u - w, y - height + j, 2)
  }
}

function sun({ d, disk }, x, y, color) {
  disk(ink, x, y, 7)
  disk(color, x, y, 4)
  disk(ink, x, y, 2)
  for (let i = 0; i < 8; i++)
    d(color, x + Math.cos((i * Math.PI) / 4) * 6, y + Math.sin((i * Math.PI) / 4) * 6, 2, 2)
}

export function vein(b, f, x, y, removed) {
  if (f.layer === 'land') {
    for (const [offset, h, tilt] of [
      [-22, 29, -8],
      [-13, 60, -7],
      [16, 46, 13],
      [27, 22, 8],
    ])
      shard(b, f, x + offset, h, tilt, false)
    b.rock(x, y + 5, 23, 28)
    return
  }
  if (removed) {
    b.line(ink, x - 11, y - 12, x + 6, y - 22, 3)
    b.line('#85dddc', x - 11, y - 12, x + 6, y - 22)
  } else {
    b.disk('#8dffff27', x, y - 25, 18)
    b.disk('#5cbec5', x, y - 25, 10)
    sun(b, x, y - 25, cream)
    b.d('#e5fff8', x - 6, y - 32 + 2 * Math.sin(f.t * 4), 4)
  }
}

function mount(b, x, y) {
  b.rock(x, y + 12, 21, 26, [ink, '#293057', '#506287', '#b9dbec'])
  b.post(x, y - 9, 35)
  b.disk(ink, x, y - 43, 18)
  b.disk('#be7e6a', x, y - 43, 16)
  b.disk(plum, x, y - 43, 14)
  for (let i = 0; i < 6; i++) b.d('#ffdeb6', x - 8 + i * 3, y - 59, 3, 3)
}

export function lens(b, f, x, y, ready) {
  if (f.layer === 'land') return mount(b, x, y)
  const v = y - 43
  if (ready) {
    b.disk('#7adacb', x, v, 12)
    b.disk('#297d95', x + 3, v + 2, 9)
    b.d(cream, x - 7, v - 8, 5, 2)
    b.d(cream, x - 9, v - 6, 2, 5)
    const a = (f.t * 0.7) % 1
    b.disk('#adfff736', x, v, 14 + 5 * a)
    b.disk(cream, x + 6, v - 1, 2)
    for (let i = 0; i < 12; i++)
      b.d(i < 4 ? '#fafcd487' : i < 8 ? '#fafcd451' : '#fafcd425', x + 7 + i * 2, v - i, 2, 1)
  } else sun(b, x, v, peach)
}

export function mirror(b, f, x, y, aligned) {
  if (f.layer === 'land') {
    mount(b, x, y)
    for (const [offset, h, tilt] of [
      [58, 40, -8],
      [75, 74, -6],
      [87, 58, 8],
      [99, 25, 3],
    ])
      shard(b, f, x + offset, h, tilt, true)
    return
  }
  const v = y - 43,
    lit = f.done('prism-lens')
  const tilt = aligned ? 1 - Math.min(1, f.age('prism-mirror') * 2) : 1
  b.disk(lit ? '#8daed2' : '#645a71', x, v, 12)
  b.line(lit ? cream : '#b29899', x - 9, v + 7 - tilt * 14, x + 8, v - 8 + tilt * 16, 2)
  if (!lit) return
  b.disk(cream, x, v, 2)
  if (tilt === 0) {
    for (let k = 0; k < colours.length; k++) {
      // Spread across the far ice face. Short horizontal strips keep the
      // seven-ray fan inexpensive even on the software renderer.
      const end = f.ground(x + 75) - 55 + 5 * k
      for (let i = 0; i < 13; i++) {
        const row = Math.round(v + ((end - v) * i) / 13)
        b.d(colours[k] + '80', x + 1 + i * 6, row, 6, 1 + Math.floor(i / 4))
      }
      b.d(colours[k], x + 71, end, 7, 4)
      b.d(cream, x + 71 + ((k * 3) % 7), end + Math.sin(f.t * 2 + k), 2, 2)
    }
  }
}
