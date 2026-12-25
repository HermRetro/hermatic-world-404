import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink, plum, violet, rose, red, peach, cream } from '../../../brush.js'
import { openAt, surfaceFrom } from './ride-path.js'

// The hand all rides are drawn in: old wood, iron and brass, lit from above.
const R = Math.round
export const wood = { light: '#c57351', face: '#9f514b', dark: '#6d3945', deep: '#472a3c' }
export const iron = { light: '#a9a2c0', face: '#605878', dark: '#3a3656', deep: '#242644' }
export const brass = { light: '#ffcc87', face: '#ed965b', dark: '#a85c50', deep: '#5c344a' }

/**
 * A drawing that is made once and can lean: `slope` moves its columns up or
 * down, `sway` its rows aside, `flip` turns it round. The middle of its foot is the pivot,
 * or its top with `hung`.
 */
export function sprite(w, h, paint, { hung = false } = {}) {
  const drawings = new Map()
  let plain
  const pad = R(w / 2) + 2
  return (ctx, x, y, { slope = 0, sway = 0, flip = false } = {}) => {
    const k = R(Math.max(-1, Math.min(1, slope)) * 8)
    const l = R(Math.max(-0.5, Math.min(0.5, sway)) * 16)
    const key = k + ',' + l + flip
    let image = drawings.get(key)
    if (!image) {
      if (!plain) {
        plain = canvas(w, h)
        paint(brush(plain.getContext('2d'), 71), w, h)
      }
      image = canvas(w + 2 * pad, h + 2 * pad)
      const out = image.getContext('2d')
      const turned = flip || k ? canvas(w, h + 2 * pad) : null
      if (turned) {
        const by = turned.getContext('2d')
        for (let c = 0; c < w; c++)
          by.drawImage(
            plain,
            flip ? w - 1 - c : c,
            0,
            1,
            h,
            c,
            pad + R(((c - w / 2 + 0.5) * k) / 8),
            1,
            h,
          )
      }
      const [from, tall, down] = turned ? [turned, h + 2 * pad, 0] : [plain, h, pad]
      if (!l) out.drawImage(from, pad, down)
      else
        for (let r = 0; r < tall; r++) {
          const far = r + down - pad - (hung ? 0 : h)
          out.drawImage(from, 0, r, w, 1, pad + R((far * l) / 16), r + down, w, 1)
        }
      drawings.set(key, image)
    }
    ctx.drawImage(image, R(x - w / 2) - pad, R(y - h) - pad)
  }
}

/** A painter for soft shapes, animals above all: whatever `paint` draws gets an ink line all around. */
export const inked = (paint) => (b, w, h) => {
  const image = canvas(w, h)
  paint(brush(image.getContext('2d'), 71), w, h)
  const shade = canvas(w, h)
  const ctx = shade.getContext('2d')
  ctx.drawImage(image, 0, 0)
  ctx.globalCompositeOperation = 'source-in'
  ctx.fillStyle = ink
  ctx.fillRect(0, 0, w, h)
  for (const [x, y] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ])
    b.ctx.drawImage(shade, x, y)
  b.ctx.drawImage(image, 0, 0)
}

/** A round outline with a lit upper edge. */
export function ring(b, x, y, r, tones, thick = 2) {
  b.disk(ink, x, y, r + 1)
  b.disk(tones.dark, x, y, r)
  for (let i = -r; i <= r; i++) {
    const w = R(Math.sqrt(Math.max(0, r * r - i * i)))
    if (i < 0) b.d(i < -r * 0.6 ? tones.light : tones.face, x - w, y + i, 1 + (i < -r * 0.6 ? 2 * w : 1))
    else b.d(tones.face, x - w, y + i)
  }
  if (r > thick + 1) b.disk(ink, x, y, r - thick)
}

