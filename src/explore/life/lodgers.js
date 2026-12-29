import { hull } from '../../lands/kit/behind/marks.js'

const { sin, cos, round } = Math
// Small incidental residents keep their distance from prompts. They
// inherit the scenery clock, including its reduced-motion pose.
export function lodgers(b, c, p, t) {
  const { d, disk, line } = b
  if (p.plan === 'kiln') {
    // A field mouse darts between the grain sack and a gap in the boards.
    const f = (t % 11) / 11
    const x = round(201 + 45 * Math.min(1, Math.max(0, (f - 0.2) * 4)))
    const y = -5 + round(14 * Math.max(0, (f - 0.65) * 5))
    if (f > 0.16 && y < 0) {
      b.ctx.save()
      b.ctx.beginPath()
      b.ctx.rect(178, -24, 90, 24)
      b.ctx.clip()
      line(c.wood, x - 4, y, x - 13, y - 2 + sin(20 * t), 1)
      disk(c.shade, x, y, 7, 4)
      disk(c.wood, x + 5, y - 1, 4, 4)
      disk(c.grain, x + 3, y - 5, 2)
      d(c.ink, x + 6, y - 2, 2, 2)
      d(c.rope, x + 9, y, 2)
      b.ctx.restore()
    }
  } else if (p.plan === 'lodge') {
    b.ctx.save()
    b.ctx.translate(0, -14)
    // Curled up on the upper quilt. The tail flicks every few breaths.
    const v = -166 + round(sin(t * 2) * 1.2)
    disk(c.ink, 148, v, 16, 9)
    disk(c.wood, 148, v, 14, 7)
    for (const x of [144, 149, 154]) d(c.shade, x, v - 6, 2, 4)
    for (const x of [130, 141]) {
      hull(b, c.ink, [
        [x, -179],
        [x + 5, -168],
        [x - 5, -168],
      ])
      hull(b, c.wood, [
        [x, -176],
        [x + 3, -168],
        [x - 3, -168],
      ])
    }
    disk(c.ink, 135, -166, 10, 8)
    disk(c.wood, 135, -166, 9, 7)
    disk(c.rope, 135, -162, 5, 3)
    d(c.ink, 129, -166, 4)
    d(c.ink, 138, -166, 4)
    d(c.shade, 134, -164, 3, 2)
    for (let j = 0; j < 18; j++) {
      const lift = j > 10 ? (j - 10) * Math.max(0, sin(t * 0.82)) ** 6 : 0
      disk(j < 13 ? c.shade : c.rope, 161 - j, -163 + 4 * sin(j * 0.18) - lift, 2)
    }
    b.ctx.restore()
  } else if (p.plan === 'steam') {
    const x = 203
    const y = -6 + round(1.5 * cos(2 * t))
    disk(c.ink, x, y, 11, 7)
    disk(c.pine, x, y, 10, 6)
    disk(c.sage, x, y + 1, 6, 4)
    for (const q of [-1, 1]) {
      disk(c.sage, x + 5 * q, y - 6, 4)
      d(c.ink, x + 5 * q - 1, y - 7, 3, t % 5 < 0.25 ? 1 : 3)
      disk(c.pine, x + 9 * q, -3, 4, 2)
    }
  } else if (p.plan === 'tower') {
    // The keeper's canary preens by the governor.
    const x = 174,
      y = -64
    d(c.ink, 165, -50, 37, 5)
    d(c.wood, 167, -49, 34, 2)
    line(c.ink, 195, -48, 181, -31, 3)
    d(c.ink, 180, -45, 4, 45)
    line(c.wood, x, y + 10, x, y + 15, 2)
    line(c.grain, x + 5, y + 1, x + 17, y - 1 + 3 * sin(t * 2), 3)
    disk(c.grain, x, y + 3, 9, 7)
    disk(c.rope, x + 3, y + 3, 6, 4)
    const v = y - 5 + round(7 * Math.max(0, cos(t * 1.4)) ** 8)
    disk(c.rope, x - 6, v, 6)
    disk(c.ink, x - 7, v - 1, 1)
    d(c.wood, x - 14, v + 1, 4, 2)
  } else if (p.plan === 'sorting') {
    // Carrier pigeon guarding a misdirected parcel.
    const x = 295,
      v = -43
    line(c.iron, x - 3, v + 4, x - 4, v + 13, 2)
    line(c.iron, x + 1, v + 4, x + 1, v + 13, 2)
    disk(c.steel, x, v + 3, 12, 7)
    line(c.iron, x, v, x + 16, v - 3, 5)
    disk(c.iron, x + 4, v + 2, 8, 5)
    const y = v - 5 + round(5 * Math.max(0, sin(3 * t)) ** 6)
    disk(c.pine, x - 8, y, 7)
    disk(c.ice, x - 10, y - 1, 2)
    disk(c.ink, x - 10, y - 1, 1)
    d(c.grain, x - 18, y + 1, 5, 2)
    d(c.red, x - 11, y + 4, 9, 2)
  }
}
