import { lying } from './letters.js'

// What has fallen here for as long as anybody can think: letters, buttons, coins, a key now and then.
const warm = [
  ['#fff3bb', '#ffcc87'],
  ['#ffcc87', '#c9a08a'],
  ['#c9a08a', '#9f514b'],
  ['#c57351', '#694459'],
  ['#a9a2c0', '#605878'],
]
const ink = '#2b2a4d'
const signs = 'AaBbCDdeEFfghHKkmMNnoPpRrSstTuvWwXxyz&'

function letter(b, s, x, y) {
  const name = signs[Math.floor(s.chance() * signs.length)]
  const rows = lying(name === '&' ? 'S' : name, Math.floor(s.chance() * 4))
  const [light, shade] = warm[Math.floor(s.chance() * warm.length)]
  const scale = s.chance() < 0.3 ? 3 : 2
  const [w, h] = [rows[0].length * scale, rows.length * scale]
  const [left, top] = [Math.round(x - w / 2), Math.round(y - h)]
  const each = (draw) =>
    rows.forEach((row, j) =>
      [...row].forEach((on, i) => on === '#' && draw(left + i * scale, top + j * scale)),
    )
  each((u, v) => b.d(ink, u - 1, v - 1, scale + 2, scale + 2))
  each((u, v) => b.d(shade, u, v, scale, scale))
  each((u, v) => b.d(light, u, v, scale, 1))
}

function button(b, s, x, y) {
  const r = 3 + Math.floor(s.chance() * 3)
  const [light, shade] = warm[Math.floor(s.chance() * warm.length)]
  b.disk(ink, x, y, r + 1)
  b.disk(shade, x, y, r)
  b.disk(light, x, y - 1, r - 1)
  b.disk(shade, x, y, r - 2)
  b.d(ink, x - 1, y, 1, 1)
  b.d(ink, x + 1, y, 1, 1)
}

function key(b, x, y) {
  b.disk(ink, x - 6, y - 3, 4)
  b.disk('#ffcc87', x - 6, y - 3, 3)
  b.disk(ink, x - 6, y - 3, 1)
  b.d(ink, x - 3, y - 5, 13, 4)
  b.d('#ffcc87', x - 3, y - 4, 12, 1)
  b.d('#c57351', x - 3, y - 3, 12, 1)
  for (const u of [4, 7]) b.d('#c57351', x + u, y - 2, 2, 3)
}

/** Everything the heap is made of, half sunk in it: near its upper edge and here and there further in. */
export function heaped() {
  function pass(b, s, k) {
    if (!(s.flags & k.solid) || s.stuff !== 4) return
    const top = s.open(0, -1)
    // Deeper in it is too dark to tell them apart.
    if (!top && (s.chance() < 0.45 || !s.open(0, -2))) return
    for (let n = 0; n < (top ? 2 : 1); n++) {
      const x = s.x + s.chance() * 16 - 8
      // On the ground they lie just deep enough that nobody would stumble over them.
      const y = top ? s.floor(x - s.x + 8) + 9 + s.chance() * 5 : s.y + s.chance() * 16
      const which = s.chance()
      if (which < 0.6) letter(b, s, x, y)
      else if (which < 0.93) button(b, s, x, y - 4)
      else key(b, x, y)
    }
  }
  pass.along = 3
  pass.across = 3
  return pass
}
