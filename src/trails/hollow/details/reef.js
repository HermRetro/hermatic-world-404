import { ink, plum, violet, cream } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { star } from '../../../interiors/details.js'
import { basin, pool, rock, relic, east } from '../../regions/lantern-hollow.js'
import { fish, rim } from './craft.js'

const S = Math.sin,
  R = Math.round
const moss = '#52b19b',
  mint = '#a8f4cb'
const face = (rock.left + rock.right) / 2
const pearl = (relic.left + relic.right) / 2

export function mushroom({ d, disk }, x, y, w) {
  const h = R(w * 1.7),
    v = y - h
  for (let j = 0; j < h; j++) {
    const u = x + R(S((j / h) * Math.PI) * w * 0.16)
    d('#17263d', u - w * 0.24, v + j, 1 + w * 0.5)
    d('#4f8295', u - w * 0.15, v + j, 1 + w * 0.31)
    d('#8cbab6', u - w * 0.14, v + j)
  }
  disk(ink, x, v, w + 2, w * 0.49)
  disk('#295773', x, v, w, w * 0.38)
  for (let i = -3; i <= 3; i++) d('#71c4b0', x + i * w * 0.24, v - 2, 1, 3 + w * 0.23)
  disk('#26767f', x, v - 3, w, w * 0.46)
  disk('#4ab29e', x - w * 0.08, v - 5, w * 0.82, Math.max(1, w * 0.32))
  d(mint, x - w * 0.48, v - 5 - w * 0.29, w * 0.72, 2)
  for (let i = -2; i <= 1; i++) d(cream, x + i * w * 0.36, v - 4 - (i % 2) * 2, 1 + w * 0.12, 2)
}

const filters = [736, 864, 938]
export function mistway(b, visible) {
  const { d, disk, line } = b
  for (const x of [184, 339, 432, 492, 659, 772, 891, 1004, 1094, 1193]) {
    if (!visible(x - 53, 368, 106, 145)) continue
    const w = 14 + R(7 * S(x))
    for (let j = -2; j <= 2; j++) {
      const u = x + j * 12
      const y = R(east.surface(u))
      for (let i = -2; i <= 2; i++) {
        const h = 16 + 11 * S(i + u)
        line('#163342', u, y - 3, u + i * 5, y - h, 3)
        line('#36716b', u, y - 2, u + i * 5, y - h)
      }
      mushroom(b, u, y, j === 0 ? w : 4 + R(2 * Math.abs(S(u))))
    }
  }
  for (const x of filters) {
    if (!visible(x - 27, 380, 54, 119)) continue
    const y = R(east.surface(x))
    for (let u = x - 23; u <= x + 23; u++) {
      const floor = R(east.surface(u))
      d(ink, u, y - 9, 1, Math.max(0, floor - y + 9))
      if (Math.abs(u - x) % 7 < 4) d('#68405a', u, y - 4, 1, Math.max(0, floor - y + 4))
    }
    d(ink, x - 19, y - 72, 39, 71)
    disk(ink, x, y - 71, 19, 15)
    d('#3c4561', x - 16, y - 69, 33, 68)
    disk('#447588', x, y - 69, 15, 12)
    for (let j = -1; j <= 1; j++) {
      d('#17324a', x + j * 10 - 4, y - 70, 9, 61)
      d('#2f8189', x + j * 10 - 3, y - 62 + j * 4, 6, 51 - j * 4)
      d('#65c2bd', x + j * 10 - 3, y - 62 + j * 4, 2, 47 - j * 4)
    }
    for (const z of [y - 73, y - 14, y - 6]) {
      d(ink, x - 23, z, 47, 6)
      d('#855568', x - 21, z + 1, 43, 4)
      d('#ecad7a', x - 20, z + 1, 35)
    }
  }
}

