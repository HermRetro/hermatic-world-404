import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink, plum, violet, rose, peach, cream } from '../../../art/brush.js'
import { lift, plate, lamp, gate } from '../../regions/lantern-hollow.js'
import { gear, star } from '../../../interiors/details.js'
import { emit } from '../../../lighting/lights.js'
import { pipe, flywheel, paddles, rim } from './craft.js'

const S = Math.sin
const copper = '#c87250',
  mint = '#86ffdc'
const tanks = [-621, -420]
const beacon = (lamp.left + lamp.right) / 2

function boiler(b, x) {
  const { d, disk } = b
  disk(ink, x, 608, 32, 29)
  disk('#854555', x, 607, 30, 26)
  d(ink, x - 32, 608, 65, 89)
  d('#663748', x - 29, 607, 59, 89)
  d('#984a4a', x - 28, 594, 44, 98)
  d(copper, x - 25, 594, 12, 98)
  d('#eda464', x - 23, 596, 3, 95)
  for (const y of [603, 638, 680]) {
    d(ink, x - 34, y, 69, 10)
    d('#76607a', x - 33, y + 2, 67, 6)
    d('#b69194', x - 33, y + 2, 42, 2)
    for (let i = -3; i <= 3; i++) d(ink, x + i * 9, y + 4, 3, 3)
  }
  disk(ink, x, 620, 17)
  disk(peach, x, 620, 14)
  disk('#38283d', x, 620, 12)
  for (let j = 0; j < 9; j++)
    d(cream, x + 10 * Math.cos((Math.PI * j) / 8), 620 - 10 * S((Math.PI * j) / 8), 2, 2)
  d(ink, x - 16, 651, 33, 26)
  d('#572c40', x - 14, 653, 29, 21)
  for (const side of [-1, 1]) d(ink, x + side * 23 - 6, 686, 12, 11)
}

export function engineRoom(b, visible) {
  const { d, disk, line } = b
  if (visible(-680, 361, 340, 161)) {
    pipe(b, -672, 381, 310)
    for (const x of [-670, -383]) {
      d(ink, x, 468, 12, 52)
      d('#673849', x + 2, 483, 8, 35)
      d(rose, x + 3, 485, 2, 33)
    }
    for (const x of [-665, -466, -377]) pipe(b, x, 380, 88, true)
    for (const x of [-511, -422]) {
      disk(ink, x, 413, 23)
      disk('#23233e', x, 413, 18)
      rim(b, x, 413, 21, '#95515a', 2)
      for (let j = -2; j <= 2; j++) {
        const h = Math.sqrt(18 ** 2 - (j * 6) ** 2)
        d('#75546b', x + j * 6 - 1, 413 - h, 3, h * 2)
        d('#aa746c', x + j * 6 - 1, 413 - h, 1, h * 2)
      }
    }
    d(ink, beacon - 23, 437, 47, 31)
    d('#613047', beacon - 20, 442, 41, 24)
    for (let j = -2; j <= 2; j++) d(rose, beacon + 7 * j - 1, 443, 3, 18)
    d(peach, beacon - 21, 463, 43, 2)
    disk(ink, beacon, 420, 26)
    rim(b, beacon, 420, 24, copper, 4)
    rim(b, beacon, 420, 20, peach)
    for (let j = 0; j < 8; j++) {
      const a = (j * Math.PI) / 4
      d(ink, beacon + 22 * Math.cos(a) - 1, 419 + 22 * S(a), 3, 3)
    }
    d(ink, gate.left - 4, 375, 29, 9)
    d(copper, gate.left - 3, 376, 27, 5)
    for (let j = 0; j < 5; j++) d(peach, gate.left - 2 + j * 5, 376, 2, 4)
    const w = plate.right - plate.left
    d(ink, plate.left - 3, plate.top, w + 6, 8)
    for (const x of [plate.left - 3, plate.right - 2]) d(rose, x, plate.top + 1, 5, 5)
  }
  if (visible(-680, 510, 320, 188)) {
    for (let x = -670; x <= -381; x += 49) {
      disk('#151934', x, 613, 21, 40)
      d('#151934', x - 21, 613, 43, 83)
      for (let i = -1; i <= 1; i++) d('#403354', x + i * 11, 590, 3, 106)
    }
    for (const x of [-664, -380]) pipe(b, x, 519, 48, true)
    pipe(b, -664, 560, 294)
    pipe(b, -663, 666, 291)
    for (const x of tanks) {
      pipe(b, x, 559, 39, true)
      boiler(b, x)
    }
    for (const s of [-1, 1]) {
      line(ink, -526, 633, -526 + s * 53, 686, 11)
      line(rose, -523, 633, -523 + s * 53, 690, 4)
    }
    flywheel(b, -521, 624, 55)
  }
  if (visible(lift.right + 12, 368, 81, 121)) {
    const x = lift.right + 48
    pipe(b, x, 381, 87, true)
    disk(ink, x, 412, 28)
    disk('#693951', x, 412, 25)
    rim(b, x, 412, 23, copper, 3)
    disk('#2d2440', x, 412, 18)
    for (let j = -3; j <= 3; j++) {
      const a = j * 0.42
      d(peach, x + Math.sin(a) * 14, 412 - Math.cos(a) * 14, 2, 3)
    }
    line(rose, x, 412, x - 10, 403, 2)
    disk(peach, x, 412, 3)
  }
  if (visible(lift.left - 24, 352, 120, 357)) {
    for (let y = 393; y < 652; y += 64) {
      for (const side of [-1, 1]) {
        const x = (lift.left + lift.right) / 2
        line('#432b44', x - 32 * side, y, x + 32 * side, y + 60, 4)
        line('#754054', x - 32 * side, y, x + 32 * side, y + 60, 1)
      }
    }
    for (const x of [lift.left, lift.right]) {
      d(ink, x - 5, 352, 10, 353)
      d('#865060', x - 3, 352, 3, 353)
      d(rose, x - 3, 352, 1, 353)
      for (let j = 376; j < 695; j += 24) {
        d(plum, x - 5, j, 11, 5)
        d('#99839a', x - 5, j, 9)
        d(ink, x - 2, j + 1, 3, 3)
      }
    }
    for (const y of [lift.top, lift.bottom])
      for (const x of [lift.left - 15, lift.right + 15]) {
        b.post(x, y, 25)
        disk(ink, x, y - 29, 7)
        disk(rose, x, y - 29, 5)
      }
  }
}

