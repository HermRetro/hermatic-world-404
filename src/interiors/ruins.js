import { ink, peach, cream, rose } from '../art/brush.js'
import { lever, star } from './details.js'
import { combination } from './places.js'
import { blocks, bloom, deck, flicker, lantern, stamp } from './rooms/craft.js'
import { emit } from '../lighting/lights.js'
import { cool } from '@hermretro/hermatic-engine/rendering/batch'

const S = Math.sin,
  C = Math.cos
const jade = '#8dffda'

export function glyph(b, x, y, v, c = cream) {
  const { disk, d } = b
  if (v === 0) star(b, x, y, 5, c)
  if (v === 1) {
    disk(c, x, y, 6)
    disk('#27223d', x + 3, y - 2, 5)
  }
  if (v === 2) {
    disk(c, x, y, 4)
    for (let i = 0; i < 8; i++)
      d(c, x + 7 * S((i * Math.PI) / 4) - 1, y + 7 * C((i * Math.PI) / 4) - 1, 2, 2)
  }
}

function column(b, x, top, y) {
  const { d } = b
  for (let v = y; v > top; v -= 16) {
    d(ink, x - 10, v - 16, 21, 16)
    d('#533751', x - 9, v - 15, 19, 15)
    d('#815165', x - 8, v - 15, 10, 14)
    d('#bc6969', x - 8, v - 15, 3, 12)
    d('#452d49', x - 3, v - 13, 2, 11)
    d('#e39477', x - 8, v - 15, 15)
    d('#382840', x - 8, v - 2, 17)
  }
  for (const v of [top, y - 11]) {
    d(ink, x - 16, v, 33, 11)
    d('#8a4752', x - 15, v + 1, 31, 8)
    d('#dd8061', x - 14, v + 2, 29, 3)
    d(peach, x - 13, v + 2, 17)
    d('#4c3048', x - 11, v + 6, 23, 2)
  }
}

function alcove(b, x, y, night, passage) {
  const { d, pine, disk, rnd } = b
  function arch(r, color) {
    disk(color, x, y - 65, r)
    d(color, x - r, y - 65, 2 * r + 1, 65)
  }
  arch(39, '#231c36')
  arch(36, '#784458')
  arch(33, '#b66764')
  arch(31, ink)
  const sky = night
    ? ['#272749', '#45456d', '#656094', '#997694']
    : ['#714068', '#ad536c', '#eb7866', '#ffbe79']
  for (let i = -27; i <= 27; i++) {
    const h = Math.sqrt(729 - i * i)
    d(sky[0], x + i, y - 65 - h, 1, h + 6)
    for (let j = 1; j < 4; j++) d(sky[j], x + i, y - 60 + j * 11 - 11, 1, 11)
    const rise = 15 + 6 * S(i * 0.1) + rnd() * 4
    d('#503454', x + i, y - 12 - rise, 1, rise + 13)
  }
  for (let j = 0; j < 6; j++) pine(x - 22 + j * 9, y, 15 + rnd() * 26, '#292239')
  b.view?.(x - 27, y - 92, 55, 92, (j) =>
    j >= 27 ? 0 : 27 - Math.floor(Math.sqrt(729 - (j - 27) ** 2)),
  )
  for (let i = 0; i < 13; i++)
    d('#a97370', x - 35 * C((i * Math.PI) / 12), y - 65 - 35 * S((i * Math.PI) / 12), 2, 3)
  if (passage) {
    for (let i = 0; i < 3; i++) d('#ac7769', x - 17 + i * 3, y - 3 - i * 3, 35 - i * 6, 2)
    return
  }
  for (let i = -1; i <= 1; i++) d('#242039', x + i * 13, y - 86, 3, 85)
  d('#35223b', x - 27, y - 62, 55, 3)
}

function dialSeat(b, x, value) {
  const { d, disk, line } = b
  for (const side of [-1, 1]) {
    line(ink, x + side * 29, -1, x + side * 17, -44, 7)
    line('#af5c53', x + side * 29, -3, x + side * 17, -44, 3)
  }
  for (const [r, color] of [
    [35, ink],
    [32, '#924855'],
    [30, '#dd805e'],
    [28, '#512e48'],
    [22, '#b66156'],
    [20, '#30233f'],
    [16, '#27223d'],
  ])
    disk(color, x, -43, r)
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12
    const u = x + 25 * S(a),
      v = -43 + 25 * C(a)
    d(i % 2 ? '#894351' : '#fead69', u - 1, v - 1, 3, 3)
    if (i % 2 === 0) d(cream, u - 1, v - 1, 2)
  }
  d(ink, x - 32, -7, 65, 7)
  d('#b35b53', x - 31, -6, 63, 3)
  d(peach, x - 31, -6, 63)
  // Leave the gap between the medallion and wheel clear for the Turn marker.
  disk(ink, x, -111, 17)
  disk('#e5966c', x, -111, 15)
  disk('#27223d', x, -111, 13)
  // The upper cut-outs are dark. An aligned wheel lets the sky show through.
  glyph(b, x, -111, value, '#91647a')
}

