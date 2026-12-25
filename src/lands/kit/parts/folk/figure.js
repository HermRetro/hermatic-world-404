import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink, plum, violet, rose, red, peach, cream } from '../../../../art/brush.js'

// What everybody here is drawn with. A person is a few small patterns and two
// arms: patterns are rows of letters, one letter a colour, a dot for nothing.
export const dyes = {
  K: ink,
  N: '#22243f',
  P: plum,
  V: violet,
  g: '#857d96',
  s: '#c5b6b1',
  w: '#fff5d9',
  C: cream,
  Y: peach,
  G: '#efa855',
  o: '#e17c50',
  r: red,
  R: rose,
  B: '#603449',
  L: '#98544e',
  t: '#30546a',
  T: '#4a9392',
  M: '#99e3ca',
}

/** A small drawing: its left and upper edge, its rows, and colours for letters of its own. */
export function pattern(x, y, rows, colors = {}) {
  const palette = { ...dyes, ...colors }
  const runs = []
  for (const [j, row] of rows.entries()) {
    for (let i = 0; i < row.length;) {
      const start = i
      const key = row[i++]
      while (row[i] === key) i++
      if (key !== '.') runs.push([palette[key], x + start, y + j, i - start])
    }
  }
  return ({ d }, dx = 0, dy = 0) => {
    for (const [color, u, v, wide] of runs) d(color, u + dx, v + dy, wide)
  }
}

export const skins = {
  pale: { F: '#ffda9e', f: '#e69468', h: '#c0705a' },
  tan: { F: '#efa06b', f: '#b96050', h: '#904754' },
  umber: { F: '#c77a56', f: '#904754', h: '#6d3349' },
  dark: { F: '#ad6a52', f: '#7b4350', h: '#4b2a42' },
}
export const hairs = {
  copper: { H: '#dc7145', h: '#863d49' },
  raven: { H: '#52405e', h: '#29223e' },
  silver: { H: '#fce2bb', h: '#ac8a8a' },
  straw: { H: '#f3bd6b', h: '#a8664e' },
  rust: { H: '#a5524f', h: '#5d2f48' },
}

const portrait = [
  '...KKKKKKKKKKKK..',
  '..KHHHHHHHHhhhHK.',
  '.KHHHHhhhhhFFFFK.',
  'KHHhhhhhFFffffffK',
  'KHhhhhhfffFFFFFFK',
  'KhhhhhhFFFFFFFFFK',
  'KhhffhhFFFFFFFFFK',
  'KhhFFhhFFFFFFFFFK',
  '.KhhffhFFrrFFFFFK',
  '.KhhhffFFFFFFFFK.',
  '..KhhhfffFFFFFK..',
  '...KKKKKKKKKKK...',
]
// The same head without a hair on it, for hats that come down low.
const bald = portrait.map((row) => row.replace(/[Hh]/g, (one) => (one === 'H' ? 'F' : 'f')))

// Draws the other way round, about the middle of a figure.
const other = (b) => ({
  ...b,
  d: (color, x, y, w = 1, h = 1) => b.d(color, -x - w + 1, y, w, h),
})

/**
 * A head that can look around. `top` is where its first row lies, `x` moves it. What is worn on it
 * goes in `hat(b)`, drawn where the head is, so it turns and nods along.
 */
export function head({
  skin = skins.tan,
  hair = hairs.raven,
  top = -28,
  x: aside = 0,
  bare = false,
  eyes = true,
  hat,
}) {
  const face = pattern(-8, 0, bare ? bald : portrait, { ...skin, ...hair })
  return (b, p) => {
    const nod = p.gaze < 0 ? 1 : p.gaze > 0 ? -1 : 0
    const { ctx } = b
    ctx.save()
    ctx.translate(aside + (p.gaze < 0 ? 1 : 0), top + nod)
    const side = p.turn ? other(b) : b
    face(side)
    if (eyes) {
      const v = 5 + (p.gaze < 0 ? 1 : p.gaze > 0 ? -1 : 0)
      for (const u of [0, 5])
        if (p.blink) side.d(ink, u, v + 2, 2)
        else side.d(ink, u, v, 2, p.gaze < 0 ? 2 : 3)
      if (p.mouth) side.d(dyes.B, 2, 9, 3, p.mouth)
    }
    hat?.(side, p)
    ctx.restore()
  }
}

