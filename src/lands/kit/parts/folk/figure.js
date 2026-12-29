import { ink, plum, violet, rose, red, peach, cream } from '../../../../art/brush.js'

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

/**
 * A small drawing: its left and upper edge, its rows, and colours for letters of its own. It is drawn with
 * `(b, dx, dy, upTo)`; `upTo` leaves away every row from that height down, for whoever sits.
 */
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
  return ({ d }, dx = 0, dy = 0, upTo = Infinity) => {
    for (const [color, u, v, wide] of runs) if (v < upTo) d(color, u + dx, v + dy, wide)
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
  'KHHhhhhhFfffffffK',
  'KHhhhhhfffFFFFFFK',
  'KhhhhhhfFFFFFFFFK',
  'KhhffhhFFFFFFFFFK',
  'KhfFFhhFFFFFFFFFK',
  '.KhhffhFFrrFFFFFK',
  '.KhhhfffFFFFFFFK.',
  '..KhhhffffFFFfK..',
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
 * A head that can look around. `top` is where its first row lies, `x` moves it. What always belongs to the
 * face, a beard or glasses, goes in `worn(b, p)`, what is put on it in `hat(b, p)`: both are drawn where the
 * head is, so they turn and nod along. An animal brings its own `rows` and says with `eyes` where they look.
 * @param {any} look
 */
export function head({
  skin = skins.tan,
  hair = hairs.raven,
  top = -28,
  x: aside = 0,
  bare = false,
  rows = bare ? bald : portrait,
  colors = {},
  eyes = { x: [0, 5], y: 5 },
  mouth = [2, 9],
  worn,
  hat,
}) {
  const face = pattern(-(rows[0].length >> 1), 0, rows, { ...skin, ...hair, ...colors })
  const draw = (b, p) => {
    const nod = p.gaze < 0 ? 1 - 2 * (p.gaze + 1) : p.gaze > 0 ? -1 : 0
    const { ctx } = b
    ctx.save()
    ctx.translate(aside + (p.gaze < 0 ? 1 : 0), top + nod)
    const side = p.turn ? other(b) : b
    face(side)
    if (rows === portrait || rows === bald) {
      // A rim of light at the ear, with the cheek just below the eye.
      side.d(skin.F, -6, 6, 2, 2)
      side.d(skin.f, -5, 7)
      side.d(skin.f, 6, 8, 2)
      if (!bare) side.d(hair.H, -3, 3, 2)
    }
    if (eyes) {
      const v = eyes.y + (p.gaze < 0 ? 1 : p.gaze > 0 ? -1 : 0)
      for (const u of eyes.x)
        if (p.blink) side.d(ink, u, v + 2, 2)
        else side.d(ink, u, v, 2, p.gaze < 0 ? 2 : 3)
      if (p.mouth) side.d(dyes.B, mouth[0], mouth[1], 3, p.mouth)
    }
    worn?.(side, p)
    hat?.(side, p)
    ctx.restore()
  }
  // Whoever lies down lays it on a pillow, and has to know how far it is to the chin.
  draw.chin = top + rows.length
  return draw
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
  // Boots trade places every half stride. The hip stays under the coat
  // even in the passing frames and one sole always touches the road.
  const n = p.step
  const stride = n === undefined ? 0 : [1, 0, -1, 0][n]
  const stance = gap + wide / 2
  for (const far of [true, false]) {
    const side = far ? 1 : -1
    const spread = n === undefined ? stance : stride * (stance + 1) + (stride ? 0 : 1)
    const hip = x + side * (n === undefined ? stance : 2)
    const u = Math.round(x + side * spread - wide / 2)
    const floor = n === (far ? 1 : 3) ? -2 : 0
    const h = Math.max(1, floor - 3 - y)
    for (let i = 0; i < h; i++) {
      const leg = Math.round(u + (hip - wide / 2 - u) * (1 - (i + 1) / h))
      b.d(ink, leg - 1, y + i, wide + 2)
      b.d(far ? cloth[1] : cloth[0], leg, y + i, wide)
      if (!far) b.d(cloth[1], leg + wide - 1, y + i)
    }
    b.d(ink, u - 1, floor - 4, wide + 2, 4)
    b.d(ink, u + wide, floor - 3, 2 + toe, 3)
    b.d(boot[1], u, floor - 3, wide, 2)
    b.d(far ? boot[1] : boot[0], u + 1, floor - 2, wide + toe)
    b.d(boot[0], u, floor - 3, far ? 2 : wide)
  }
}

// A single straight sleeve. The back hand stays in shadow, and the lit seam
// follows the same edge of the coat as the sleeve swings past it.
export function arm(b, shoulder, _elbow, hand, sleeve, skin = skins.tan, cuff = null, far = false) {
  const [sx, sy] = shoulder
  const [x, y] = hand
  const [cloth, shade, glint = cloth] = sleeve
  const { d } = b
  const dx = x - sx,
    dy = y - sy
  const length = Math.max(1, Math.abs(dx), Math.abs(dy))
  const horizontal = Math.abs(dx) > Math.abs(dy)
  // Round off the outline before filling the cloth so the diagonal frames have no seams.
  const rim = (u, v) => {
    d(ink, u - 2, v - 1, 5, 3)
    d(ink, u - 1, v - 2, 3, 5)
  }
  const along = (i) => [sx + Math.round((dx * i) / length), sy + Math.round((dy * i) / length)]
  const wrist = Math.max(0, length - 2)
  for (let i = 0; i <= wrist; i++) {
    const [u, v] = along(i)
    rim(u, v)
  }
  rim(x, y)
  for (let i = 0; i <= wrist; i++) {
    const [u, v] = along(i)
    d(shade, u - 1, v - 1, 3, 3)
    const lit = far ? 1 : 2
    d(cloth, u - 1, v - 1, horizontal ? 3 : lit, horizontal ? lit : 3)
  }
  if (!far) {
    d(glint, sx - 1, sy - 1, 2)
    if (cuff) {
      const [u, v] = along(wrist)
      if (horizontal) d(cuff, u, v - 1, 1, 3)
      else d(cuff, u - 1, v, 3)
    }
  }
  d(far ? skin.h : skin.f, x - 1, y - 1, 3, 3)
  d(far ? skin.f : skin.F, x - 1, y - 1, 2, 2)
  if (!far) d(skin.F, x + 1, y)
}