/** A wheel at any angle: a rim, spokes and a hub. */
export function wheel(b, x, y, r, angle, tones = iron, spokes = 6) {
  x = R(x)
  y = R(y)
  ring(b, x, y, r, tones, r > 7 ? 3 : 2)
  const inner = r - (r > 7 ? 3 : 2)
  for (let i = 0; i < spokes; i++) {
    const a = angle + (i * 2 * Math.PI) / spokes
    b.line(tones.face, x, y, x + Math.cos(a) * inner, y + Math.sin(a) * inner)
  }
  const hub = Math.max(1, R(r * 0.22))
  b.disk(ink, x, y, hub + 1)
  b.disk(tones.light, x, y, hub)
}

/** Rope or cable between two places, hanging through by `slack`. */
export function cord(b, x, y, X, Y, slack = 0, tone = '#d48a59', shade = '#452b3e') {
  const n = Math.max(1, Math.abs(X - x), Math.abs(Y - y))
  let last = null
  for (let i = 0; i <= n; i++) {
    const u = i / n
    const px = R(x + (X - x) * u)
    const py = R(y + (Y - y) * u + slack * 4 * u * (1 - u))
    b.d(shade, px, py + 1, 1, 1)
    b.d(shade, px + 1, py, 1, 1)
    b.d(
      tone,
      px,
      last !== null && Math.abs(py - last) > 1 ? Math.min(py, last) : py,
      1,
      Math.max(1, Math.abs(py - (last ?? py))),
    )
    last = py
  }
}

/** A chain of round and flat links, moved along by `shift` pixels. Straight up and down. */
export function chain(b, x, from, to, shift = 0, tones = iron) {
  const { f } = b.ctx.getTransform()
  const base = R(from)
  x = R(x)
  // Only the links in the picture: a shaft may be very deep.
  from = Math.max(base, -f - 8)
  to = Math.min(R(to), b.ctx.canvas.height - f + 8)
  if (to <= from) return
  const first = base + Math.floor((from - base) / 8) * 8 + (((R(shift) % 8) + 8) % 8) - 8
  b.d(ink, x - 1, from, 3, to - from)
  for (let y = first; y < to; y += 8) {
    for (const [v, w, h] of [
      [0, 3, 4],
      [5, 1, 3],
    ]) {
      const a = Math.max(from, y + v)
      const z = Math.min(to, y + v + h)
      if (z <= a) continue
      b.d(tones.face, x - (w >> 1), a, w, z - a)
      b.d(tones.light, x - (w >> 1), a, 1, Math.min(2, z - a))
      if (w === 3 && z - a > 2) b.d(ink, x, a + 1, 1, z - a - 2)
    }
  }
}

/** A lantern hanging from its top at `x, y`. Give it light with `emit` where you draw it. */
export function lamp(b, x, y, on = true) {
  b.d(ink, x - 1, y - 2, 3, 4)
  b.d(ink, x - 5, y + 2, 11, 13)
  b.d(on ? brass.dark : iron.dark, x - 4, y + 2, 9, 2)
  b.d(on ? peach : iron.face, x - 4, y + 2, 9, 1)
  b.d(on ? '#ffb45e' : '#1c2040', x - 3, y + 5, 7, 8)
  if (on) {
    b.d(cream, x - 1, y + 6, 3, 6)
    b.d(peach, x - 2, y + 7, 5, 4)
  } else b.d(iron.dark, x - 2, y + 6, 1, 5)
  b.d(on ? brass.dark : iron.dark, x - 4, y + 13, 9, 1)
}

/** A post with a lantern on a halfway ledge. */
export function standing(b, x, y, on) {
  b.d(ink, x - 2, y - 40, 5, 42)
  b.d(wood.dark, x - 1, y - 40, 3, 40)
  b.d(on ? rose : wood.face, x - 1, y - 40, 1, 40)
  b.d(ink, x - 3, y - 42, 7, 4)
  b.d(on ? peach : rose, x - 2, y - 41, 5, 1)
  b.d(ink, x + 2, y - 39, 8, 3)
  b.d(rose, x + 2, y - 38, 7, 1)
  lamp(b, x + 8, y - 36, on)
}

