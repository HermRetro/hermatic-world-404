import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../art/brush.js'
import { figure } from '../../character/figure.js'
import { leaping, running } from '../../character/movement.js'
import { smooth } from '../../lands/kit/behind/marks.js'
import { speck } from '../../lands/kit/paint/raster.js'
import { blend } from './palettes.js'
import { cabin, cable, waterfall } from './craft.js'

const { cos, sin, round } = Math

// The old valley was caught in the projector. Between advances of the
// sprocket a handful of strips lift away and find their way home.
function print(p, negative = false) {
  const valley = canvas(432, 174)
  const b = brush(valley.getContext('2d'), 53410)
  const { d, pine, disk } = b
  for (let i = 0; i < 12; i++) d(blend(p.sky, p.haze, i / 11), 0, i * 11, 432, 11)
  if (negative) {
    for (let i = 0; i < 84; i++) d(p.light, speck(i, 21) * 430, speck(i, 90) * 92)
    disk(p.light, 308, 66, 25)
    disk(blend(p.sky, p.haze, 0.43), 319, 60, 21)
  } else disk(p.light, 308, 66, 29)
  for (let x = 0; x < 432; x++) {
    const ridge = 87 + sin(x * 0.022) * 12 + cos(x * 0.048) * 9
    d(p.far, x, ridge, 1, 175 - ridge)
    const y = 134 + sin(x * 0.023) * 8
    d(p.mid, x, y, 1, 177 - y)
    if (x % 7 === 0) pine(x, y + 3, 22 + sin(x * 0.04) * 15 + b.rnd() * 17, p.mid)
  }
  const ground = (x) => 137 + sin(x * 0.017) * 13
  for (let x = 0; x < 432; x++) d(p.near, x, ground(x), 1, 175 - ground(x))
  for (const x of [41, 83, 147, 332, 360]) pine(x, ground(x) + 4, 26 + speck(x, 29) * 41, p.near)
  cabin(b, p, 229, ground(229) + 2, 52, 27)
  return valley
}

// The projector exposes a silhouette in the old valley at eight frames
// per second. It jumps with the walker, then breaks up with the print.
function projector(p, valley) {
  const cell = canvas(valley.width, valley.height)
  const ctx = cell.getContext('2d')
  const stamp = new Map()
  let last = -1
  return (t, exposure) => {
    if (!exposure) {
      last = -1
      return valley
    }
    const frame = Math.floor(t * 8)
    if (last === frame) return cell
    last = frame
    const { hero, position } = exposure
    const x = round(262 + position * 120)
    const y = round(137 + sin(x * 0.017) * 13 - 0.78 * Math.max(0, hero.lastFloor - hero.y))
    const pose = hero.ground ? running(Math.abs(hero.vx) > 1 ? frame : 0) : leaping(hero.vy, frame)
    if (!stamp.has(pose)) {
      const sheet = figure(pose)
      const pic = canvas(52, 52)
      const pen = brush(pic.getContext('2d'))
      for (let i = 0; i < sheet.length; i++)
        if (sheet[i]) pen.d(sheet[i] === 1 ? p.near : p.haze, i % 52, Math.floor(i / 52))
      stamp.set(pose, pic)
    }
    ctx.drawImage(valley, 0, 0)
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(-hero.dir, 1)
    // Keep the contact print in the right side of the shot, as a large,
    // washed-out shadow. Let it vanish into the grain as the walker passes.
    ctx.globalAlpha =
      0.55 * Math.min(1, Math.max(0, (Math.abs(position * 864 - 432 - (x - 216)) - 31) / 44))
    ctx.drawImage(stamp.get(pose), -36, -65, 72, 72)
    ctx.restore()
    return cell
  }
}

