import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink, peach, rose, cream } from '../../art/brush.js'
import { gear, lever, shelf, star } from '../details.js'
import { glyph } from '../ruins.js'
import { combination } from '../places.js'
import { distantView } from './distance.js'
import { distant, landmarks, sights, spacing } from '../visit.js'
import { landmarkView } from './landmarks.js'
import { shard } from './trail-art.js'
import { beam, bloom, post } from './craft.js'

function landmark(b, index, x, y) {
  const { d, line, pine, disk } = b
  if (index === 0) {
    for (const a of [-45, 35, 53]) pine(x + a, y, 91, ink, '#56947e')
    post(b, x - 17, y - 61, y)
    post(b, x + 17, y - 61, y)
    d('#603748', x - 26, y - 62, 53, 36)
    for (let j = 0; j < 5; j++) d('#8e464b', x - 26, y - 58 + j * 7, 53, 2)
    beam(b, x - 31, y - 27, 63)
    for (let j = 0; j < 24; j++) d(j % 6 ? '#578557' : '#2c574a', x - j * 1.5, y - 85 + j, 3 * j + 1)
    for (let j = 0; j < 5; j++) d(peach, x - 8, y - 22 + j * 5, 17, 2)
    for (let dir of [-1, 1]) line(rose, x + dir * 8, y - 26, x + dir * 8, y, 2)
    d(ink, x - 14, y - 55, 29, 21)
    d('#ffc571', x - 11, y - 52, 23, 15)
    d(ink, x - 1, y - 52, 3, 15)
    d(ink, x - 12, y - 46, 25, 2)
  } else if (index === 1) {
    shelf(b, x, y, 4)
    d(cream, x - 4, y - 57, 4, 17)
    bloom(b, x - 2, y - 57, 24)
  } else if (index === 2) {
    post(b, x - 23, y - 62, y)
    post(b, x + 17, y - 47, y)
    beam(b, x - 32, y - 55, 60)
    gear(b, x + 17, y - 47, 23, 0)
    gear(b, x - 23, y - 62, 16, 0, false)
  } else if (index === 3) {
    for (let j = 0; j < 3; j++) {
      const u = x - 33 + j * 33
      d(ink, u - 13, y - 43, 27, 43)
      d('#714054', u - 10, y - 43, 21, 43)
      d('#bc685a', u - 8, y - 39, 4, 39)
      disk(ink, u, y - 42, 17)
      disk('#ed905e', u, y - 42, 15)
      disk('#27223d', u, y - 42, 13)
      glyph(b, u, y - 42, combination[j])
    }
  } else {
    for (let j = -1; j <= 1; j++) shard(b, x + j * 19, y, 80 - Math.abs(j) * 31, true, 13 * j)
  }
  for (let j = 0; j < 48; j++) {
    d(ink, x - 50 - j * 0.55, y + j, 101 + j * 1.1)
    d('#26243f', x - 47 - j * 0.55, y + j, 95 + j * 1.1)
  }
  beam(b, x - 51, y, 103)
  for (let j = 0; j < 9; j++) b.rock(x - 45 + j * 11, y + 23, 10, 15 + (j % 3) * 3)
}

// The five miniature clues share a single panorama. Pan a window across it,
// leaving the reticle and the few pieces tied to discoveries on the live layer.
let plate, dark
function panorama(night) {
  const width = (sights.length - 1) * spacing + 177
  plate = canvas(width, 177)
  dark = night
  const b = brush(plate.getContext('2d'))
  const { d, rnd, pine } = b
  const sky = night
    ? ['#101836', '#172445', '#283264', '#454477', '#70679b', '#875d83']
    : ['#151f43', '#27345a', '#49456e', '#875673', '#c67771', '#ffa66d']
  for (let j = 0; j < 6; j++) d(sky[j], 0, j * 25, width, 25)
  for (let i = 0; i < 630; i++) d(i % 7 ? '#898cb3' : cream, rnd() * width, rnd() * 110)
  for (let x = 0; x < width; x++) {
    const v = 91 + Math.sin(x * 0.04) * 14 + Math.sin(x * 0.12) * 4 + rnd() * 4
    d('#3e345d', x, v, 1, 152 - v)
  }
  d('#1a1e38', 0, 125, width, 52)
  for (let i = 0; i < width; i += 11) pine(i, 132, 23 + rnd() * 42, '#242441')
  for (let i = 0; i < sights.length; i++) landmark(b, i, 88 + i * spacing, 129)
  for (let i = 0; i < 190; i++) d('#4a4263', rnd() * width, 154 + rnd() * 23, 2 + rnd() * 6)
}

