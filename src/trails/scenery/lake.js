import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { ramp, lakeFloor as ground, lakeOrigin } from '../atlas.js'
import { brush, ink, plum, violet, rose, red, peach, cream } from '../../art/brush.js'
import { approach } from './clearings.js'
import { meadow } from './grass.js'
import { lakeLife } from './lake-life.js'
import { lakebed } from '../regions/lantern-hollow.js'
import { lakeWest, lakeEast, springs } from '../cave-mouths.js'
const R = Math.round,
  S = Math.sin,
  abs = Math.abs
// The panorama shows this span of its canvas. The west cut clears the cabin eaves.
const west = 48,
  east = 2477
export function lake() {
  const roots = meadow(lakeOrigin)
  const lanterns = [],
    grass = [],
    flowers = [],
    drips = []
  const trail = canvas(2480, 510)
  const { d, rnd, between, line, pine, rock, tuft, hanging, post } = brush(trail.getContext('2d'))
  function bridge() {
    for (let p of [390, 556]) {
      let y = ground(p)
      post(p, y, 42)
      d(ink, p - 2, y - 44, 18, 4)
      d(rose, p - 2, y - 44, 18)
      line(ink, p + 2, y - 33, p + 12, y - 42, 2)
      d(ink, p + 13, y - 41, 1, 8)
      lanterns.push([p + 13, y - 31])
      d(ink, p - 3, y, 7, 92)
      d(plum, p - 2, y + 3, 3, 89)
    }
    // The banks shelve down to the lakebed, which is also the roof of the hollow.
    for (let x = 379; x <= 567; x++) {
      let y = ground(x)
      d(ink, x, Math.max(y, lakebed(x + lakeOrigin) - 12), 1, 510)
      d(ink, x, y, 1, 7)
      d('#704053', x, y + 1, 1, 4)
      d(x % 8 ? peach : rose, x, y)
      if (x % 8 === 0) d(ink, x, y + 2, 1, 6)
      if (x < 390 || x > 556) continue
      let v = y - 30 + 8 * S(((x - 390) * Math.PI) / 166)
      d('#251d35', x, v, 1, 3)
      d(rose, x, v)
      if ((x - 390) % 14 === 0) {
        d('#29233e', x, v + 1, 2, y - v - 1)
        d('#b76d60', x, v + 1, 1, y - v - 2)
      }
    }
    for (const x of [382, 397, 547, 553]) hanging(x, ground(x) + 6, 9 + rnd() * 15)
  }
  function sign(x, y) {
    post(x, y, 24)
    for (let row = 0; row < 11; row++) {
      let q = 5 - abs(row - 5)
      let a = x - 12
      d(ink, a - 1, y - 25 + row, 27 + q, 2)
      d(row === 0 ? peach : row === 10 ? red : '#884b50', a, y - 25 + row, 25 + q)
    }
    d(cream, x - 5, y - 20, 11)
    for (let i = 0; i < 4; i++) {
      d(cream, x + 5 - i, y - 20 + i, 2)
      d(cream, x + 5 - i, y - 20 - i, 2)
    }
  }

  function cabin() {
    const x = 122,
      y = 239
    d(ink, x - 62, y - 63, 125, 66)
    d('#603950', x - 58, y - 58, 117, 58)
    for (let j = 0; j < 10; j++) {
      d('#412c46', x - 58, y - j * 6, 117, 2)
      d('#9d5456', x - 58, y - j * 6 + 2, 117, 1)
    }
    d(ink, x + 28, y - 101, 15, 41)
    d(plum, x + 30, y - 99, 11, 31)
    d(ink, x + 26, y - 103, 19, 6)
    d('#ce7a65', x + 27, y - 102, 17, 2)
    for (let j = 0; j <= 45; j++) {
      let w = 6 + j * 1.46
      d(ink, x - w, y - 103 + j, w * 2 + 1, 5)
      d('#302744', x - w, y - 103 + j, w * 2 + 1)
      d(j % 6 === 0 ? '#55344b' : '#984856', x - w + 2, y - 103 + j, w * 1.37)
      d('#ec8866', x - w, y - 103 + j, 3)
      d('#ffcf85', x + w - 2, y - 103 + j, 2)
    }
    for (let i of [-1, 1]) {
      let a = x + i * 35
      d(ink, a - 11, y - 42, 23, 26)
      d('#e98563', a - 9, y - 40, 19, 21)
      d('#ffd389', a - 8, y - 38, 17, 18)
      d('#412540', a - 1, y - 40, 2, 22)
      d('#412540', a - 10, y - 30, 21, 2)
      d(rose, a - 13, y - 17, 26, 2)
    }
    d(ink, x - 14, y - 46, 29, 46)
    d(rose, x - 12, y - 44, 25, 44)
    d('#31243e', x - 10, y - 42, 21, 42)
    for (let j = -8; j < 10; j += 5) d('#66374a', x + j, y - 40, 4, 40)
    d(peach, x + 5, y - 20, 2, 3)
    lanterns.push([x, y - 53])
    hanging(x - 51, y - 57, 18)
    hanging(x + 47, y - 56, 12)
  }
  function mill() {
    let x = 2150,
      y = ground(x)
    for (let j = 0; j < 96; j++) {
      let w = R(19 + j * 0.18)
      d(ink, x - w, y - 96 + j, 2 * w + 1)
      d('#966075', x - w + 2, y - 96 + j, 1.4 * w)
      d('#d88872', x - w + 2, y - 96 + j, 0.85 * w)
      if (j % 9 === 0) d(rose, x - w + 1, y - 96 + j, w * 1.4)
      if (j % 9 === 1) d(peach, x - w + 3, y - 96 + j, w * 0.55)
    }
    for (let j = 0; j < 32; j++) {
      d(ink, x - j, y - 126 + j, j * 2, 4)
      d(j % 5 ? '#4a3656' : red, x - j + 2, y - 126 + j, j * 1.4)
      d(rose, x - j, y - 126 + j, 2)
    }
    for (const k of [-1, 1]) {
      d(plum, x + k * 20 - 4, y - 48, 10, 17)
      d('#ffd584', x + k * 20 - 2, y - 46, 6, 12)
    }
  }
  function arch(x, y) {
    for (let i = -1; i <= 1; i += 2) {
      for (let j = 0; j < 8; j++) {
        let a = x + i * 40 - 9,
          b = y - j * 11
        d(ink, a - 1, b - 12, 22, 13)
        d(plum, a, b - 11, 20, 10)
        d(violet, a + 1, b - 11, 14, 8)
        d('#a16b74', a + 1, b - 11, 4, 8)
        if (j % 2 === 0) d(rose, a + 1, b - 11, 10)
      }
      d(ink, x + i * 40 - 15, y - 9, 32, 11)
      d(violet, x + i * 40 - 14, y - 8, 30, 4)
    }
    for (let j = -54; j < 55; j++) {
      let v = R(y - 92 - 25 * Math.sqrt(1 - Math.min(1, (j / 54) ** 2)))
      let q = R(y - 86 - 17 * Math.sqrt(1 - Math.min(1, (j / 32) ** 2)))
      d(ink, x + j, v, 1, q - v + 3)
      d(j % 9 === 0 ? plum : violet, x + j, v, 1, q - v)
      d('#9b6476', x + j, v, 1, 5)
      d(rose, x + j, v, 1, 2)
      d(peach, x + j, v)
      if (rnd() < 0.1) tuft(x + j, v, 3)
    }
    d(ink, x - 7, y - 119, 15, 23)
    d(red, x - 6, y - 118, 13, 20)
    d(peach, x - 4, y - 116, 9, 14)
    d('#ffe9ac', x - 4, y - 116, 9, 3)
    d(ink, x, y - 96, 1, 16)
    lanterns.push([x, y - 77])
    hanging(x - 36, y - 94, 27)
    hanging(x + 23, y - 105, 21)
  }
  function cave() {
    const shelter = (x) => ramp(x, lakeWest, 1240) * (1 - ramp(x, 1580, lakeEast))
    const overhang = (x) => R(ground(x) - 63 - 151 * shelter(x) + 14 * S(x * 0.028) + 4 * S(x * 0.096))
    const caprock = (x) =>
      Math.min(R(156 - 136 * shelter(x) + 8 * S(x * 0.038) + S(x * 0.13) * 2), overhang(x) - 21)
    // Overhanging rock, a sheltered lake and a continuous descending path.
    for (let x = lakeWest; x < lakeEast; x++) {
      let y = ground(x),
        m = shelter(x),
        top = caprock(x),
        rim = overhang(x)
      d(ink, x, top, 1, y - top + 10)
      d('#222848', x, rim, 1, y - rim + 5)
      d('#383555', x, rim + 16, 1, y - rim + 5)
      for (let i = 0; i < 3; i++) {
        let v = R(ground(x) - 14 - m * (62 - i * 19) + S(x * 0.027 + i * 2) * 15 + 2 * S(x * 0.17))
        d(['#41406a', '#2a3154', '#1c244a'][i], x, v, 1, y - v + 10)
      }
      if (x > 1172 && x < 1700) d('#202841', x, 308, 1, 62)
    }
    for (const a of [1252, 1313, 1511, 1585]) {
      for (let j = 0; j < 175; j++) {
        let w = R(8 + 18 * Math.exp(-j / 29) + 17 * Math.exp((j - 175) / 20) + 1.3 * S(j * 0.19))
        d('#1a213f', a - w, 138 + j, w * 2)
        d('#2a3154', a - w, 138 + j, w * 0.7)
        if (j % 13 == 0) d('#161c38', a - w, 138 + j, w * 1.5)
      }
    }
    // A rib of stone carries the eastern spring out over the lake.
    for (let j = 0; j < 61; j++) {
      const x = 1476 + R(8 * S(j * 0.04) + 2 * S(j * 0.26))
      const end = 1514 + R(5 * S(j * 0.07 + 1) + 2 * S(j * 0.31))
      d('#161c38', x, 124 + j, end - x)
      d('#232b4c', x + 2, 124 + j, end - x - 3)
      if (j % 11) d('#31365b', x + 3, 124 + j, 5)
    }
    // The roof closes over the tops of the pillars and the rib.
    for (let x = lakeWest; x < lakeEast; x++) {
      const rim = overhang(x),
        m = shelter(x)
      d('#1b1e3a', x, rim - 19, 1, 21)
      d(plum, x, rim - 5, 1, 8)
      d(violet, x, rim + 2)
      if (x % 7 === 0) {
        let l = R(between(6, 16) + m * between(0, 34))
        if ([1281, 1337, 1428, 1463, 1554].includes(x)) drips.push([x, rim + l])
        for (let j = 0; j < l; j++) {
          let w = R((1 - j / l) * 5)
          d('#191d38', x - w, rim + j, 2 * w + 1)
          d('#3a3656', x, rim + j, w)
        }
      }
      if (x % 5 === 0) pine(x, caprock(x) + 10, between(50, 149), '#141a34')
    }
    for (let j = 0; j < 27; j++) {
      let a = 1216 + j * 16
      rock(a, 310, between(6, 19), between(7, 20))
    }
    // Torn edges around the darker fissures. The water fans out over the
    // lip, meeting the moving sheets at their full width.
    for (const [x, w, y] of springs) {
      for (let j = -9; j < w + 9; j++) {
        const edge = Math.min(j, w - 1 - j)
        const h = R(12 + edge * 0.56 + 2 * S(j * 0.72))
        const foot = y + R(5 + S(j * 0.83) * 3 + edge * 0.4)
        d('#161c38', x + j, y - h - 2, 1, foot - y + h + 2)
        d('#303858', x + j, y - h, 1, foot - y + h - 2)
        d('#475177', x + j, y - h, 1, 2)
        if (edge < -4) continue
        d('#0b132b', x + j, y - h + 3, 1, h + 2)
        if (edge < 0) continue
        const wet = R(2 + Math.min(7, edge * 1.7) + S(j * 1.9))
        d('#32607b', x + j, y - wet, 1, wet)
        d(j % 5 ? '#669eb8' : '#a9dfd8', x + j, y - wet + 1, 1, wet - 1)
        if (j % 7 < 5) d('#b8e9e4', x + j, y - 1 - (j % 4 === 0 ? 1 : 0))
      }
    }
    for (const a of [1017, 1050, 1810, 1849]) {
      let y = ground(a)
      rock(a, y, 28, 84)
      rock(a - 10, y, 17, 49)
      pine(a, y, between(127, 202), ink, '#383352')
    }
    for (let a = 1000; a < 1870; a += 11) {
      // The boatyard is kept clear. The banks have little colonies of fungi.
      if ((a > 1200 && a < 1630) || S(a / 44) < -0.3) continue
      let y = ground(a)
      rock(a, y + 2, between(5, 17), between(6, 18))
      if (rnd() > 0.55) {
        let h = R(between(4, 9))
        d('#605782', a, y - h, 1, h)
        d('#74bccc', a - 2, y - h, 5, 2)
        d('#b4ebd6', a - 1, y - h - 1, 3)
      }
    }
    for (let x of [1092, 1170]) {
      post(x, ground(x), 30)
      d(ink, x - 2, ground(x) - 29, 5, 4)
      lanterns.push([x, ground(x) - 34])
    }
  }
  // The end pines shrink so that every bough stays inside the panorama.
  for (let x = 0; x < east; x += between(13, 32)) {
    const end = ramp(x, west, west + 43) * (1 - ramp(x, east - 43, east))
    const f =
      end *
      Math.max(
        1 - ramp(x, 186, 275),
        ramp(x, 617, 732) * (1 - ramp(x, 915, 1020)),
        ramp(x, 1795, 1870) * (1 - ramp(x, 1890, 2040)),
        ramp(x, 2290, 2410),
      )
    if (f > 0 && !approach(x + lakeOrigin)) pine(x, ground(x) + 4, between(65, 203) * f, ink, '#393453')
  }
  cabin()
  mill()
  arch(849, ground(849))
  cave()
  for (let x = 0; x < east; x++) {
    if (x >= 379 && x <= 567) continue
    let y = ground(x),
      c = x > 1034 && x < 1840
    d(ink, x, y, 1, 510 - y)
    let t = x % 8,
      h = R(8 + 6 * S(x * 0.062) + 3 * S(x * 0.117) + rnd() * 6)
    d('#3a3656', x, y + 2, 1, 6)
    d('#555073', x, y + 3, 1, 3)
    if (t != 7) {
      d('#242644', x, y + 8, 1, h)
      d('#191d38', x, y + 10, 1, h * 0.6)
    }
    if (t === 2 && rnd() > 0.45) d('#797099', x, y + 4, 2)
    d(c ? '#77698a' : rose, x, y + 1, 1, 2)
    d(c ? '#a6c6c9' : peach, x, y, 1, 1 + Number(rnd() > 0.6))
    if (rnd() > 0.83) d(c ? '#77698a' : rose, x, y + 2, 1, 2)
    if (!c && x > west + 5 && rnd() > 0.87 && !approach(x + lakeOrigin)) {
      tuft(x, y, 4, roots.plant)
      grass.push([x, y, between(4, 10)])
      if (rnd() > 0.75) flowers.push([x, y, between(7, 12)])
    }
  }
  for (let x of [
    228, 240, 247, 265, 274, 340, 348, 579, 583, 590, 626, 642, 752, 892, 924, 1900, 1930, 2011, 2034,
    2221, 2231,
  ]) {
    if (approach(x + lakeOrigin)) continue
    let y = ground(x)
    tuft(x, y, 7, roots.plant)
    for (let i = 0; i < 3; i++) flowers.push([x + i * 4, y, between(6, 12)])
  }
  lookout()
  bridge()
  sign(355, ground(355))
  sign(690, ground(690))
  function lookout() {
    let a = 2440,
      b = ground(a)
    for (let j = 0; j < 6; j++) {
      let w = 31 - 5 * j
      d(ink, a - w - 1, b - 7 * j - 8, 2 * w + 3, 9)
      d(plum, a - w, b - 7 * j - 7, 2 * w + 1, 6)
      d(violet, a - w, b - 7 * j - 7, w + 4, 5)
      d('#a06a75', a - w, b - 7 * j - 7, w + 1)
    }
    d(ink, a - 1, b - 101, 4, 62)
    d(peach, a, b - 100, 1, 60)
    d(ink, a - 3, b - 104, 8, 8)
    d(peach, a - 2, b - 103, 6, 6)
    hanging(a - 17, b - 11, 9)
  }
  const animate = lakeLife(lanterns, grass, flowers, drips)
  return (ctx, g, t, x, y, W) => {
    const dx = lakeOrigin - x
    if (dx > W || dx + east < 0) return
    ctx.drawImage(trail, west, 0, east - west, 510, dx + west, -y, east - west, 510)
    ctx.save()
    roots.paint(ctx, g, x, y, W)
    ctx.translate(dx, -y)
    animate(ctx, g, t, -dx, W)
    ctx.restore()
  }
}