/** Two legs that stand or walk. `cloth` and `boot` are a colour and its shade. */
export function legs(
  b,
  p,
  {
    y = -9,
    wide = 4,
    gap = 1,
    x = 0,
    cloth = ['#3a3656', '#22243f'],
    boot = ['#98544e', '#603449'],
    toe = 1,
  } = {},
) {
  const n = p.step
  const stride =
    n === undefined
      ? [0, 0]
      : [
          [-3, 3],
          [0, 0],
          [3, -3],
          [0, 0],
        ][n]
  const lift =
    n === undefined
      ? [0, 0]
      : [
          [0, 0],
          [0, -2],
          [0, 0],
          [-2, 0],
        ][n]
  for (const i of [0, 1]) {
    const u = x + (i ? gap : -gap - wide) + stride[i]
    const top = y
    const foot = lift[i]
    b.d(ink, u - 1, top, wide + 2, -top + foot)
    b.d(cloth[i ? 0 : 1], u, top, wide, -top - 3 + foot)
    b.d(ink, u - 1, foot - 4, wide + 3 + toe, 4)
    b.d(boot[1], u, foot - 3, wide + 1 + toe, 2)
    b.d(boot[0], u, foot - 3, wide + toe, 1)
  }
}

/** An arm from shoulder over elbow to hand. `cloth` is a colour and its shade. */
export function arm(b, shoulder, elbow, hand, cloth, skin = skins.tan, cuff = null) {
  const joints = [shoulder, elbow, hand]
  for (const [thick, color, off] of [
    [5, ink, -2],
    [3, cloth[1], -1],
  ])
    for (const i of [0, 1])
      b.line(
        color,
        joints[i][0] + off,
        joints[i][1] + off,
        joints[i + 1][0] + off,
        joints[i + 1][1] + off,
        thick,
      )
  for (const i of [0, 1])
    b.line(cloth[0], joints[i][0] - 1, joints[i][1] - 1, joints[i + 1][0] - 1, joints[i + 1][1] - 1, 2)
  const [x, y] = hand
  b.d(ink, x - 2, y - 2, 5, 5)
  if (cuff) b.d(cuff, x - 1, y - 2, 3, 1)
  b.d(skin.f, x - 1, y - 1, 3, 3)
  b.d(skin.F, x - 1, y - 1, 3, 2)
}

const limit = 160
const foot = 6

/**
 * Makes a look out of a drawing. Every frame is drawn once and then only copied.
 *
 * @param {{ size?: [number, number], steps?: number, pace?: number, tall?: number,
 *   draw(b: any, p: any): void, live?: (b: any, p: any, t: number, w: any) => void,
 *   lamp?: { x: number, y: number, radius: number, color?: string, power?: number, hot?: boolean } | null,
 *   [more: string]: any }} look
 *   `steps` frames of work at `pace` a second. `draw` gets `{ act, n, gaze, turn, seen, mouth, blink, step }`
 *   and stands on 0, 0: `turn` is a head looking back, `seen` eyes that have left the work. `live` draws what drifts, `tall` is where a voice comes from.
 */
export function folk({ size = [72, 64], steps = 8, pace = 6, tall = 36, ...look }) {
  const [w, h] = size
  const frames = new Map()
  function frame(p, dir) {
    const key =
      p.act +
      (p.n ?? 0) +
      (p.gaze ?? 0) +
      (p.turn ? 't' : p.seen ? 's' : '') +
      (p.mouth ?? 0) +
      (p.blink ? 'b' : '') +
      (p.step ?? '') +
      dir
    let image = frames.get(key)
    if (!image) {
      image = canvas(w, h)
      const ctx = image.getContext('2d')
      ctx.translate(dir < 0 ? w - (w >> 1) : w >> 1, h - foot)
      if (dir < 0) ctx.scale(-1, 1)
      look.draw(brush(ctx, 77), p)
      if (frames.size >= limit) frames.delete(frames.keys().next().value)
      frames.set(key, image)
    }
    return image
  }
  return {
    ...look,
    steps,
    pace,
    tall,
    /** Draws one frame standing at `x`, `y`. */
    show(ctx, x, y, p, dir) {
      const left = Math.round(x) - (w >> 1)
      ctx.drawImage(frame(p, dir), left, Math.round(y) - h + foot)
    },
  }
}