// The back of somebody's head, with headphones on. It nods when she does.
function behind(b, nods) {
  const { d, disk } = b
  const y = nods ? 5 : 0
  d('#283264', -88, -88, 177, 177)
  for (let j = 0; j < 40; j++) d(j % 5 ? '#70679b' : cream, ((j * 61) % 171) - 85, ((j * 37) % 97) - 85)
  for (let v = 0; v < 60; v++) {
    d(cream, -36 - v * 0.5, 50 + v, 73 + v)
    d(v % 9 ? '#1a1e38' : '#2b3050', -34 - v * 0.5, 50 + v, 69 + v)
  }
  d(ink, -18, 34 + y, 37, 20)
  d(cream, -15, 34, 31, 18)
  disk(cream, 0, y, 48, 46)
  disk(ink, 0, y, 46, 44)
  disk('#14172c', 0, y, 44, 42)
  for (let u = -36; u <= 36; u += 9) {
    const v = Math.round(35 * Math.sqrt(1 - (u / 45) ** 2))
    d('#2b3050', u, y - v + 9, 2, v * 2 - 8)
  }
  for (let j = 0; j <= 60; j++) {
    const a = Math.PI * (1 + j / 60)
    d(ink, 49 * Math.cos(a) - 4, 47 * Math.sin(a) + y - 4, 9, 9)
  }
  for (let j = 0; j <= 60; j++) {
    const a = Math.PI * (1 + j / 60)
    d(cream, 49 * Math.cos(a) - 2, 47 * Math.sin(a) + y - 2, 5, 5)
  }
  for (const side of [-1, 1]) {
    disk(ink, side * 48, y + 6, 12, 19)
    disk(cream, side * 48, y + 6, 10, 17)
    disk('#c5b6b1', side * 48 - 2, y + 2, 5, 9)
  }
}

export function field(b, g, t, night) {
  const { d } = b
  const { x: at, slip = 0, past = 0 } = g.room.scope
  if (past >= 3) return behind(b, slip > 0)
  const pan = Math.round(at - (slip > 0.2 ? 9 : slip > 0 ? 4 : 0))
  if (!plate || night !== dark) panorama(night)
  d('#172445', -88, -88, 177, 177)
  b.ctx.drawImage(plate, pan, 0, 177, 177, -88, -88, 177, 177)
  for (let i = 0; i < sights.length; i++) {
    const x = i * spacing - pan
    if (Math.abs(x) > 122) continue
    if (i === 0 && g.discoveries.has('beacon')) star(b, x, 4, 5)
    if (i === 1) star(b, x - 2, -22, 3)
    if (i === 2) lever(b, x - 16, 41, g.discoveries.has('millrace'))
    if (i === 4) star(b, x, -39, 3 + Math.round(Math.sin(t * 3)))
  }
  let index = sights.length
  if (g.wild?.on(null, 'road/home-unfinished')) {
    for (const land of Object.keys(landmarks)) {
      const x = index++ * spacing - pan
      if (Math.abs(x) < 170) landmarkView(b, g, land, x, t)
    }
  }
  if (g.restored) {
    for (const land of distant) {
      const x = index++ * spacing - pan
      if (Math.abs(x) < 172) distantView(b, g, land, x, t)
    }
  }
  for (let j = -4; j <= 4; j++) d(peach, j * 12, 65, 1, j % 2 ? 3 : 6)
  for (let side of [-1, 1]) d(cream, side * 65 - 8, 0, 17)
  if(at < 1) {
    // The stop has three teeth. One stays down after each slip.
    for(let i=0;i<3;i++) d(i < past ? cream : peach,-72+i*6,i<past?-3:-8,3,i<past?4:8)
  }
}