// Only the two end stops of each mechanism are cached. In transit the
// sprockets follow the lift's actual height, including a fractional last step.
const sprockets = new Map()
function stoppedGear(b, x, y, r, angle) {
  let image = sprockets.get(angle)
  const offset = r + 5
  if (!image) {
    image = canvas(offset * 2 + 1, offset * 2 + 1)
    gear(brush(image.getContext('2d')), offset, offset, r, angle)
    sprockets.set(angle, image)
  }
  b.ctx.drawImage(image, x - offset, y - offset)
}

function car(b, state, visible) {
  const { d, disk, line } = b
  const { left, right, top, bottom } = lift
  const y = Math.round(state.y)
  for (const x of [left + 9, right - 9]) {
    d(ink, x, 362, 3, y - 389)
    for (let j = y - 28; j >= 362; j -= 6) d(rose, x, j, 2, 4)
    if (visible(x - 22, 342, 44, 45)) {
      const draw = state.y === top || state.y === bottom ? stoppedGear : gear
      draw(b, x, 365, 17, state.y * 0.055)
    }
  }
  if (visible(left, y - 41, right - left, 52)) {
    d(ink, left, y - 37, right - left, 5)
    d(rose, left + 1, y - 36, right - left - 2, 2)
    for (const x of [left + 8, right - 8]) {
      d(ink, x - 2, y - 40, 6, 41)
      d(copper, x - 1, y - 38, 3, 38)
      d(peach, x - 1, y - 37, 1, 36)
      line('#814054', x, y - 31, left + 35, y - 2, 3)
    }
    d(ink, left, y, right - left, 8)
    d(rose, left, y, right - left, 5)
    d(peach, left, y, right - left, 2)
    for (let j = 0; j < 5; j++) d(ink, left + j * 15 + 4, y + 3, 3, 3)
  }
  for (const z of [top, bottom])
    for (const x of [left - 15, right + 15]) {
      disk(state.y === z ? mint : state.target === z ? peach : violet, x, z - 29, 4)
      d(cream, x - 2, z - 31, 2, 2)
    }
}
export function machinery(b, g, t, visible) {
  const { d, disk, line, ctx } = b
  const on = g.discoveries.has(lamp.id)
  const open = g.discoveries.has(plate.id)
  if (visible(lift.left - 23, 340, 119, 365)) car(b, g.machines[lift.id], visible)
  if (visible(-660, 340, 190, 132)) {
    for (let i = 0; i < 3; i++) {
      const x = gate.left + 3 + i * 7
      d(ink, x - 1, gate.top, 6, open ? 14 : 108)
      d(rose, x, gate.top, 3, open ? 12 : 105)
      d(peach, x, gate.top, 1, open ? 11 : 105)
    }
    if (visible(-583, 342, 39, 39)) stoppedGear(b, -564, 361, 14, open ? 0.45 : 0)
    d(open ? mint : peach, plate.left + 1, plate.top + (open ? 3 : 1), plate.right - plate.left - 2, 3)
    for (let i = 0; i < 5; i++) d(open ? mint : '#ab675b', gate.right + 4 + i * 7, 471, 5, 2)
    disk(on ? '#fe9e40' : '#36778d', beacon, 420, 17)
    disk(on ? '#ffd36e' : '#215066', beacon, 420, 13)
    star(b, beacon, 420, 9)
    if (on) emit(ctx, beacon, 420, 98, 0xffb446, 1.4)
  }
  if (!visible(-670, 514, 296, 185)) return
  paddles(b, -521, 624, 55, on ? t * 1.4 : 0, on ? mint : copper)
  for (const x of tanks) {
    line(peach, x, 620, x + (on ? 6 + 2 * S(t * 4) : -8), on ? 613 : 616, 2)
    disk(rose, x, 620, 3)
    if (!on) continue
    for (let i = -2; i <= 2; i++) {
      const h = 11 + 5 * S(t * 5 + i + x)
      d('#ff893f', x + i * 5 - 2, 673 - h, 4, h)
      d(cream, x + i * 5 - 2, 670, 4, 4)
    }
    for (let i = 0; i < 4; i++) {
      const age = (i / 4 + t * 0.72) % 1
      disk('#86b9c7a1', x + 6 * S(age * 5 + i), 554 - age * 33, 2 + age * 4, 2)
    }
    emit(ctx, x, 665, 68, 0xff8743)
  }
}
