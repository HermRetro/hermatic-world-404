import { hull } from '../../kit/behind/marks.js'
import { letters } from './letters.js'

// What has fallen here. The same drawings lie in the rock, stand in the hills behind the valley, hang from the
// roofs and come down the shaft, in every size and lying on every side.
//
// Everything is drawn in a box from -0.5 to 0.5, upright. An outline is `[tone, points]`, a stroke
// `[tone, points, how thick]` and a ring `[tone, x, y, radius]`. Tones: 0 body, 1 shade, 2 rim.
const ring = (tone, x, y, r) => ({ ring: [x, y, r], tone })
const face = (tone, ...points) => ({ face: points, tone })
const stroke = (tone, thick, ...points) => ({ stroke: points, thick, tone })
const slab = (tone, left, top, right, bottom) =>
  face(tone, [left, top], [right, top], [right, bottom], [left, bottom])
const spokes = (many, r, thick = 0.05) =>
  Array.from({ length: many }, (_, n) => {
    const a = 0.3 + (n * Math.PI) / many
    const [x, y] = [r * Math.cos(a), r * Math.sin(a)]
    return stroke(0, thick, [-x, -y], [x, y])
  })

const drawings = {
  cup: [
    ring(0, 0.36, -0.02, 0.15),
    ring(1, 0.36, -0.02, 0.08),
    face(0, [-0.42, -0.3], [0.34, -0.3], [0.26, 0.16], [0.12, 0.3], [-0.2, 0.3], [-0.34, 0.16]),
    face(1, [0.1, -0.3], [0.34, -0.3], [0.26, 0.16], [0.12, 0.3], [0.02, 0.3]),
    stroke(2, 0.04, [-0.42, -0.3], [0.34, -0.3]),
    stroke(0, 0.07, [-0.24, 0.35], [0.16, 0.35]),
  ],
  chair: [
    stroke(0, 0.08, [-0.26, -0.5], [-0.26, 0.48]),
    stroke(1, 0.08, [0.12, -0.44], [0.12, 0.4]),
    stroke(0, 0.08, [0.3, 0.06], [0.3, 0.48]),
    stroke(0, 0.1, [-0.26, 0.02], [0.32, 0.02]),
    stroke(0, 0.07, [-0.26, -0.38], [0.12, -0.36]),
    stroke(0, 0.07, [-0.26, -0.2], [0.12, -0.18]),
    stroke(2, 0.03, [-0.28, -0.03], [0.32, -0.03]),
  ],
  door: [
    slab(0, -0.26, -0.5, 0.26, 0.5),
    slab(1, -0.17, -0.42, 0.17, -0.08),
    slab(1, -0.17, 0.04, 0.17, 0.42),
    stroke(2, 0.03, [-0.26, 0.5], [-0.26, -0.5], [0.26, -0.5]),
    ring(2, 0.19, -0.01, 0.035),
  ],
  key: [
    ring(0, 0, -0.32, 0.18),
    ring(1, 0, -0.32, 0.09),
    stroke(0, 0.1, [0, -0.16], [0, 0.48]),
    stroke(0, 0.09, [0, 0.3], [0.17, 0.3]),
    stroke(0, 0.09, [0, 0.44], [0.13, 0.44]),
    stroke(2, 0.03, [-0.04, -0.12], [-0.04, 0.46]),
  ],
  spoon: [
    face(
      0,
      [0, -0.5],
      [0.12, -0.4],
      [0.12, -0.22],
      [0.03, -0.12],
      [-0.03, -0.12],
      [-0.12, -0.22],
      [-0.12, -0.4],
    ),
    face(1, [0, -0.44], [0.06, -0.36], [0.06, -0.24], [0, -0.18]),
    stroke(0, 0.06, [0, -0.14], [0, 0.5]),
    stroke(2, 0.025, [-0.11, -0.4], [-0.11, -0.24]),
  ],
  bottle: [
    face(
      0,
      [-0.06, -0.5],
      [0.06, -0.5],
      [0.07, -0.22],
      [0.17, -0.06],
      [0.17, 0.5],
      [-0.17, 0.5],
      [-0.17, -0.06],
      [-0.07, -0.22],
    ),
    slab(1, -0.12, 0.05, 0.12, 0.3),
    stroke(2, 0.03, [-0.05, -0.46], [-0.06, -0.2], [-0.16, -0.04], [-0.16, 0.46]),
  ],
  wheel: [
    ring(2, 0, 0, 0.5),
    ring(0, 0, 0, 0.47),
    ring(1, 0, 0, 0.4),
    ...spokes(5, 0.42),
    ring(2, 0, 0, 0.07),
  ],
  clock: [
    ring(1, 0, 0, 0.5),
    ring(2, 0, 0, 0.45),
    ring(0, 0, 0, 0.42),
    stroke(2, 0.05, [0, 0.02], [0.2, -0.14]),
    stroke(2, 0.05, [0, 0.02], [-0.05, -0.32]),
    ...[0, 1, 2, 3].map((n) =>
      ring(2, 0.35 * Math.cos((n * Math.PI) / 2), 0.35 * Math.sin((n * Math.PI) / 2), 0.025),
    ),
  ],
  umbrella: [
    stroke(0, 0.05, [0, -0.5], [0, 0.4], [0.07, 0.48], [0.14, 0.4]),
    face(
      0,
      [0, -0.42],
      [0.28, -0.3],
      [0.48, 0],
      [0.24, -0.07],
      [0, 0],
      [-0.24, -0.07],
      [-0.48, 0],
      [-0.28, -0.3],
    ),
    face(1, [0, -0.42], [0.28, -0.3], [0.48, 0], [0.24, -0.07]),
    stroke(2, 0.03, [-0.48, 0], [-0.28, -0.3], [0, -0.42]),
  ],
  kettle: [
    stroke(1, 0.06, [-0.24, -0.16], [-0.2, -0.44], [0.2, -0.44], [0.24, -0.16]),
    face(0, [0.22, 0.02], [0.46, -0.24], [0.5, -0.18], [0.3, 0.28]),
    face(0, [-0.2, -0.2], [0.2, -0.2], [0.36, 0.16], [0.32, 0.42], [-0.32, 0.42], [-0.36, 0.16]),
    face(1, [0.08, -0.2], [0.2, -0.2], [0.36, 0.16], [0.32, 0.42], [0.12, 0.42]),
    stroke(2, 0.03, [-0.36, 0.16], [-0.2, -0.2], [0.2, -0.2]),
    ring(0, 0, -0.24, 0.05),
  ],
  boot: [
    face(0, [-0.24, -0.5], [0.08, -0.5], [0.1, 0.1], [0.4, 0.24], [0.42, 0.42], [-0.26, 0.42]),
    slab(1, -0.26, 0.4, 0.42, 0.5),
    stroke(2, 0.04, [-0.24, -0.48], [0.08, -0.48]),
  ],
  frame: [
    slab(0, -0.5, -0.38, 0.5, 0.38),
    slab(1, -0.38, -0.26, 0.38, 0.26),
    stroke(2, 0.03, [-0.5, 0.38], [-0.5, -0.38], [0.5, -0.38]),
    stroke(0, 0.02, [-0.3, 0.2], [-0.06, -0.08], [0.1, 0.1], [0.2, 0], [0.34, 0.2]),
  ],
  ladder: [
    stroke(0, 0.05, [-0.12, -0.5], [-0.12, 0.5]),
    stroke(0, 0.05, [0.12, -0.5], [0.12, 0.5]),
    ...[-0.4, -0.24, -0.08, 0.08, 0.24, 0.4].map((v) => stroke(0, 0.04, [-0.12, v], [0.12, v])),
    stroke(2, 0.02, [-0.14, -0.5], [-0.14, 0.5]),
  ],
  lamp: [
    stroke(0, 0.05, [0, -0.2], [0, 0.5]),
    stroke(0, 0.07, [-0.12, 0.48], [0.12, 0.48]),
    face(0, [-0.08, -0.46], [0.08, -0.46], [0.13, -0.2], [-0.13, -0.2]),
    face(2, [-0.05, -0.41], [0.03, -0.41], [0.05, -0.24], [-0.07, -0.24]),
    stroke(2, 0.03, [-0.12, -0.48], [0.12, -0.48]),
  ],
  house: [
    slab(1, 0.18, -0.52, 0.28, -0.2),
    face(0, [-0.44, 0.5], [-0.44, -0.04], [-0.1, -0.46], [0.42, 0], [0.42, 0.5]),
    face(1, [-0.1, 0.5], [-0.1, -0.46], [0.42, 0], [0.42, 0.5]),
    slab(1, -0.36, 0.06, -0.22, 0.22),
    slab(0, 0.06, 0.1, 0.18, 0.5),
    slab(0, 0.26, 0.1, 0.36, 0.22),
    stroke(2, 0.025, [-0.5, 0.02], [-0.1, -0.48], [0.48, 0.03]),
  ],
  tower: [
    slab(0, -0.16, -0.3, 0.16, 0.5),
    slab(1, 0.02, -0.3, 0.16, 0.5),
    face(0, [-0.2, -0.3], [0, -0.5], [0.2, -0.3]),
    stroke(2, 0.02, [-0.2, -0.3], [0, -0.5], [0.2, -0.3]),
    ...[-0.18, 0, 0.18, 0.36].map((v) => slab(1, -0.1, v, -0.04, v + 0.08)),
  ],
  piano: [
    face(
      0,
      [-0.5, 0.1],
      [-0.5, -0.06],
      [-0.18, -0.12],
      [0, -0.44],
      [0.32, -0.44],
      [0.5, -0.12],
      [0.5, 0.1],
    ),
    face(1, [-0.5, 0.1], [-0.5, 0.02], [0.5, 0.02], [0.5, 0.1]),
    stroke(0, 0.05, [-0.4, 0.1], [-0.36, 0.44]),
    stroke(0, 0.05, [0.4, 0.1], [0.36, 0.44]),
    stroke(2, 0.02, [-0.5, -0.06], [-0.18, -0.12], [0, -0.44], [0.32, -0.44]),
    stroke(2, 0.03, [-0.48, 0.02], [-0.18, 0.02]),
  ],
}

