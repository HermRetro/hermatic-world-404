import { emit } from '../../lighting/lights.js'
import { outlinedSprite } from '../../art/outlined-sprite.js'
import { pixels } from '@hermretro/hermatic-engine/core/pixels'
import { floorAt } from '../atlas.js'
import { clamp, ease } from '@hermretro/hermatic-engine/core/math'

const check = outlinedSprite(
  [
    '...............',
    '............WW.',
    '...........WGG.',
    '..........WGGD.',
    '..WW.....WGGD..',
    '.WGGW...WGGD...',
    '.DGGGW.WGGD....',
    '..DGGGWGGD.....',
    '...DGGGGD......',
    '....DGGD.......',
    '.....DD........',
    '...............',
  ],
  { W: '#fff9bf', G: '#ffda56', D: '#ed903c' },
  '#332039',
)

function confirmation(ctx, dot, x, y, age, animate) {
  if (animate) {
    for (let i = 0; i < 6; i++) {
      const u = (age - i * 0.045) / 0.8
      if (u < 0 || u > 1) continue
      const dx = Math.sin(i * 2.4 + u * 2 * Math.PI) * (4 + u * 10)
      const size = u < 0.55 ? 2 : 1
      dot(u < 0.45 ? '#fff6ab' : '#ffc45b', x + dx, y - 14 - u * (35 + (i % 3) * 4), size, size)
    }
  }
  // The lakeside fire can sit just beyond the edge of a narrow phone.
  const cx = clamp(x, 10, ctx.canvas.width - 10)
  const rise = animate ? Math.round(12 * ease(age / 1.2)) : 6
  if (animate) ctx.globalAlpha = clamp(Math.min(age / 0.12, (1.2 - age) / 0.24), 0, 1)
  ctx.drawImage(check, cx - 7, y - 59 - rise)
  ctx.globalAlpha = 1
}

export function campfire(ctx, source, g, t, animate, ox, oy) {
  const dot = pixels(ctx)
  const { x: center, y: floor } = source.fire
  const x = center - ox,
    y = floor - oy
  const lit = g.fires.has(source.id)
  const age = source === g.checkpoint ? g.saveAge : Infinity
  const flare = animate && age < 0.65 ? Math.sin(Math.PI * Math.sqrt(age / 0.65)) : 0
  for (let j = 0; j < 5; j++) {
    const foot = floorAt(center - 8 + j * 4, source.trail) - oy
    dot('#2f2137', x - 10 + j * 4, y - 4, 5, Math.max(4, foot - y + 5))
    dot('#ac6550', x - 9 + j * 4, y - 3, 4, 2)
  }
  if (!lit) {
    // A cold ring holds kindling. The flame appears only when the save lights.
    for (const side of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const u = x + side * (2 * i - 5)
        dot('#392338', u - 1, y - 6 - i, 4, 3)
        dot('#ce835b', u, y - 6 - i, 2)
      }
    return
  }
  for (let j = -6; j <= 6; j++) {
    const h = (7 - Math.abs(j)) * (2 + 1.25 * flare) + 2 * Math.sin(t * 11 + j)
    dot('#ff8051', x + j, y - 4 - h, 1, h)
    const core = h * (0.61 + 0.25 * flare)
    dot('#ffe78e', x + j, y - 4 - core, 1, core)
    if (flare) dot('#fff8bc', x + j, y - 4 - core * flare * 0.64, 1, core * flare * 0.64)
  }
  emit(ctx, x, y - 11, 70 + flare * 27, undefined, 1.26 + flare * 0.45)
  for (let j = 0; j < 5; j++) dot('#ffdd87', x + Math.sin(t + j) * 6, y - 6 - ((t * 15 + j * 5) % 26))
  if (age < 1.2) confirmation(ctx, dot, x, y, age, animate)
}