function hall(b, place, night) {
  const { d, rnd, hanging, rock } = b
  const [floor] = place.floors
  blocks(b, 12, -137, 515, 137, ['#482744', '#53304b', '#804253', '#97505d'])
  alcove(b, place.doors[0].x, 0, night, true)
  for (const x of [190, 278, 366, 465]) alcove(b, x, 0, night, false)
  for (const x of [27, 134, 234, 322, 418, 512]) column(b, x, -135, 0)
  blocks(b, 10, -151, 520, 18)
  for (let i = 0; i < 22; i++) {
    const x = 15 + i * 23,
      h = Math.round(3 + rnd() * 17 + 19 * Math.max(0, S(i * 0.67)))
    blocks(b, x, -150 - h, 23, h)
    b.tuft(x + 9, -150 - h)
    if (i % 4 === 0) hanging(x, -146, 18 + rnd() * 30)
    if (i % 3 === 0) rock(x + 10, -1, 12, 6 + rnd() * 8)
  }
  d('#975262', 11, -136, 518, 3)
  d('#e48769', 11, -136, 518)
  for (const p of place.devices) if (p.dial !== undefined) dialSeat(b, p.x, combination[p.dial])
  for (let x of [134, 418]) lantern(b, x, -135, -90)
  deck(b, floor, true)
}

function chamber(b, floor) {
  const { d, disk, line } = b
  blocks(b, 56, 14, 454, 130)
  for (let x of [105, 181, 254, 327, 406, 468]) {
    disk(ink, x, 72, 31)
    d(ink, x - 31, 72, 63, 72)
    for (let i = -1; i <= 1; i++) d('#33243c', x + 14 * i, 62, 3, 82)
  }
  for (let x of [69, 144, 365, 495]) column(b, x, 17, 144)
  for (let x of [181, 327]) {
    d('#4a2e44', x - 7, 15, 15, 30)
    disk(ink, x, 47, 20)
    disk('#a85a58', x, 47, 17)
    disk('#f0a569', x, 47, 15)
    disk('#573448', x, 47, 12)
    disk(rose, x, 47, 6)
    for (let i = 0; i < 16; i++) d(ink, x + 14 * S(i * 0.393), 47 + 14 * C(i * 0.393), 2, 2)
  }
  line(rose, 181, 30, 327, 30, 2)
  d(peach, 181, 30, 147)
  for (let i = 0; i < 12; i++) d('#6d3a4e', 186 + i * 12, 30, 3, 2)
  disk('#663547', 254, 44, 13)
  disk('#eba464', 254, 44, 9)
  disk(ink, 254, 44, 5)
  for (let x of [144, 467]) lantern(b, x, 16, 73)
  deck(b, floor, true)
}

function vault(b, floor, night) {
  const { d, line, disk, rnd, hanging } = b
  blocks(b, 63, 157, 395, 142, ['#312340', '#42223c', '#70354c', '#904053'])
  for (let x of [81, 221, 380, 441]) column(b, x, 160, 288)
  for (let x of [190, 410]) {
    lantern(b, x, 158, 206)
    hanging(x + 12, 159, 27)
    hanging(x - 14, 159, 43)
  }
  // The stone ring sits in a stepped cradle cut into the vault floor.
  for (let j = 0; j < 4; j++) {
    d('#683246', 243 + j * 6, 282 - j * 6, 115 - 12 * j, 6)
    d('#e48057', 243 + j * 6, 282 - j * 6, 115 - 12 * j, 2)
  }
  for (let i = 0; i < 32; i++) {
    const a = (i * Math.PI) / 16
    line(
      i % 2 ? '#673145' : '#ac4846',
      300 + 45 * S(a),
      222 + 45 * C(a),
      300 + 59 * S(a),
      222 + 59 * C(a),
      3,
    )
  }
  for (const [r, c] of [
    [51, ink],
    [49, '#ffb661'],
    [47, '#863649'],
    [43, '#ff9750'],
    [41, '#352037'],
    [33, '#c94940'],
    [30, '#ff883d'],
    [27, night ? '#ec7b47' : '#ffb74c'],
    [22, night ? '#ffac53' : '#ffdc72'],
  ])
    disk(c, 300, 222, r)
  for (let i = 0; i < 48; i++) {
    const a = (i * Math.PI) / 24
    d(i % 3 ? rose : cream, 299 + 45 * S(a), 221 + 45 * C(a), 2, 2)
  }
  for (let i = 0; i < 56; i++) d('#ffc867', 263 + rnd() * 73, 259 + rnd() * 24, 1, 2)
  bloom(b, 300, 222, 92, '#ff6a36')
  deck(b, floor, true)
}

