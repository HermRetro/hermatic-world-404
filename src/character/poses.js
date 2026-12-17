import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { drawHead, drawShirt, strideArms } from './outfit.js'

// Coordinates in the portrait's two-pixel grid. The soles end at row 38.
// Each pair of legs starts at the hem, so lowering the hips keeps the boots planted.
const standing = [
  '...WKKWWKWWKWW...',
  '....WKWWKWWKW....',
  '....WKWWKWWKW....',
  '....WKWWKWWKW....',
  '....WKWWKKWWKW...',
  '....WKWWKKWWKW...',
  '....WKKKKKKKKW...',
  '....WKKKKWKKKW...',
  '.....WWWW.WWW....',
]
const stride = [
  '...WKKWWKWWKKW...',
  '...WKWWKKKWWKW...',
  '..WKWWKW.WKWWKW..',
  '..WKWWKW.WKWWKW..',
  '.WKWWKW...WKWWKW.',
  '.WKKKKW...WKKKKW.',
  'WKKKKKW....WKKKKW',
  '.WWWWW......WWWW.',
]
const toeOff = [
  '...WKKWWKWWKKW...',
  '...WKWWKKKWWKW...',
  '...WKWWK.WKWWKW..',
  '...WKWWK..WKWWKW.',
  '...WKWWK..WKKKKW.',
  '...WKWWK...WKKKW.',
  '..WKKKKW....WKKW.',
  '..WKKKKW.....WW..',
  '...WWWW..........',
]
const passing = [
  '....WKKWWKWWKW...',
  '.....WKWWKWWKW...',
  '.....WKWWKWWKW...',
  '.....WKWWKKWWKW..',
  '.....WKWWKWKKKKW.',
  '.....WKWWKWKKKKW.',
  '.....WKWWKW.WWW..',
  '....WKKKKKW......',
  '....WKKKKKW......',
  '.....WWWWW.......',
]
const rung = [
  '...WKWWKKWWKKWW..',
  '...WKWWKKWWWWKKW.',
  '..WKWWKW.WKKWWKW.',
  '..WKWWKW.WKKKKKW.',
  '..WKWWKW.WKKKKKW.',
  '..WKWWKW..WWWWW..',
  '.WKKKKKW.........',
  '.WKKKKKW.........',
  '..WWWWW..........',
]
const bend = [
  '..WKKWWWKKWWWKKW.',
  '.WKWWWKK.KKWWWKW.',
  '.WKWWKW...WKWWKW.',
  '..WKWWKW..WKWWKW.',
  '..WKKKKW..WKKKKW.',
  '.WKKKKKW.WKKKKKW.',
  '..WWWWW...WWWWW..',
]
const crouch = [
  '..WKKWWWKKWWWKKW.',
  '.WKWKKKKKKWWWWKW.',
  '.WKWWKW..WKKWWKW.',
  '..WKKKKW..WKKKKW.',
  '.WKKKKKW.WKKKKKW.',
  '..WWWWW...WWWWW..',
]
const kneeling = [
  '.WKKKWWWKKKKKKWW.',
  'WKWWWKKKKWWWWWKKW',
  'WKWWKW.WKWWWWKKKW',
  'WKKKKW..WKKKKKKKW',
  '.WWWW....WWWWWWW.',
]
const skirt = ['.WKKKKKKKKKW.', 'WKKKKKKKKKKKW', 'WKWKKKKKKKKKW']
const grip = ['low', 'reach', 'lift', 'hold', 'high']

// Looping actions use signed beats for the two sides of a stride. For gestures,
// a zero beat hands control back to the exact incoming movement or idle frame.
const beats = {
  climb: [2, 1, 0, -1, -2, -1, 0, 1, 2],
  push: [1, 2, 3, 2, 1, -2, -3, -2, 1],
  step: [1, 2, 3, 4, -1, -2, -3, -4, 1],
  kneel: [0, 1, 2, 3, 4, 4, 4, 3, 2, 1, 0],
  reach: [0, 1, 2, 3, 4, 3, 2, 1, 0],
  duck: [0, 1, 2, 3, 3, 3, 2, 1, 0],
  shake: [0, 1, 2, 3, 4, 5, 6, 7, 8, 0],
  look: [0, 1, 2, 3, 4, 4, 3, 2, 1, 0],
}

