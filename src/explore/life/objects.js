import { growingBed, canvasArt, produce, seat, shelter } from './wares.js'
import { hull } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import {
  bag,
  bookcase,
  crate,
  flowers,
  kiteFlag,
  lamp,
  lineOf,
  note,
  planks,
  post,
  tarp,
  wheel,
} from './craft.js'
const { sin, cos, round, abs, PI } = Math

function clothLine(b, c, ground, t, odd) {
  const { d } = b
  for (const x of [-53, 53]) post(b, c, x, -67, ground(x))
  lineOf(b, c.dark, -53, -63, 53, -63, 9)
  for (const x of [-36, -12, 12, 36]) {
    const y = -54 - round((x / 53) ** 2 * 9)
    d(c.dark, x - 8, y - 2, 2, 6)
    d(c.dark, x + 5, y - 2, 2, 6)
    // Washing in the studio consists of clipped-out miniature skies.
    for (let j = 0; j < 20; j++) {
      const u = x - 8 + round(j * 0.24 * sin(j * 0.1 - t * 3 + x))
      if (odd) {
        d(j < 6 ? c.iron : j < 14 ? c.red : c.dark, u, y + j + 1, 17)
        if (j === 10) b.disk(c.light, u + 9 + 3 * cos(t + x), y + j + 1, 3)
        if (j === 17) d(c.steel, u + 4, y + j, 9)
      } else {
        const w = abs(x) === 12 && j < 8 ? 4 : 0
        d(x > 0 ? c.cloth : c.pine, u - w, y + j + 1, 17 + 2 * w)
        if (j === 17 || j === 3) d(x > 0 ? c.wood : c.steel, u, y + j + 1, 17)
      }
    }
  }
}
function reel(b, c, x, y, t) {
  wheel(b, c, x, y, 15, t)
  b.d(c.ink, x - 1, y, 3, 21)
  b.d(c.grain, x, y, 1, 20)
  const dir = cos(t)
  b.line(c.rope, x, y, x + 10 * dir, y + 10 * sin(t), 2)
  b.disk(c.wood, x + 10 * dir, y + 10 * sin(t), 2)
}
function net(b, c, ground, t) {
  const { line, d } = b
  for (const x of [-45, 32]) post(b, c, x, -51, ground(x))
  lineOf(b, c.grain, -45, -48, 33, -48, 8, 2)
  for (let i = 0; i < 11; i++) {
    const x = -43 + 7 * i,
      y = -48 + 8 * sin((i * PI) / 10)
    const low = y + 20 + sin(t + i * 0.3) * 2
    for (const side of [-1, 1]) {
      if (i + side < 0 || i + side > 10) continue
      line(c.steel, x, y, x + side * 7, low)
    }
    d(c.iron, x - 1, low, 3, 3)
    if (!(i % 3)) b.disk(c.red, x, y, 3)
  }
}
function instrument(b, c, kind, t, feet, region) {
  const { d, line, disk } = b
  const y = -41
  for (const z of [-17, 17]) {
    line(c.ink, -1, y, z, feet(z) - 1, 3)
    line(c.grain, 0, y, z + 1, feet(z))
  }
  if (kind === 'camera') {
    planks(b, c, -17, y - 22, 33, 22)
    d(c.iron, -7, y - 25, 15, 4)
    disk(c.ink, 0, y - 11, 10)
    disk(c.steel, 0, y - 11, 7)
    disk(c.dark, 0, y - 11, 5)
    disk(c.ice, 2, y - 13, 2)
  } else if (kind === 'aerial') {
    d(c.dark, -2, -96, 5, 81)
    for (let j = 0; j < 4; j++) {
      line(c.iron, -30, -89 + j * 8, 30, -68 + j * 8, 3)
      line(c.steel, -30, -89 + j * 8, 30, -68 + j * 8)
    }
    disk(sin(t * 2) > 0.5 ? c.light : c.red, 0, -97, 3)
  } else if (kind === 'lens') {
    disk(c.dark, 0, y - 14, 19)
    disk(c.wood, 0, y - 14, 17)
    disk(c.ink, 0, y - 14, 14)
    disk(c.steel, 0, y - 14, 12)
    hull(b, c.ice, [
      [-10, y - 10],
      [1, y - 24],
      [9, y - 18],
    ])
    disk(c.light, -6, y - 17, 2)
  } else {
    const horn = kind === 'horn'
    const slope = horn
      ? 0.5
      : ({
          cloud: 0.14,
          'moonlit-heights': 0.75,
          glass: 0.32,
          observatory: 0.89,
          edge: 0.11,
          basin: -0.43,
        }[region] ?? 0.5)
    const casing =
      region === 'basin' || region === 'waterworks'
        ? c.iron
        : region === 'frost' || region === 'glass'
          ? c.steel
          : c.wood
    const end = region === 'observatory' ? 34 : 26
    const center = (i) => round(y - 6 - i * slope)
    const radius = (i) =>
      horn ? round(3 + ((18 + i) / (end + 18)) ** 3 * 14) : i > 4 ? 9 : i > -8 ? 6 : 4
    for (let i = -18; i <= end; i++) {
      const v = center(i)
      const w = radius(i)
      d(c.ink, i, v - w, 1, 2 * w + 1)
      d(i % 13 ? casing : c.dark, i, v - w + 2, 1, 2 * w - 3)
      d(c.rope, i, v - w + 3)
      if (!horn && (i === 5 || i === end - 4)) d(c.grain, i, v - w + 1, 2, 2 * w - 1)
    }
    const h = radius(end)
    disk(c.dark, end, center(end), 5, h + 1)
    disk(horn ? c.ink : c.steel, end + 2, center(end), 3, h - 1)
    if (!horn) {
      d(c.ice, end + 1, center(end) - 5, 2, 3)
      if (region === 'frost' || region === 'moonlit-heights')
        for (let i = 5; i < end; i++) d(c.ice, i, center(i) - 10, 1, 2 + round(cos(i)))
      if (region === 'glass')
        hull(b, c.ice, [
          [end + 3, center(end) - 7],
          [end + 11, center(end) - 3],
          [end + 4, center(end) + 4],
        ])
    }
    disk(c.ink, 0, y - 1, 5)
    disk(c.grain, 0, y - 1, 3)
    d(c.dark, -1, y - 2, 2, 2)
  }
}