export function mistwayLife({ d, ctx }, t, open, visible) {
  for (const x of filters) {
    const y = R(east.surface(x))
    if (!visible(x - 28, y - 97, 56, 98)) continue
    for (let i = -1; i <= 1; i++) {
      const v = y - 19 - ((t * (open ? 25 : 8) + 16 * (i + 1)) % 37)
      d(open ? mint : '#75bdba', x + i * 10 - 1, v, 2, 3)
    }
    if (open) {
      for (let j = 0; j < 5; j++) {
        const a = t * 0.68 + j * 4 + x
        const u = x + 24 * S(a),
          v = y - 72 - 14 * S(a * 1.4)
        const h = 2 + 2 * Math.abs(S(a * 12))
        d('#78dcc8', u - 4, v - h, 4, h)
        d('#78dcc8', u + 2, v - h, 4, h)
        d(cream, u, v - 1, 2, 4)
      }
      emit(ctx, x, y - 38, 57, 0x79e6cc)
    }
  }
}

// Stone piers carry the lintel from the pool floor, behind the way through.
function piers({ d }) {
  for (const x of [rock.left + 14, rock.right - 14]) {
    for (let j = -14; j <= 14; j++) {
      const foot = R(basin.surface(x + j))
      const top = Math.abs(j) > 10 ? foot - 13 : rock.bottom
      d(ink, x + j, top, 1, foot - top)
      if (Math.abs(j) < 9) d(j < -3 ? '#8993aa' : '#45496b', x + j, top, 1, foot - top)
    }
    for (let y = rock.bottom + 17; y < basin.surface(x) - 13; y += 19) {
      d(ink, x - 9, y, 19, 2)
      d('#8993aa', x - 8, y + 2, 14)
    }
    d('#8993aa', x - 13, R(basin.surface(x)) - 12, 27, 2)
  }
}

// A flooded lintel. Its vertical faces and underside use the collision box.
function idol(b) {
  piers(b)
  const { d, disk, hanging, line } = b
  const { left, right, top, bottom } = rock
  const w = right - left
  d(ink, left, top, w, bottom - top)
  for (let i = 0; i < 6; i++) {
    const x = left + 2 + i * 18
    d('#282f50', x, top + 4, 17, bottom - top - 8)
    d('#45496b', x, top + 4, 6, bottom - top - 11)
    for (let j = 0; j < 6; j++) {
      d(ink, x, top + 18 + j * 24, 17, 2)
      d('#5b6684', x, top + 20 + j * 24, 14)
    }
    hanging(x + 7, bottom - 2, 8 + (i % 3) * 6)
  }
  for (const y of [top + 4, top + 18, bottom - 22, bottom - 12]) {
    d(ink, left, y, w, 9)
    d(violet, left + 2, y + 1, w - 4, 6)
    d('#8993aa', left + 2, y + 1, w - 9, 2)
    for (let i = 0; i < 8; i++) d(plum, left + 6 + i * 13, y + 4, 5, 3)
  }
  disk(ink, face, 634, 48)
  disk('#39526a', face, 634, 45)
  rim(b, face, 634, 44, '#789797', 3)
  for (const s of [-1, 1]) {
    const u = face + s * 19
    disk(ink, u, 631, 18)
    disk('#21374e', u, 631, 14)
    disk('#59b1ae', u, 634, 8)
    disk(ink, u, 634, 5)
    d(mint, u - 3, 631, 3, 3)
    line(ink, face - 3, 623, face + s * 35 - 3, 602, 7)
    line('#8f99a0', face - 1, 623, face + s * 35 - 1, 602, 3)
    line(ink, face, 663, u, 655, 3)
    mushroom(b, face + s * 35, top, s === 1 ? 8 : 12)
  }
  for (let j = 0; j < 15; j++) d(j < 5 ? '#eaab75' : '#af655b', face - 7 + j * 0.5, 637 + j, 15 - j)
  d(moss, left, top, w, 4)
  d(mint, left, top, w)
}