function draw(kind, beat) {
  const image = canvas(104, 104)
  const ctx = image.getContext('2d')
  const n = Math.abs(beat)
  const side = Math.sign(beat)
  function block(x, y, w, h, color) {
    ctx.fillStyle = color
    ctx.fillRect(28 + x, 18 + y, w, h)
  }
  function stamp(rows, x, y, flip = false) {
    const width = flip ? Math.max(...rows.map((row) => row.length)) : 0
    for (const [j, row] of rows.entries()) {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === '.') continue
        const dx = flip ? width - i - 1 : i
        block((x + dx) * 2, (y + j) * 2, 2, 2, row[i] === 'K' ? '#000' : '#fff')
      }
    }
  }

  function body(legs, lean, nod, flip, left = 'rest', right = 'rest') {
    const drop = 9 - legs.length
    stamp(legs, 2, 29 + drop, flip)
    stamp(skirt, 4, 26 + drop)
    const x = lean * 2
    const y = drop * 2 + nod
    drawHead(ctx, 28 + x, 18 + y)
    // The shoulders lean less than the head and stay above the hips.
    drawShirt(ctx, 28 + lean, 18 + drop * 2, left, right)
    if (kind === 'shake' || kind === 'look' || kind === 'kneel') {
      block(x + 11, y + 24, 15, 6, '#fff')
      for (const eye of [12, 20]) {
        if (kind === 'shake') block(x + eye, y + 27, 5, 1, '#000')
        else block(x + eye - 1, y + (kind === 'look' ? 23 : 25), 4, 6, '#000')
      }
    }
  }

  switch (kind) {
    case 'climb':
      body([standing, toeOff, rung][n], -side, 0, beat < 0, grip[2 + beat], grip[2 - beat])
      break
    case 'push':
      body(n === 1 ? stride : toeOff, -2 - n, n > 1 ? 2 : 1, beat < 0, 'reach', 'bent')
      break
    case 'step':
      body(
        [stride, toeOff, passing, toeOff][n - 1],
        -1,
        0,
        n === 4,
        ...strideArms(n - 1 + (beat < 0 ? 4 : 0)),
      )
      break
    case 'kneel':
      body([standing, bend, crouch, kneeling][n - 1], -n, n >= 3 ? 2 : 1, false, n >= 3 ? 'low' : 'bent')
      break
    case 'reach':
      body(standing, -Math.ceil(n / 2), 0, false, ['back', 'bent', 'low', 'reach'][n - 1])
      break
    case 'duck':
      body([stride, bend, crouch][n - 1], -n, n, false, 'bent', 'bent')
      break
    case 'shake': {
      const sway = [1, -2, -3, 1, 3, 1, -2, -1][n - 1]
      body(standing, sway, Math.abs(sway) === 3 ? 0 : 1, false)
      // The second spray leaves the hair on the return shake.
      for (const dir of [-1, 1]) {
        const age = dir === -1 ? n - 2 : n - 4
        if (age < 0 || age > 4) continue
        const x = 23 + dir * (29 + age * 5)
        block(x, 16 + (age - 2) ** 2, 3, 4, '#94ffe7')
        block(x - dir * 5, 32 + age * 3, 3, 3, '#fff')
      }
      break
    }
    case 'look':
      body(standing, -1, n >= 3 ? -1 : 0, false, ['bent', 'lift', 'hold', 'high'][n - 1])
      break
  }
  return image
}

const frames = new Map()

export function pose(kind, progress, base) {
  if (!Object.hasOwn(beats, kind) || !Number.isFinite(progress)) return base
  const cycle = beats[kind]
  const beat = cycle[Math.round(Math.min(1, Math.max(0, progress)) * (cycle.length - 1))]
  if (!beat && kind !== 'climb') return base
  const key = kind + ':' + beat
  if (!frames.has(key)) frames.set(key, draw(kind, beat))
  return frames.get(key)
}
