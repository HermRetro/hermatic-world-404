import { hull, trailing } from '../../../lands/kit/behind/marks.js'
import { cable } from '../craft.js'
import { halo } from '../light.js'
import { blend } from '../palettes.js'
import { footing, motes } from './strip.js'
import { lamp, pennant, ring, stain, timber } from './workshop.js'
import { pier, rubble, vault } from './stone.js'
import { crane } from './skyways.js'

const { PI, sin, cos, round } = Math

function nets(add, p, x, h, span) {
  const { dark, face, shadow, trim } = stain(p)
  add(x, span + 50, h + 64, (b, move, ground) => {
    for (const s of [-1, 1]) {
      timber(b, p, s * span, -h - 16, 154, 6)
      b.d(trim, s * span - 7, -h - 16, 15, 3)
      for (let j = 0; j < 3; j++) b.d(face, s * span - 9, 4 * j - h, 18, 2)
    }
    cable(b, dark, -span, -h, span, -h, 29)
    const mesh = span / 8
    for (let i = -6; i <= 6; i++) {
      const y = round(-h + 29 * (1 - (i / 8) ** 2))
      b.disk(dark, i * mesh, y, 4)
      b.disk(trim, i * mesh, y - 1, 2)
    }
    footing(b, p, span + 46, ground, 9)
    move((b, t) => {
      const breeze = 1.3 * t - x * 0.018
      const point = (i, j) => [
        i * mesh + j * 1.1 + sin(breeze - i * 0.33) * j * 0.93,
        -h + 29 * (1 - (i / 8) ** 2) + j * 9 + sin(breeze * 1.33 - i * 0.77) * j * 0.4,
      ]
      for (let i = -6; i < 6; i++) {
        for (let j = 0; j < 6; j++) {
          b.line(shadow, ...point(i, j), ...point(i + 1, j + 1))
          b.line(j === 5 ? face : shadow, ...point(i + 1, j), ...point(i, j + 1))
        }
      }
    })
  })
}

function marker(add, p, x, h, side) {
  const { dark, face } = stain(p)
  add(x, 88, h + 46, (b, move, ground) => {
    timber(b, p, 0, -h, 167, 5)
    b.d(dark, -42, 8 - h, 85, 6)
    b.d(face, -42, 8 - h, 82)
    b.line(dark, 0, 42 - h, side * 32, 11 - h, 5)
    pennant(move, p, 0, 19 - h, 47, 13, -side)
    lamp(move, p, side * 33, 12 - h, 29, 4, 0.27)
    footing(b, p, 87, ground, 13, true)
  })
}

function shore(add, p) {
  nets(add, p, 420, 98, 72)
  // Leave the zip line and the fishing derrick beyond it in open sky.
  crane(add, p, 1475, 1, 163, true)
}

function coast(add, p) {
  const { dark, face, shadow, trim } = stain(p)
  marker(add, p, 184, 126, 1)
  add(634, 174, 231, (b, move, ground) => {
    // The broken masts of a trawler on the reef lean with the wind.
    b.line(dark, -29, 8, 13, -189, 9)
    b.line(face, -28, 7, 14, -189, 2)
    b.line(dark, -78, -147, 79, -112, 6)
    b.line(face, -77, -147, 78, -112)
    for (const side of [-1, 1]) b.line(shadow, 11, -184, side * 96, -18, 2)
    for (let i = -113; i <= 113; i++) {
      const u = i / 113
      const y = -37 + round(8 * u - 24 * u * u)
      b.d(dark, i, y, 1, 153 - y)
      b.d(shadow, i, y + 5, 1, 53)
      b.d(face, i, y + 1, 1, 4)
      b.d(p.mid, i, y + 14, 1, 9)
      if (i % 25 === 0) b.disk(dark, i, y + 20, 4)
    }
    pennant(move, p, 13, -188, 49, 12)
    move((b, t) => {
      // The yard holds the seam still. A ripple runs from the free
      // edge through each torn panel before it reaches the mast.
      const fringe = (x, y) => {
        const phase = t * 1.84 - x * 0.064
        const bend = (y + 140) / 73
        const billow = bend * (6 + 5 * sin(phase) + 3 * sin(phase * 1.62))
        return [x + billow, y - billow * 0.32]
      }
      const edge = fringe(-70, -106)
      const fold = fringe(-44, -86)
      hull(b, face, [
        [-67, -140],
        [-8, -127],
        fringe(-28, -69),
        fringe(-32, -82),
        fringe(-41, -67),
        fold,
        fringe(-59, -74),
        fringe(-61, -97),
        edge,
      ])
      b.line(trim, -67, -140, ...edge)
      hull(b, shadow, [[-36, -133], fold, [-41, -114]])
    })
    footing(b, p, 168, ground, 11, true)
  })
  rubble(add, p, 889, 34)
  rubble(add, p, 1315, 51)
  marker(add, p, 1460, 107, -1)
  nets(add, p, 1719, 112, 96)
}

