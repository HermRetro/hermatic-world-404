import { thing } from '../../lands/overflow/look/things.js'
import { hanging } from '../../lands/underside/look/far.js'
import { rail } from '../../lands/underside/behind/rail.js'
import { koi } from './koi.js'
import { colossal } from '../../lands/seam/look/far-library.js'
import { light, kelp } from '../../lands/seam/look/far-sea.js'
import { hull, smooth } from '../../lands/kit/behind/marks.js'
import { plate } from './plates.js'
import { halo } from './light.js'
import { dripstone } from './limestone.js'
import { blend } from './palettes.js'
import { waterfall } from './craft.js'

const { sin, cos, round, abs, max } = Math

// The drain collects the impossible flotsam from the rooms above it.
// A kettle is almost as large as the house. Even the paper is reflected.
function overflow(b, p, move) {
  const { d, disk } = b
  const tones = [p.mid, p.near, p.far]
  dripstone(b, p, move, -119, 71, 96)
  dripstone(b, p, move, 121, 44, 49)
  thing(b, 'chair', { x: -321, y: 161, size: 103, turn: -0.12, tones })
  thing(b, 'house', { x: -67, y: 157, size: 110, turn: 0.1, tones })
  thing(b, 'kettle', { x: 326, y: 159, size: 129, turn: 0.09, tones })
  for (const [i, x] of [-211, 205].entries()) {
    const y = i ? 47 : 74
    d(p.mid, x - 41, -80, 82, y + 80)
    for (let j = 0; j < 5; j++) d(p.near, x - 40, 16 * j, 80, 2)
    disk(p.near, x, y, 45)
    disk(p.far, x, y, 40)
    disk(p.near, x, y, 34)
    disk(p.mid, x, y, 31)
    for (let k = -2; k <= 2; k++) d(p.near, x + k * 9, y - 26, 4, 51)
    move((b, t) => {
      waterfall(b, p, x - 24, y + 24, 194, 48, t)
      // Flecks of spray settle back into the actual splash, leaving
      // the view between the falls clear for the objects dropping in.
      for (let n = 0; n < 13; n++) {
        const u = (t * 0.81 + n * 0.37 + i * 0.5) % 1
        const a = x + (n % 2 ? 1 : -1) * (14 + u * (18 + 2 * n))
        const v = 190 - u * (1 - u) * (24 + n * 4)
        b.ctx.globalAlpha = sin(u * Math.PI) * 0.59
        b.d(p.rim, a, v, 2, 2)
      }
      b.ctx.globalAlpha = 1
    })
  }
  // Paper flutters down. The porcelain takes a steeper arc and makes
  // a bigger splash. Ripples stay where the object hit the surface.
  move((b, t) => {
    for (let i = 0; i < 3; i++) {
      const cup = i === 2
      const age = (t * 0.09 + i / 3) % 1
      const fall = Math.min(1, age / 0.77)
      const x = cup ? 122 + 13 * sin(fall * 4) : 47 + sin(fall * 11 + i) * 39
      const y = -45 + 247 * (cup ? fall * fall : fall)
      if (cup) {
        thing(b, 'cup', { x, y, size: 24, turn: fall * 0.78, tones: [p.far, p.mid, p.rim] })
      } else {
        const dy = cos(fall * 31) * 7
        hull(b, p.rim, [
          [x - 14, y - dy],
          [x + 7, y + dy],
          [x + 16, y + dy + 4],
          [x - 9, y - dy + 5],
        ])
      }
      const hit = (age - 0.74) / 0.26
      if (hit < 0) continue
      const width = hit * (cup ? 46 : 29)
      b.ctx.globalAlpha = 1 - hit
      for (const side of [-1, 1]) {
        b.d(p.rim, x + side * width - 6, 190, 12)
        b.d(p.light, x + side * width * 0.72 - 3, 191, 6)
        if (cup && hit < 0.24) {
          const lift = hit / 0.24
          b.d(p.rim, x + side * (4 + lift * 14), 190 - 40 * lift * (1 - lift), 2, 3)
        }
      }
      b.ctx.globalAlpha = 1
    }
  })
}

function underside(b, p, move) {
  // From below, the foothills, a pine wood and a high railway all hang
  // the wrong way up, like the original shore. The moon is below the rail.
  const bank = ([body, shade, rim], high, tall, seed, long, y) => {
    const art = hanging({ tones: [body, shade, rim], high, tall, seed, long })
    plate(b, p, art, -594, y, { edge: (x) => -0.01 * max(0, abs(x) - 260) ** 2 })
  }
  const moon = p.night ? '#97d6eb' : '#ffbd80'
  halo(b.ctx, 141, 133, 108, moon)
  b.disk(moon, 141, 133, 52)
  for (let i = 0; i < 7; i++) b.d('#de795724', 112 + i * 4, 102 + i * 9, 19 + sin(i) * 18, 3)
  bank(['#2a6b85', '#286380', '#4f8fa0'], 46, 44, 4, 1600, 59)
  plate(b, p, rail(), -364, 111, { left: -313, right: 313 })
  bank(['#1d4a63', '#1a4259', '#3f7f8f'], 40, 76, 9, 1920, 18)
  move((b, t) => {
    const x = round(263 * sin(t * 0.184))
    for (let n = -1; n <= 1; n++) {
      const u = x + n * 27
      b.d(p.near, u - 12, 111, 25, 13)
      b.d(p.mid, u - 11, 123, 23)
      for (const end of [-8, 8]) b.disk(p.near, u + end, 111, 3)
      for (let i = -1; i <= 1; i++) b.d(p.rim, u + i * 6 - 1, 116, 3, 5)
    }
    const speed = cos(t * 0.184)
    const head = x + Math.sign(speed) * 38
    b.ctx.globalAlpha = Math.min(1, abs(speed) * 6)
    b.d(p.light, head, 119, 2, 3)
    halo(b.ctx, head, 119, 10, p.light)
    b.ctx.globalAlpha = 1
    koi(b, p, t)
  })
}