/** Boards with a rim, `h` pixels thick, lying on `y`. */
export function boards(b, x, y, w, h = 6, tones = wood) {
  b.d(ink, x - 1, y - 1, w + 2, h + 2)
  b.d(tones.dark, x, y, w, h)
  b.d(tones.face, x, y, w, Math.max(1, h - 2))
  b.d(peach, x, y, w, 1)
  for (let u = 7; u < w - 3; u += 11 + (u % 5)) {
    b.d(ink, x + u, y + 1, 1, h - 1)
    b.d(tones.light, x + u + 2, y + 2, 3, 1)
  }
}

/** A square post from `from` down to `to`. */
export function beam(b, x, from, to, w = 6, tones = wood) {
  x = R(x - w / 2)
  b.d(ink, x - 1, from, w + 2, to - from)
  b.d(tones.dark, x, from, w, to - from)
  b.d(tones.face, x, from, w - 2, to - from)
  b.d(tones.light, x, from, 1, to - from)
  for (let y = from + 9; y < to - 5; y += 19 + ((y * 7) % 9)) {
    b.d(tones.dark, x + 1, y, w - 3, 1)
    b.d(ink, x + 2, y + 3, 1, 3)
  }
}

/** A mesh of crossed laths, for frames and pylons. */
export function braces(b, x, from, to, half, tones = wood) {
  for (let y = from; y + half * 2 <= to; y += half * 2) {
    b.line(ink, x - half, y, x + half, y + half * 2, 3)
    b.line(tones.face, x - half + 1, y, x + half + 1, y + half * 2)
    b.line(ink, x + half, y, x - half, y + half * 2, 3)
    b.line(tones.dark, x + half + 1, y, x - half + 1, y + half * 2)
  }
}

/**
 * Holds something up at `x, y`: a trestle when there is ground within reach, a chain from the roof
 * otherwise. Nothing when it lies on the ground already.
 */
export function hold(b, w, x, y, { far = 300, tones = wood, above = 0, depth = 0 } = {}) {
  x = R(x)
  y = R(y)
  if (!openAt(w, x, y + depth + 3)) return
  const floor = surfaceFrom(w, x, y + depth + 3, far)
  const roof = surfaceFrom(w, x, y - above, far, -1)
  if (floor === null && roof === null) return
  if (floor !== null && (roof === null || floor - y < (y - roof) * 1.6)) {
    const from = y + depth
    const spread = Math.min(14, 4 + (floor - from) * 0.07)
    for (const side of [-1, 1]) {
      b.line(ink, x + side * 4 - 1, from, x + side * (4 + spread) - 1, floor + 2, 5)
      b.line(tones.dark, x + side * 4, from, x + side * (4 + spread), floor + 1, 3)
      b.line(side < 0 ? tones.light : tones.face, x + side * 4, from, x + side * (4 + spread), floor + 1)
    }
    for (let v = from + 14; v < floor - 6; v += 26) {
      const half = R(4 + (spread * (v - from)) / (floor - from))
      b.d(ink, x - half - 3, v - 1, half * 2 + 8, 4)
      b.d(tones.face, x - half - 2, v, half * 2 + 6, 2)
      b.d(tones.light, x - half - 2, v, half * 2 + 6, 1)
    }
    return
  }
  chain(b, x, roof - 2, y - above + 2)
  b.d(ink, x - 5, roof - 3, 11, 6)
  b.d(plum, x - 4, roof - 2, 9, 4)
  b.d(violet, x - 4, roof - 2, 9, 1)
}