export function ruins(b, place, night) {
  const [, crypt, sun] = place.floors
  // The shrinking chambers leave a solid skirt of load-bearing masonry.
  blocks(b, 12, 10, 516, 283, ['#1c1b31', '#211d32', '#312335', '#3a283c'])
  for (let j = 0; j < 4; j++) b.d('#11172f40', 12, 264 + j * 10, 516, 33)
  vault(b, sun, night)
  chamber(b, crypt)
  hall(b, place, night)
}

const seal = stamp(51, 34, (b) => {
  const { d } = b
  d(ink, 0, 4, 51, 30)
  d('#744356', 2, 6, 47, 26)
  for (let x of [4, 37]) {
    d('#b76855', x, 7, 9, 25)
    d(peach, x, 7, 3, 23)
  }
  d(rose, 1, 3, 49, 5)
  d(peach, 1, 3, 49)
  glyph(b, 25, 19, 0)
})
const pulse = stamp(77, 77, (b) => bloom(b, 38, 38, 38, '#49ffe5'))

export function ruinsLife(b, g, t) {
  const { d, disk, line } = b
  const solved = g.discoveries.has('dials'),
    raised = g.discoveries.has('weight')
  for (const x of [134, 418]) flicker(b, x, -90, t)
  for (const { dial, x } of g.room.place.devices) {
    if (dial === undefined) continue
    const value = g.dials[dial],
      correct = value === combination[dial]
    const a = solved ? t * 0.72 : (value * Math.PI * 2) / 3
    for (let j = 0; j < 3; j++) {
      const angle = a + (j * Math.PI * 2) / 3
      d(j ? rose : correct ? jade : cream, x + 18 * S(angle) - 2, -45 - 18 * C(angle), 5, 5)
    }
    if (dial < 2) {
      for (const v of [-44,-39]) {
        d(ink,x+34,v,21,4)
        d(correct ? jade : rose,x+35,v+1,19,2)
      }
      for(let i=0;i<3;i++) d(peach,x+36+6*i+value*2,-44,2,9)
    }
    glyph(b, x, -43, value, correct ? jade : peach)
    if (correct) glyph(b, x, -111, value, cream)
    if (correct) {
      pulse(b, x - 38, -81)
      emit(b.ctx, x, -43, 46, cool)
      for (let j = -1; j <= 1; j++) d(jade, x + j * 8 - 2, -5, 5, 2)
    }
  }
  if (!solved) {
    seal(b, 435, -34)
    return
  }
  for (let x of [144, 467]) flicker(b, x, 73, t)
  const m = g.room.mechanism
  const balance = raised ? 1 : (m?.balance ?? 0)
  const swing = (1-balance)*S(t * 1.72)
  const end = 254 + swing * 24,
    v = 94 - 6 * swing * swing
  line(peach, 254, 44, end, v, 2)
  disk(ink, end, v, 12)
  disk(raised ? jade : peach, end, v, 10)
  disk('#76354a', end, v, 7)
  star(b, end, v, 3)
  for (const side of [-1, 1]) {
    const x = 254 + side * 73
    const y = 97 + side * (1-balance) * (25 + 5 * swing)
    if(!raised) {
      d(ink,x-21,139,43,6)
      d(g.world.ticks - m?.tug < 130 || balance === 1 ? cream : rose,x-19,140,39,3)
      for(const s of [-1,1]) d(peach,x+s*20,96,5,2)
    }
    d(rose, x - 1, 47, 3, y - 47)
    for (let j = 50; j < y - 10; j += 5) d(peach, x - 1, j, 2, 3)
    d(ink, x - 15, y - 12, 31, 25)
    d('#894757', x - 13, y - 10, 27, 21)
    d(balance === 1 ? jade : peach, x - 14, y - 11, 29, 3)
    glyph(b, x, y, side + 1)
  }
  lever(b, 254, 144, raised)
  if (!raised) {
    seal(b, 80, 110)
    return
  }
  for (let x of [190, 410]) flicker(b, x, 206, t)
  for (let i = 0; i < 7; i++) {
    const a = t * 0.34 + (i * 2 * Math.PI) / 7
    star(b, 300 + S(a) * 37, 222 + C(a) * 37, 2)
  }
  emit(b.ctx, 300, 222, 103)
  for (let j = 0; j < 5; j++) {
    const w = 29 - j * 3
    d('#a53a47', 300 - w + 3 * S(t + j), 226 + j * 5, 2 * w, 2)
  }
}
