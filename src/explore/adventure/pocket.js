import { brush } from '../../art/brush.js'
import { hull } from '../../lands/kit/behind/marks.js'
import { bell } from './fair.js'
import { halo } from '../scenery/light.js'
import { ink, brass, copper, ivory, gold, rose } from './ironwork.js'
import { stock, tools } from './tools.js'
import { afloat } from './grounds.js'

const { sin, round } = Math
export const blue = '#71ede1'
const glass = '#31759d'

export function jewel(b, x, y, r, lit = false) {
  const part = (color, ...pairs) =>
    hull(
      b,
      color,
      pairs.map(([u, v]) => [x + u * r, y + v * r]),
    )
  part(ink, [0, -1.38], [-1.25, 1], [1.25, 1])
  part(lit ? ivory : blue, [0, -1.1], [-1, 0.83], [1, 0.83])
  part(lit ? gold : glass, [0, -0.82], [-0.08, 0.38], [0.9, 0.8])
  part(lit ? copper : '#4baab4', [-0.08, 0.38], [-0.85, 0.8], [0.77, 0.8])
  b.line(ivory, x, y - r, x - 0.9 * r, y + 0.7 * r)
}

function diamond(b, x, y, r, tilt) {
  const point = (a, v) => [x + (a - tilt * v) * r, y + (v + tilt * a) * r]
  const a = point(0, -1),
    l = point(-0.8, -0.2),
    u = point(0, 1.2),
    z = point(0.8, -0.2)
  const p = point(0, -0.2)
  for (const [from, to, c] of [
    [a, l, ivory],
    [l, u, rose],
    [u, z, gold],
    [z, a, '#e97449'],
  ]) {
    hull(b, c, [from, to, p])
    b.line(ink, ...from, ...to)
  }
  b.line(brass, ...a, ...u)
  b.line(brass, ...l, ...z)
  return u
}

function ribbons(b, x, y, t, r) {
  for (let j = 0; j < 2; j++) {
    let a = x,
      v = y
    for (let i = 1; i <= r; i++) {
      const u = x + i * (j ? 1 : -1) * 0.73 + sin(i * 0.31 - t * 4) * i * 0.35
      b.line(j ? rose : gold, a, v, u, y + i, i > r - 5 ? 2 : 1)
      a = u
      v = y + i
    }
  }
}

// The glint, hook and the object all belong to the same spot. Taking the
// item leaves the empty hanger, including after the game has been reloaded.
export function roadside(b, g, site, left, right, t) {
  const { d, line, disk, ctx } = b
  for (const { id, x, y } of stock) {
    if (x < left - 60 || x > right + 60) continue
    const floor = y ?? round(site.floor.surface(x))
    const here = !g.finds.has(id)
    const col = id === 'prism' ? blue : gold
    let v = floor - 48
    if (id === 'bell') {
      const u = x - 16
      line(ink, u - 2, floor - 68, u - 2, floor - 6, 5)
      line(brass, u - 1, floor - 67, u - 1, floor - 5, 2)
      line(ink, u, floor - 69, x + 4, floor - 69, 3)
      line(copper, u, floor - 69, x + 4, floor - 69)
      line(ink, u + 2, floor - 54, x - 3, floor - 67, 2)
      d(ink, x - 1, floor - 66, 3, 10)
      disk(ink, u, floor - 70, 5)
      disk(copper, u, floor - 70, 3)
      d(ink, u - 5, floor - 9, 11, 9)
      d(brass, u - 4, floor - 8, 9, 2)
      if (here) bell(b, x, v, 1.13, true)
    } else if (id === 'kite') {
      const u = x + 9
      d(ink, u - 2, floor - 23, 6, 25)
      d(copper, u - 1, floor - 21, 2, 21)
      disk(ink, u, floor - 16, 7)
      disk(brass, u, floor - 16, 5)
      disk(gold, u, floor - 16, 2)
      if (here) {
        const z = x + 3 * sin(t * 2)
        v += round(3 * sin(t * 1.8))
        line(ivory, u, floor - 16, z, v)
        ribbons(b, ...diamond(b, z, v, 14, -0.36 + 0.12 * sin(t)), t, 10)
      }
    } else {
      // The triangular glass sits in a fork on the dark carousel plinth.
      for (const sign of [-1, 1]) {
        line(ink, x - 2, floor - 9, x + sign * 17 - 2, v + 6, 5)
        line(brass, x - 1, floor - 9, x + sign * 17 - 1, v + 6, 2)
        disk(ink, x + sign * 17, v + 7, 4)
        disk(here ? blue : brass, x + sign * 17, v + 7, 2)
      }
      d(ink, x - 9, floor - 11, 19, 12)
      d(brass, x - 8, floor - 9, 17, 3)
      if (here) jewel(b, x, v, 13)
    }
    if (!here) continue
    halo(ctx, x, v, 43, col)
    const a = round(1 + 3 * (0.5 + 0.5 * sin(t * 3)))
    d(ivory, x + 8 - a, v - 9, 1 + a * 2)
    d(ivory, x + 8, v - 9 - a, 1, 1 + a * 2)
  }
}