// Everything is drawn relative to the same floor sample as the player.
// Legs, pegs, stakes and wheels each take a separate measurement.
export function setting(b, c, kind, t, ground, active = false, odd = false, region = '') {
  const { d, disk, line } = b
  const feet = (x) => round(ground(x))
  switch (kind) {
    case 'letterbox':
      post(b, c, 0, -41, feet(0))
      disk(c.ink, 0, -43, 12, 10)
      d(c.ink, -12, -43, 24, 13)
      disk(c.red, 0, -42, 10, 9)
      d(c.red, -10, -43, 20, 11)
      d(c.grain, -8, -48, 16, 2)
      d(c.dark, -8, -43, 16, 4)
      d(c.ink, -6, -42, 12, 2)
      line(c.dark, 9, -35, 10, -55, 2)
      d(active ? c.light : c.wood, 11, -55, 7, 5)
      if (active) note(b, c, 0, -38)
      break
    case 'bench':
    case 'tea':
      seat(b, c, feet, region)
      if (kind === 'tea') {
        disk(c.red, -15, -18, 6, 5)
        d(c.grain, -18, -25, 7, 3)
        d(c.cloth, 9, -19, 7, 6)
      }
      break
    case 'boat':
      for (const x of [-26, 26]) post(b, c, x, -20, feet(x))
      for (let y = 0; y < 15; y++) {
        const r = round(50 - Math.sqrt(y / 15) * 23)
        d(c.ink, -r - 2, y - 28, 2 * r + 5, 3)
        d(y % 5 ? c.wood : c.grain, -r, y - 28, 2 * r + 1)
      }
      line(c.dark, -29, -6, 31, -51, 4)
      line(c.rope, -28, -6, 32, -51, 2)
      line(c.wood, 24, -43, 32, -50, 5)
      break
    case 'nets':
      net(b, c, feet, t)
      break
    case 'sacks':
    case 'basket':
      bag(b, c, -9, feet(-9), 11)
      bag(b, c, 10, feet(10), 8)
      if (kind === 'basket') flowers(b, c, -28, feet(-28), t)
      break
    case 'seeds':
      growingBed(b, c, feet, t, active, region)
      if (active)
        for (let i = 0; i < 4; i++) {
          const y = -24 - ((t * 17 + i * 8) % 36)
          disk(c.light, 14 * sin(i + t), y, 1)
        }
      break
    case 'hive':
      for (const x of [-13, 13]) post(b, c, x, -12, feet(x))
      d(c.dark, -20, -13, 41, 5)
      for (let j = 0; j < 6; j++) {
        const r = round(17 - 12 * (j / 5) ** 2)
        disk(c.dark, 0, -16 - 5 * j, r + 2, 5)
        disk(c.grain, 0, -17 - 5 * j, r, 3)
      }
      disk(c.ink, 0, -18, 5, 4)
      for (let i = 0; i < 4; i++) {
        const x = round(25 * sin(i * 5 + t * 1.63)),
          y = -37 + 20 * sin(i * 1.6 + t * 2)
        d(c.ice, x - 1, y - 2, 3, 2)
        d(c.dark, x - 2, y, 5, 2)
        d(c.light, x, y, 2, 2)
      }
      break
    case 'logs':
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3 - i; j++) {
          const x = j * 16 + i * 8 - 16,
            y = feet(x) - 9 - i * 14
          disk(c.ink, x, y, 10)
          disk(c.wood, x, y, 8)
          disk(c.grain, x, y, 6)
          disk(c.shade, x, y, 3)
        }
      line(c.dark, -12, -33, 5, -58, 4)
      line(c.rope, -12, -33, 5, -58, 2)
      hull(b, c.steel, [
        [-10, -43],
        [-2, -38],
        [-3, -32],
        [-16, -34],
      ])
      break
    case 'benchlamp':
    case 'lamp':
    case 'flag':
    case 'signpost':
      post(b, c, 0, -70, feet(0))
      if (kind === 'flag') kiteFlag(b, c, 0, -68, t * 1.2)
      else if (kind === 'signpost') {
        for (const a of [-1, 1]) {
          const v = -48 + a * 9
          d(c.dark, -16, v, 33, 13)
          d(c.wood, -15, v + 1, 31, 10)
          for (let i = 0; i < 5; i++) d(c.cloth, 8 * a - a * i, v + 6 - i, 1, i * 2 + 1)
          d(c.cloth, -4, v + 5, 10, 3)
        }
      } else {
        d(c.wood, -2, -69, 28, 4)
        line(c.ink, 0, -49, 19, -67, 2)
        const x = 21 + 2 * sin(t * 1.31)
        line(c.ink, 21, -65, x, -49)
        lamp(b, c, x, -43)
      }
      break
    case 'camp':
      shelter(b, c, feet, t, region)
      break
    case 'cart':
    case 'cases':
      if (kind === 'cart') {
        d(c.dark, -36, -19, 78, 6)
        line(c.wood, 22, -16, 57, -25, 3)
        crate(b, c, -25, -18, 27, 22)
        bag(b, c, 14, -18)
        for (const x of [-22, 23]) wheel(b, c, x, feet(x) - 11, 11)
      } else {
        crate(b, c, -26, feet(-17))
        crate(b, c, -1, feet(11), 25, 15)
        bag(b, c, -11, feet(-17) - 22, 7)
      }
      break
    case 'pump':
    case 'tools':
      post(b, c, 0, -55, feet(0))
      d(c.iron, -9, -52, 18, 50)
      d(c.steel, -7, -53, 3, 49)
      for (let i = 0; i < 3; i++) {
        d(c.ink, -12, -14 - i * 20, 25, 6)
        d(c.steel, -10, -13 - i * 20, 21, 2)
      }
      if (kind === 'pump') {
        d(c.iron, 0, -42, 31, 8)
        d(c.steel, 1, -41, 29, 2)
        d(c.dark, 25, -38, 7, 8)
        for (let i = 0; i < (active ? 6 : 1); i++) {
          const u = (t * 1.4 + i * 0.19) % 1
          d(c.ice, 27, -31 + (23 + feet(27)) * u * u, 2, 4)
        }
        d(c.iron, 14, feet(27) - 10, 26, 11)
        d(c.ice, 16, feet(27) - 10, 22, 2)
      } else crate(b, c, 9, feet(17), 21, 16)
      reel(b, c, -4, -33, active ? t * 1.1 : 0)
      break
    case 'clock':
      planks(b, c, -18, -64, 36, 64)
      disk(c.ink, 0, -49, 16)
      disk(c.rope, 0, -49, 13)
      for (const a of [t, t / 12]) line(c.dark, 0, -49, 9 * sin(a), -49 - 9 * cos(a), 2)
      line(c.dark, 0, -31, 7 * sin(t * 2), -11, 2)
      disk(c.rope, 7 * sin(t * 2), -11, 5)
      break
    case 'horn':
    case 'lens':
    case 'scope':
    case 'camera':
    case 'aerial':
      instrument(b, c, kind, t, feet, region)
      break
    case 'easel':
    case 'pencils':
      for (const x of [-19, 19]) line(c.wood, x, feet(x), 0, -59, 3)
      d(c.dark, -22, -51, 44, 37)
      d(c.cloth, -19, -49, 38, 31)
      canvasArt(b, c, region, t, active)
      d(c.grain, -25, -18, 50, 3)
      break
    case 'books':
    case 'loom':
      if (kind === 'books') bookcase(b, c, -22, 0, 44, 58)
      else {
        for (const x of [-22, 22]) post(b, c, x, -47, feet(x))
        for (let i = -19; i < 20; i++) d(i % 3 ? c.rope : c.red, i, -45, 1, 32)
        for (let i = 0; i < 3; i++) d(c.pine, -19, -26 + i * 4, 39, 2)
        d(c.grain, -28, -37 + 3 * sin(t * 2), 56, 3)
      }
      break
    case 'crane':
      post(b, c, -17, -90, feet(-17))
      line(c.dark, -17, -43, 36, -88, 4)
      d(c.wood, -22, -89, 72, 6)
      wheel(b, c, 39, -87, 9, t * 0.4)
      {
        const y = active ? -74 : -53 + sin(t * 0.7) * 10
        line(c.dark, 42, -86, 42, y)
        crate(b, c, 28, y + 25, 28, 25)
      }
      break
    case 'laundry':
      clothLine(b, c, feet, t, odd)
      break
    case 'stall':
    case 'stage':
      for (const x of [-56, 56]) post(b, c, x, -66, feet(x))
      d(c.wood, -56, -62, 112, 6)
      if (kind === 'stage')
        for (const x of [-56, 56]) {
          const w = active ? 11 : 49
          d(c.red, x < 0 ? x : x - w, -57, w, 59)
          for (let i = 3; i < w; i += 7) d(c.shade, x < 0 ? x + i : x - i, -57, 3, 57)
        }
      else {
        planks(b, c, -48, -22, 96, 24)
        produce(b, c, region)
      }
      tarp(b, c, -62, -70, 124, 0, t, region === 'shore' ? c.iron : region === 'root' ? c.pine : c.red)
      break
    case 'nest':
      for (let i = 0; i < 3; i++) disk(c.cloth, -8 + i * 8, -10, 4, 6)
      for (let i = 0; i < 12; i++)
        line(i % 2 ? c.wood : c.grain, -18 + sin(i * 6) * 11, -12 + i, 18 + cos(i) * 10, -4 - (i % 6))
      break
    case 'urn':
    case 'rubble':
      for (const x of [-24, 22])
        b.rock(x, feet(x) + 1, 14, x < 0 ? 9 : 13, [c.dark, c.shade, c.iron, c.steel])
      if (kind === 'rubble') {
        for (let i = -1; i < 2; i++) {
          const u = i * 11
          d(c.ink, u - 5, feet(u) - 21 + i * 5, 13, 24 - i * 5)
          d(c.iron, u - 4, feet(u) - 19 + i * 5, 10, 21 - i * 5)
          d(c.steel, u - 3, feet(u) - 18 + i * 5, 2, 16 - i * 5)
        }
        break
      }
      disk(c.dark, 0, -13, 13, 15)
      disk(c.wood, 0, -13, 10, 13)
      d(c.shade, -7, -31, 15, 13)
      d(c.grain, -10, -31, 21, 3)
      d(c.rope, -10, -15, 21, 3)
      break
    case 'crystals':
      for (let i = -1; i <= 1; i++) {
        const x = i * 11,
          v = -32 + i * i * 14
        hull(b, c.iron, [
          [x - 8, feet(x - 8) + 3],
          [x - 6, v + 8],
          [x, v],
          [x + 4, v + 5],
          [x + 8, feet(x + 8) + 3],
        ])
        hull(b, c.steel, [
          [x - 6, 0],
          [x, v],
          [x + 3, v + 11],
        ])
      }
      for (let j = -1; j < 2; j++) {
        const x = j * 11
        const v = -32 + j * j * 14
        line(active ? c.light : c.ice, x, v, x + 5, v + 6, 2)
        if (active) line(c.ice, x, v, x - 2, feet(x))
      }
      halo(b.ctx, 0, -20, active ? 61 : 27, c.ice)
      break
  }
}