/** A bell, its mouth at `y`, swung aside by `swing` pixels. */
export function bell(b, x, y, swing = 0, size = 8) {
  for (let i = 0; i <= size; i++) {
    const w = R(2 + (i / size) ** 2 * (size * 0.62))
    const u = R(x + (swing * i) / size)
    b.d(ink, u - w - 1, y - size + i, 2 * w + 3)
    b.d(brass.dark, u - w, y - size + i, 2 * w + 1)
    b.d(brass.face, u - w, y - size + i, w + 1)
    b.d(brass.light, u - w + 1, y - size + i, Math.max(1, w >> 1))
  }
  b.d(ink, x - 1 + R(swing * 1.3), y, 4, 3)
  b.d(brass.light, x + R(swing * 1.3), y, 2, 2)
}

/** A post with a bell that calls a ride. It swings for a moment after ringing. */
export function bellPost(b, end, w, side = 1, off = 20) {
  const { x, y } = end
  const u = x + side * off
  beam(b, u, y - 46, y + 3, 5)
  b.d(ink, u - 3, y - 48, 7, 3)
  b.d(peach, u - 2, y - 47, 5, 1)
  b.line(ink, u, y - 36, u - side * 9, y - 44, 3)
  boards(b, side > 0 ? u - 13 : u, y - 45, 13, 3)
  const since = w.time - (end.rung ?? -9)
  const swing = w.reduced || since > 2 ? 0 : Math.sin(since * 13) * 4 * (1 - since / 2)
  b.d(ink, u - side * 9 - 1, y - 41, 3, 4)
  bell(b, u - side * 9, y - 30, swing, 8)
}

/** Timber in a tunnel (`across` false) or a shaft (`across` true). */
export function frame(b, x, y, room, across) {
  if (across) {
    const half = R(room / 2)
    boards(b, x - half - 3, y - 3, 2 * half + 6, 5, {
      ...wood,
      face: wood.dark,
      light: wood.face,
      dark: wood.deep,
    })
    for (const side of [-1, 1]) {
      b.line(ink, x + side * (half + 1), y + 14, x + side * (half - 9), y + 2, 4)
      b.line(wood.face, x + side * (half + 1), y + 13, x + side * (half - 9), y + 2, 2)
    }
    return
  }
  const top = y - room
  beam(b, x, top, y + 2, 5, { ...wood, light: wood.face, face: wood.dark, dark: wood.deep })
  b.d(ink, x - 13, top - 3, 27, 7)
  b.d(wood.dark, x - 12, top - 2, 25, 5)
  b.d(wood.face, x - 12, top - 2, 25, 2)
  b.d(rose, x - 12, top - 2, 25, 1)
}

/** Two flaps in a floor, `half` wide each, that open downwards. */
export function trapdoor(b, x, y, half, open) {
  const turn = open * 1.35
  for (const side of [-1, 1]) {
    const hinge = x + side * (half + 1)
    const long = half - 1
    for (let i = 0; i < long; i++) {
      const u = R(hinge - side * i * Math.cos(turn))
      const v = R(y + i * Math.sin(turn))
      b.d(ink, u, v - 1, 1, 6)
      b.d(i % 9 === 8 ? ink : wood.face, u, v + 1, 1, 3)
      b.d(peach, u, v, 1, 1)
    }
    b.d(ink, hinge - 3, y - 2, 6, 7)
    b.d(iron.face, hinge - 2, y - 1, 4, 5)
    b.d(iron.light, hinge - 2, y - 1, 4, 1)
  }
}