// Outside the aquarium: library shelves the size of buildings. Single
// loose pages curl off the shelves and swim up the lit side of the tank.
function seam(b, p, move) {
  const { d, line } = b
  plate(b, p, colossal({ seed: 4 }), -390, 197, { right: 153 })
  const glass = { left: 127, right: 388 }
  plate(b, p, light(), -531, 201, glass)
  plate(b, p, kelp({ seed: 5 }), -543, 191, glass)
  for (const x of [glass.left, glass.right]) {
    d(p.near, x - 7, -88, 15, 311)
    d(p.mid, x - 4, -88, 7, 302)
    d('#69b7ac', x - 4, -88, 1, 286)
    for (let y = 16; y < 191; y += 49) {
      d(p.near, x - 12, y, 23, 6)
      d(p.far, x - 10, y, 20)
    }
  }
  d(p.near, -383, 161, 501, 15)
  d(p.far, -383, 161, 502, 2)
  for (const x of [-279, 32]) {
    d(p.near, x - 2, -88, 5, 169)
    hull(b, p.near, [
      [x - 6, 69],
      [x + 6, 69],
      [x + 28, 93],
      [x - 28, 93],
    ])
    d(p.rim, x - 26, 93, 52, 3)
    d(p.light, x - 5, 96, 10, 5)
    halo(b.ctx, x, 101, 54, p.light)
  }
  // Hinges on one side and silk on the other. The book is part of the desk.
  for (const side of [-1, 1]) {
    const x = -125
    for (let i = 0; i < 48; i++) {
      const y = round(151 - sin(i * 0.061) * 9)
      d(p.mid, x + i * side, y, 1, 161 - y)
      d(p.rim, x + i * side, y, 1, 2)
    }
    line(p.far, x, 159, x + side * 51, 158, 2)
  }
  move((b, t) => {
    // Each leaf turns in the book before lifting off its spine. The
    // page creases become the fin rays when it crosses the glass.
    const cycle = t * 0.053
    const turn = (cycle * 7) % 1
    const angle = turn * Math.PI
    const tip = -125 - 43 * cos(angle)
    const lift = 143 - 29 * sin(angle)
    const curl = -125 - 26 * cos(angle - 0.42)
    b.ctx.globalAlpha = smooth(8 * Math.min(turn, 1 - turn))
    hull(b, p.far, [
      [-125, 151],
      [curl, lift - 2],
      [tip, lift],
      [tip + 8, lift + 6],
      [-125, 156],
    ])
    b.line(p.rim, -125, 150, curl, lift - 3)
    b.line(p.rim, curl, lift - 3, tip, lift)
    for (let i = 0; i < 7; i++) {
      const u = (cycle + i / 7) % 1
      const x = -86 + u * 440 + sin(u * 12 + i) * 7
      const y = 144 - 72 * sin(u * 2.7) + u * (22 * sin(i * 13 + u * 9) - 8)
      const fold = smooth((x - 101) / 51)
      const wave = sin(t * 3.4 + i)
      const h = wave * 6 * (1 - fold)
      const nose = [x + 11 + fold * 4, y + 3]
      const top = [x - 4, y + h - fold * 6]
      const foot = [x - 9, y + 4 + wave * 1.7 * fold]
      const fin = [x + 3, y + h + 5 + fold * 8]
      const opacity = Math.min(1, u * 25, (1 - u) * 13)
      b.ctx.globalAlpha = opacity
      hull(b, blend(p.rim, '#9cd7c5', fold), [foot, top, nose, fin])
      if (fold > 0) {
        b.ctx.globalAlpha = opacity * fold
        hull(b, '#65a8b5', [foot, nose, fin])
        const end = x - 8 - fold * (8 + wave * 3)
        const sweep = sin(t * 3.4 + i - 1.2) * 4
        hull(b, '#8fc3c2', [foot, [end, y - 3 + sweep], [end + 3, y + 4 + sweep], [end, y + 10 + sweep]])
        b.line('#416277', ...top, ...fin)
        b.d('#234560', x + 7, y + 2, 2, 2)
      }
    }
    b.ctx.globalAlpha = 1
    for (let i = 0; i < 14; i++) {
      const y = 187 - ((t * (9 + (i % 4)) + i * 38) % 201)
      const x = 171 + sin(i * 51 + t * 0.7) * 9 + i * 14
      b.disk('#cfecd963', x, y, 1 + (i % 2))
    }
  })
}

export const deep = { overflow, underside, seam }