function flying(b, h, t) {
  const { x, y } = h
  const dir = h.dir
  const u = x - 19 * dir + 4 * sin(t * 2.4)
  const v = y - 81 + 3 * sin(t * 3.2)
  b.line('#f4e9c9', x + dir * 8, y - 21, u, v)
  ribbons(b, ...diamond(b, u, v, 19, dir * 0.25 + 0.18 * sin(t * 2.4)), t, 15)
}

// A little enamel rack. No outlines for missing items, counters or quest text.
const digits = ['010110010010111', '111001111100111', '111001111001111', '101101111001001']
function number(b, n, x, y, col) {
  const glyph = digits[n - 1]
  for (let i = 0; i < glyph.length; i++)
    if (glyph[i] === '1') b.d(col, x + (i % 3), y + Math.floor(i / 3))
}
export function pockets(ctx, g, height) {
  if (!g.started || g.reading || g.trip || g.climb || g.cable) return
  const b = brush(ctx)
  const { d } = b
  ctx.save()
  const y = height - 26
  const awake = g.time - g.selectedAt < 2.4
  let x = 23
  for (const [index, id] of [...tools, 'card'].entries()) {
    if (!g.finds.has(id)) continue
    const selected = g.equipped === id
    const col = selected ? gold : '#9293ab'
    ctx.globalAlpha = awake ? 1 : selected ? 0.76 : 0.58
    d('#10132cd9', x - 12, y - 11, 25, 29)
    d('#10132cd9', x - 10, y - 13, 21, 2)
    d(col, x - 10, y - 13, 21)
    d(col, x - 11, y + 17, 23)
    if (id === 'bell') bell(b, x, y, 0.81, true)
    if (id === 'prism') jewel(b, x, y, 7)
    if (id === 'kite') diamond(b, x, y - 1, 8, 0.23)
    if (id === 'card') {
      d(ivory, x - 8, y - 6, 17, 12)
      d('#437078', x - 7, y - 5, 14, 9)
      d('#1b3249', x - 7, y + 1, 14, 3)
      d(rose, x + 3, y - 6, 5, 6)
      if (g.finds.has('postmark')) b.disk(ink, x + 3, y - 1, 3)
    }
    number(b, index + 1, x - 1, y + 10, selected ? ivory : '#d1d9f0')
    x += 27
  }
  ctx.restore()
}

export function traces(b, g, t) {
  const { ctx, d, disk, line } = b
  const { hero: h, echo, beam, time } = g
  if (g.flying) flying(b, h, t)
  if (afloat(g) && !g.reduced) {
    for (let i = 0; i < 5; i++) {
      const q = (t * 1.3 + i / 5) % 1
      const v = h.y - 22 - q * 41
      if (v > afloat(g).top)
        disk('#9ef6e597', h.x + 13 * h.dir + 4 * sin(5 * q + 1.7 * i) - h.vx * q * 0.13, v, (i % 2) + 1)
    }
  }
  if (echo && echo.id === g.site.id && time - echo.at < 1.25) {
    const age = time - echo.at
    const r = g.reduced ? 145 : round(145 * Math.min(1, age * 1.8))
    const n = Math.ceil(r * 2.5)
    ctx.save()
    ctx.globalAlpha = 0.84 * (1 - age / 1.25)
    for (let i = 0; i < n; i++) {
      const a = (i * Math.PI * 2) / n
      d(ivory, echo.x + r * Math.cos(a), echo.y + r * sin(a), i % 8 === 0 ? 2 : 1)
    }
    ctx.restore()
  }
  if (beam && beam.id === g.site.id && time - beam.at < 0.72) {
    const { x, y, end } = beam
    ctx.save()
    ctx.globalAlpha = Math.min(1, (0.72 - time + beam.at) * 3)
    d('#70dfea4a', x, y - 3, end - x, 7)
    line(blue, x, y + 1, end, y + 1)
    line(ivory, x, y, end, y)
    halo(ctx, end, y, 23, blue)
    const z = Math.abs(end - x)
    if (z > 16) jewel(b, x + beam.dir * 13, y, 5)
    for (let j = -1; j <= 1; j++) line([rose, gold, blue][j + 1], end, y, end - beam.dir * 6, y - 11 * j)
    ctx.restore()
  }
}