export function reef(b, visible) {
  const { d, disk, line } = b
  if (visible(-167, 372, 300, 434)) {
    for (let x = -161; x < 130; x += 25) {
      const y = 508 + 67 * S(x * 0.023) + 53 * Math.abs(S(x))
      d('#223150', x, y, 23, 710 - y)
      d('#344969', x, y, 6, 700 - y)
      d('#455876', x, y, 23, 3)
      for (let i = 0; i < 3; i++) d('#1c2d4b', x, y + 11 + i * 22, 23, 2)
    }
    idol(b)
  }
  if (!visible(-224, 585, 537, 243)) return
  for (let x = pool.left; x <= pool.right; x++) {
    const h = R(basin.surface(x)) - pool.top
    if (h <= 0 || (x >= rock.left && x < rock.right)) continue
    d('#1578ae6e', x, pool.top, 1, h)
    const ray = S(x * 0.15) + S(x * 0.064)
    if (ray > 0.25) d('#64d8eb23', x, pool.top, 1, Math.min(h, 15 + 32 * ray))
    d('#72dcd1', x, pool.top, 1, 2)
  }
  for (let x = rock.left; x < rock.right; x++)
    d('#16699777', x, rock.bottom, 1, R(basin.surface(x)) - rock.bottom)
  for (const x of [-191, -150, -137, -95, -76, 76, 96, 133, 148, 174, 207, 288]) {
    const y = R(basin.surface(x))
    for (let j = -2; j <= 2; j++) {
      const h = 23 + 14 * S(x + j * 7)
      line('#162847', x - 2, y - 4, x + j * 6 - 2, y - h, 4)
      line('#267073', x, y - 3, x + j * 6, y - h, 2)
      for (let k = 1; k < 4; k++)
        disk(k === 3 ? '#62b6a2' : '#438780', x + j * k * 1.5, y - (h * k) / 4, 4, 2)
    }
  }
  for (let i = -4; i <= 4; i++) {
    const x = pearl + i * 4,
      y = 789 + R(i * i * 0.54)
    line(ink, pearl - 3, 798, x - 3, y - 3, 7)
    line('#995386', pearl - 2, 799, x - 2, y - 2, 5)
    line('#f6a1a4', pearl, 801, x, y, 2)
  }
  disk('#513853', pearl, 800, 18, 4)
  disk('#c5769b', pearl, 798, 16, 3)
}

export function cistern(b, g, t) {
  const { d, disk, ctx } = b
  const taken = g.discoveries.has(relic.id)
  for (let i = 0; i < 29; i++) {
    const u = pool.left + 11 + ((i * 79) % 344) + S(t + i) * 6
    if ((u > rock.left - 14 && u < rock.right) || basin.surface(u) < pool.top + 5) continue
    d(i % 2 ? '#4296ac' : '#b1f8df', u, pool.top + S(t * 2 + i) * 2, 5 + 4 * S(i + t))
  }
  for (let i = 0; i < 6; i++) {
    const a = t * 0.52 + i
    fish(
      b,
      84 * S(a),
      746 + 10 * S(t + i),
      Math.cos(a) > 0 ? 1 : -1,
      t + i,
      i % 3 ? '#44abad' : '#e49775',
      '#9eeacf',
    )
  }
  if (taken) {
    for (const x of [face - 19, face + 19]) {
      disk(mint, x, 634, 7)
      star(b, x, 633, 4)
      emit(ctx, x, 634, 51, 0x79ffcd)
    }
  } else {
    emit(ctx, pearl, 782, 73, 0x77f5ff)
    disk('#4ccfe5', pearl, 782, 10)
    disk('#b2fbea', pearl, 781, 8)
    star(b, pearl - 2, 779, 3)
  }
  if (g.hero.swimming)
    for (let i = 0; i < 8; i++) {
      const u = (t * 0.93 + i / 8) % 1,
        y = g.hero.y - 15 - 52 * u
      if (y > pool.top) disk('#a3ffef', g.hero.x + S(t * 2 + i) * 8, y, 1 + (i % 2))
    }
}