// What somebody lost in the ground, long before anybody dug here.
const curios = [
  function boot(b, x, y) {
    b.d(ink, x - 5, y - 8, 8, 13)
    b.d(ink, x - 5, y, 14, 6)
    b.d('#6d3945', x - 4, y - 7, 6, 11)
    b.d('#6d3945', x - 4, y + 1, 12, 3)
    b.d('#9f514b', x - 4, y - 7, 6, 2)
    b.d(plum, x - 4, y + 4, 12, 1)
    b.d(peach, x, y - 3, 2, 1)
    b.d(peach, x, y - 1, 2, 1)
  },
  function bone(b, x, y) {
    b.line(ink, x - 7, y + 3, x + 6, y - 4, 4)
    for (const [u, v] of [
      [-8, 1],
      [-7, 5],
      [6, -5],
      [8, -2],
    ])
      b.disk(ink, x + u, y + v, 3)
    b.line('#b9a3a5', x - 6, y + 4, x + 6, y - 3, 2)
    for (const [u, v] of [
      [-8, 1],
      [-7, 5],
      [6, -5],
      [8, -2],
    ]) {
      b.disk('#b9a3a5', x + u, y + v, 2)
      b.d(cream, x + u - 1, y + v - 1, 2, 1)
    }
  },
  function shell(b, x, y) {
    b.disk(ink, x, y, 9)
    b.disk('#605878', x, y, 8)
    b.disk('#3a3656', x + 1, y + 1, 6)
    b.disk('#8a7796', x, y + 1, 4)
    b.disk('#3a3656', x + 1, y + 1, 2)
    for (let i = 0; i < 7; i++)
      b.d('#a9a2c0', x + R(Math.cos(3 + i * 0.5) * 7), y + R(Math.sin(3 + i * 0.5) * 7), 1, 2)
  },
  function cup(b, x, y) {
    b.d(ink, x - 6, y - 5, 12, 11)
    b.d(ink, x + 5, y - 3, 5, 7)
    b.d('#478d91', x - 5, y - 4, 10, 8)
    b.d('#94ffe7', x - 5, y - 4, 10, 1)
    b.d('#2f5f73', x + 1, y - 2, 4, 6)
    b.d(violet, x + 6, y - 2, 3, 1)
    b.d(violet, x + 8, y - 1, 1, 3)
    b.d(ink, x - 3, y - 4, 1, 4)
  },
  // Somebody is at home.
  function door(b, x, y) {
    for (let i = 0; i < 9; i++) {
      const w = R(Math.sqrt(81 - (9 - i) ** 2)) + 2
      b.d(ink, x - w, y - 11 + i, 2 * w + 1)
    }
    b.d(ink, x - 11, y - 2, 23, 11)
    b.d('#6d3945', x - 7, y - 6, 15, 14)
    b.d('#6d3945', x - 5, y - 8, 11, 2)
    b.d('#9f514b', x - 7, y - 6, 1, 14)
    b.d(ink, x, y - 8, 1, 16)
    b.d(peach, x + 3, y, 2, 2)
    b.d('#ffb45e', x - 5, y - 4, 4, 4)
    b.d(cream, x - 4, y - 3, 1, 3)
    b.d(peach, x - 9, y + 8, 19, 1)
  },
  function coin(b, x, y) {
    b.disk(ink, x, y, 6)
    b.disk('#ed965b', x, y, 5)
    b.disk('#ffcc87', x - 1, y, 3, 4)
    b.d('#a85c50', x - 1, y - 2, 1, 5)
  },
]
export const curio = (b, x, y, pick) =>
  curios[Math.min(curios.length - 1, Math.floor(pick * curios.length))](b, R(x), R(y))

/** A small face with headphones, for windows she rides past. */
export function face(b, x, y, way = 1) {
  b.disk('#ffffff', x, y, 8, 7)
  b.disk('#000000', x, y, 7, 6)
  b.d('#ffffff', x - 3 + way, y - 1, 7, 5)
  b.d('#000000', x - 1 + way, y, 1, 3)
  b.d('#000000', x + 2 + way, y, 1, 3)
  b.d('#ffffff', x - 8, y - 1, 3, 5)
  b.d('#ffffff', x + 6, y - 1, 3, 5)
  b.d('#000000', x - 7, y, 1, 3)
  b.d('#000000', x + 7, y, 1, 3)
}
export { ink, plum, violet, rose, red, peach, cream }
