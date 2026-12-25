import { clamp } from '@hermretro/hermatic-engine/core/math'
import { ink, cream } from '../../art/brush.js'

// Every note that is played shows at one of five heights over its instrument,
// low notes low: five small marks one above the other, and a ring on the one that
// sounds. A note of the octave above has a dot over its ring, one below a dot under.
const lasts = 1.1
const between = 7
const pale = '#857d96'

/** Which of the five heights a step of the scale has, and in which octave. */
export const heightOf = (note) => {
  const step = Math.round(note)
  const octave = Math.floor(step / 5)
  return { height: step - octave * 5, octave }
}

function round(b, x, y, radius, color) {
  const { d } = b
  const dots = Math.max(8, Math.round(radius * 6.3))
  for (const [away, tone] of [
    [1, ink],
    [0, color],
  ])
    for (let i = 0; i < dots; i++) {
      const a = (i / dots) * 2 * Math.PI
      d(tone, x + (radius + away) * Math.cos(a), y + (radius + away) * Math.sin(a))
    }
}

/** The marks of one instrument with a note on them. `age` counts from 0 to 1. */
export function stave(b, x, y, note, age, { color = cream, still = false } = {}) {
  const { d } = b
  const { height, octave } = heightOf(note)
  for (let i = 0; i < 5; i++) {
    d(ink, x - 2, y - i * between - 1, 4, 3)
    d(pale, x - 1, y - i * between, 2)
  }
  const v = y - height * between
  round(b, x, v, still ? 4 : 3 + Math.round(3 * (1 - (1 - age) ** 3)), color)
  d(ink, x - 2, v - 2, 4, 4)
  d(color, x - 1, v - 1, 2, 2)
  for (let i = 0; i < Math.abs(octave); i++) {
    const far = v - Math.sign(octave) * (9 + i * 4)
    d(ink, x - 2, far - 2, 4, 4)
    d(color, x - 1, far - 1, 2, 2)
  }
}

export function staves(b, w, { ox, oy, W, H }) {
  const newest = new Map(w.notes.map((one) => [one.by, one]))
  for (const [, { x, y, note, at, color }] of newest) {
    const age = (w.time - at) / lasts
    if (age > 1 || x < ox || x > ox + W || y < oy || y > oy + H + 60) continue
    b.ctx.globalAlpha = Math.min(1, (1 - age) * 3)
    stave(b, Math.round(x), Math.round(clamp(y - 6, oy + 42, oy + H - 6)), note, age, {
      color,
      still: w.reduced,
    })
  }
  b.ctx.globalAlpha = 1
}