/** The names of everything that has a drawing. Any single letter is a thing too. */
export const names = Object.keys(drawings)

function letter(b, name, tones, place, size) {
  const rows = letters.get(name)
  const step = 1 / rows.length
  const left = (-rows[0].length * step) / 2
  for (const [tone, off] of [
    [tones[1], step * 0.3],
    [tones[0], 0],
  ])
    rows.forEach((row, j) =>
      [...row].forEach((on, i) => {
        if (on !== '#') return
        const [u, v] = [left + i * step + off, -0.5 + j * step + off]
        // A little larger than its place, or a turned letter shows its joints.
        const more = step + 1.4 / size
        hull(b, tone, [place(u, v), place(u + more, v), place(u + more, v + more), place(u, v + more)])
      }),
    )
}

/**
 * Draws one of them: `size` is how tall it stands, `turn` how far it lies over, a whole turn being 1.
 * `tones` are its body, its shade and its lit edge.
 */
export function thing(b, name, { x, y, size, turn = 0, tones }) {
  const [c, s] = [Math.cos(turn * 2 * Math.PI) * size, Math.sin(turn * 2 * Math.PI) * size]
  const place = (u, v) => [x + u * c - v * s, y + u * s + v * c]
  if (!drawings[name]) return letter(b, name, tones, place, size)
  for (const { tone, ring: circle, face: outline, stroke: way, thick } of drawings[name]) {
    const color = tones[tone]
    if (circle) {
      const [u, v] = place(circle[0], circle[1])
      b.disk(color, u, v, Math.max(1, circle[2] * size))
    } else if (outline)
      hull(
        b,
        color,
        outline.map(([u, v]) => place(u, v)),
      )
    else
      for (let n = 1; n < way.length; n++) {
        const wide = Math.max(1, Math.round(thick * size))
        const [from, to] = [place(...way[n - 1]), place(...way[n])]
        const half = (wide - 1) / 2
        b.line(color, from[0] - half, from[1] - half, to[0] - half, to[1] - half, wide)
      }
  }
}