function rose(add, p, at, h, r) {
  const { dark, shadow, face, trim } = stain(p)
  add(at, r + 76, h + r + 95, (b, move, ground) => {
    const { disk, line } = b
    const y = -h
    const glass = blend(p.mid, p.far, 0.67)
    for (const side of [-1, 1]) {
      const x = side * (r + 18)
      pier(b, p, x, y + 6, 196, 14, true)
      if (side > 0) trailing(b, x + 4, y + 19, 63, shadow, face)
    }
    vault(b, p, 0, y + 7, r + 6, 24)
    disk(dark, 0, y, r + 6)
    disk(trim, 0, y, r + 1)
    disk(shadow, 0, y, r - 2)
    const panes = []
    const l = round(r * 0.13)
    for (let i = 0; i < 12; i++) {
      const a = (i * PI) / 6
      const u = cos(a),
        v = sin(a)
      const x = 0.64 * r * u,
        w = y + 0.64 * r * v
      panes.push([x, w])
      disk(i % 2 ? glass : face, x, w, l)
      ring(b, dark, x, w, r * 0.27, l + 1, a, 2)
      line(dark, 0, y, u * r, v * r + y)
    }
    disk(dark, 0, y, r * 0.33)
    disk(trim, 0, y, r * 0.27)
    disk(glass, 0, y, r * 0.23)
    disk(p.light, 0, y, 4)
    footing(b, p, r + 75, ground, 8, true)
    move((b, t) => {
      // A peal from the towers moves across the city every sixteen
      // seconds. Each rose window catches it petal by petal.
      const age = (t + 16 - at / 240) % 16
      for (let i = 0; i < panes.length; i++) {
        const lag = age - 0.16 * i
        if (lag <= 0 || lag >= 2.3) continue
        const [x, w] = panes[i]
        b.ctx.globalAlpha = 0.52 * sin((PI * lag) / 2.3) ** 2
        b.disk(p.light, x, w, l - 1)
        halo(b.ctx, x, w, 16, p.light)
      }
      const u = sin(t * 0.48 + at)
      b.ctx.globalAlpha = 0.34 + 0.16 * u + (age < 5 ? 0.5 * sin((PI * age) / 5) ** 2 : 0)
      halo(b.ctx, 0, y, 74, p.light)
      hull(b, p.light + '25', [
        [-r * 0.63, y],
        [0, y - 7],
        [-89 + u * 12, y + 174],
        [-141 + u * 12, y + 174],
      ])
      b.ctx.globalAlpha = 1
    })
    motes(move, p, -52, -13, 71, h + 8)
  })
}

function silent(add, p) {
  rose(add, p, 259, 116, 48)
  rose(add, p, 582, 125, 55)
  rubble(add, p, 1228, 51)
  add(1379, 72, 326, (b, move, ground) => {
    pier(b, p, 0, -217, 165, 23, true)
    footing(b, p, 71, ground, 6, true)
    motes(move, p, -7, -21, 113, 209)
  })
  rose(add, p, 1714, 135, 53)
}

export const coastland = { shore, coast, silent }