function frames(b, p, move) {
  const valley = print(p)
  // A few seconds from the night reel are spliced into the sunset.
  // Both prints share exactly the same ridges so that only the light
  // and the moon change where a strip is replaced.
  const splice = print(
    {
      ...p,
      sky: '#151940',
      haze: '#6888b1',
      far: '#455487',
      mid: '#343966',
      near: '#202142',
      light: '#b6f6f3',
    },
    true,
  )
  const expose = projector(p, valley)
  const { d } = b
  for (const side of [-1, 1]) {
    const x = side * 278
    d(p.mid, x - 9, 27, 18, 188)
    d(p.near, x + 2, 27, 7, 188)
    for (let i = 0; i < 11; i++) d(p.near, x - 5, 31 + 15 * i, 6, 7)
    cable(b, p.near, x - 50, 14, x, 36, 11)
    b.line(p.near, x, 29, side * 206, 36, 3)
    b.line(p.near, x, 176, side * 211, 191, 3)
  }
  move((b, t, touch, exposure) => {
    const image = expose(t, exposure)
    const tick = t * 0.43
    const sweep = ((t + 2) % 14) / 14
    const surge = touch && touch.age < 1.8 ? sin((touch.age / 1.8) * Math.PI) : 0
    for (let i = 0; i < 27; i++) {
      const x = i * 16
      const bend = round(8 * sin(i * 0.2 + tick))
      const dist = Math.abs(i - (42 * sweep - 8))
      const replace = smooth((6 - dist) / 3)
      const late = sin(tick * 1.5 + i * 0.54)
      const slip = Math.max(0, late - 0.69) * 3
      const shift = round((18 * slip + 24 * surge + 6 * replace) * sin(5 * i + tick))
      for (let j = 0; j < 6; j++) {
        const y = j * 29
        const dy = j === 1 || j === 4 ? shift : 0
        const dx = round(shift * sin(j * 3.4))
        const a = x - 216 + dx,
          v = 24 + y + bend + dy
        b.ctx.drawImage(image, x, y, 16, 29, a, v, 16, 29)
        if (replace) {
          b.ctx.globalAlpha = replace * 0.85
          b.ctx.drawImage(splice, x, y, 16, 29, a, v, 16, 29)
          b.ctx.globalAlpha = 1
        }
        if (Math.abs(dx) > 8) b.d(p.rim + '96', a, v, 16)
      }
      for (const y of [13, 198]) {
        b.d(p.near, x - 216, y + bend, 16, 12)
        b.d(replace > 0.65 ? '#6984a9' : p.far, x - 212, y + bend + 3, 8, 6)
      }
    }
  })
}

// The well cuts through beds of basalt. Spray breaks off each ledge,
// and the longest streams begin in the ceiling, far above the path.
function rainwell(b, p, move) {
  const { d } = b
  for (let n = -16; n <= 16; n++) {
    const x = n * 24
    const lip = 18 + Math.abs(n) * 5 + sin(n * 1.35) * 28 + speck(n, 71) * 23
    const deep = round(24 + speck(n, 16) * 34)
    d(p.mid, x - 12, -86, 24, lip + 86)
    d(p.far, x - 12, lip - deep, 4, deep)
    d(p.near, x + 6, lip - deep, 6, deep)
    d(p.rim + '84', x - 12, lip, 21, 2)
    if (n % 4 === 1 || n === -3) {
      move((b, t) => waterfall(b, p, x - 8, lip + 1, 193, 8 + (deep % 13), t + n + 19))
    }
  }
  move((b, t, touch) => {
    for (let i = 0; i < 21; i++) {
      const x = sin(i * 64) * 386,
        y = (i * 33 + t * (12 + (i % 4))) % 184
      b.d(p.rim + '86', x, y, 1, 5)
    }
    for (let i = 0; i < 4; i++) {
      const u = (t * 0.42 + i / 4) % 1
      const x = touch ? touch.x : 115 * sin(i * 8) - 42
      if (u < 0.88) b.d(p.light + '8a', x - u * 57, 191 - i * 1.6, u * 114)
    }
  })
}

export const cutaways = { frames, rainwell }
