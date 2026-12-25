import { thing } from './things.js'

// What was held by something when it fell is still hanging by it: plugs on their cords, keys on strings, a
// spoon on a chain. They come out of the roofs instead of the stone teeth other caves have.
const ink = '#131a38'
const cords = ['#3d4f7c', '#605878', '#4a5d8c']
const pale = ['#7e8fb8', '#4a5d8c', '#c4d3e4']
const violet = ['#8d84a8', '#605878', '#d5cede']
const things = ['key', 'spoon', 'cup', 'kettle', 'boot', 'umbrella', 'bottle', 'lamp']

function plug(b, x, y) {
  b.d(ink, x - 4, y - 1, 9, 11)
  b.d('#605878', x - 3, y, 7, 7)
  b.d('#a9a2c0', x - 3, y, 7, 1)
  for (const u of [-2, 2]) b.d('#c4d3e4', x + u, y + 7, 1, 4)
}

function hanger(b, x, y) {
  b.d('#a9bfd6', x, y, 1, 4)
  b.line('#a9bfd6', x, y + 4, x - 11, y + 11)
  b.line('#a9bfd6', x, y + 4, x + 11, y + 11)
  b.d('#6f86ad', x - 11, y + 11, 23, 1)
}

// Where something will stand or move that needs the air for itself: `[left, right, top, bottom]` in columns
// and rows of the land. The cabinet and the frame in the Margin, the comb, the pictures of the First Six, the place of
// the Window, the boxes, the hillside.
const clear = [
  [11, 37, 28, 36],
  [46, 78, 12, 28],
  [127, 143, 4, 14],
  [150, 160, 20, 30],
  [160, 200, 40, 56],
  [206, 235, 22, 56],
]

/** For `growth({ roof })`. Hangs only where there is room to walk below. */
export function dangling(b, s, k, { land }) {
  // Never two so close that they would tangle.
  if (s.col % 4 || s.chance() > 0.3) return
  const [c, r] = [s.col - land.col0, s.row - land.row0]
  if (clear.some(([left, right, top, bottom]) => c >= left && c < right && r >= top - 1 && r < bottom))
    return
  let free = 1
  while (free < 9 && s.open(0, free)) free++
  if (free < 5) return
  const u = 2 + s.chance() * 11
  const x = Math.round(s.x - 8 + u)
  const top = s.roof(u) - 2
  const long = 9 + s.chance() * Math.min(54, (free - 4) * 16)
  const cord = cords[Math.floor(s.chance() * cords.length)]
  b.d(ink, x - 2, top - 1, 5, 5)
  b.d(cord, x - 1, top, 3, 2)
  for (let v = 0; v < long; v++)
    b.d(cord, x + Math.round(Math.sin(v * 0.17 + s.col) * 0.8), top + v, 1, 1)
  const which = s.chance()
  if (which < 0.34) plug(b, x, top + long)
  else if (which < 0.5) hanger(b, x, top + long - 1)
  else {
    const name = things[Math.floor(s.chance() * things.length)]
    const size = name === 'spoon' || name === 'key' ? 16 : 19
    // It hangs by its upper end, whatever that was meant to be.
    const at = { x, y: top + long + size / 2 - 2, size, turn: s.chance() * 0.08 - 0.04 }
    thing(b, name, { ...at, size: size + 3, tones: [ink, ink, ink] })
    thing(b, name, { ...at, tones: s.chance() < 0.5 ? pale : violet })
  }
}
