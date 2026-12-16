import { cream, ink, peach, rose } from '../../brush.js'
import {
  bark,
  cabin,
  cedar,
  copper,
  fir,
  flue,
  footing,
  gold,
  lantern,
  leaf,
  mint,
  post,
  rail,
  roof,
  spruce,
  steam,
  windowPane,
} from './timber.js'
import { bird, cook, miller, neighbor, nell, tabby } from './neighbors.js'

const sin = Math.sin
function pie({ d, disk, line }, x, y) {
  disk(ink, x, y - 4, 11, 5)
  disk(rose, x, y - 4, 10, 4)
  disk(gold, x, y - 6, 10, 3)
  disk('#a33754', x, y - 6, 8, 2)
  for (let i = -5; i <= 5; i += 5) {
    line(peach, x + i - 2, y - 8, x + i + 2, y - 4)
    line(cream, x + i - 2, y - 4, x + i + 2, y - 8)
  }
}

export function recipes(b, f, x, y, shared) {
  const { d, disk } = b
  const top = y - 74
  if (f.layer === 'land') {
    for (const a of [x - 21, x + 24]) post(b, a, top, f.ground(a) + 6)
    rail(b, x - 25, top, 54)
    d(bark, x - 19, top + 5, 42, 31)
    for (let j = 0; j < 2; j++) {
      const v = top + 16 + j * 16
      d(ink, x - 16, v - 10, 36, 12)
      for (let i = 0; i < 5; i++) {
        const a = x - 14 + i * 7
        d([mint, peach, rose][(i + j) % 3], a, v - 8 + (i % 2), 5, 9)
        d(cream, a, v - 6, 4, 3)
        d(cedar, a + 1, v - 9, 3, 2)
      }
      rail(b, x - 19, v + 1, 42)
    }
    // Striped canvas with a valance over Nell's spice drawers.
    for (let j = 0; j < 7; j++) {
      const a = x - 30 + j * 9
      const color = j % 2 ? '#f19a63' : '#c24b58'
      for (let i = 0; i < 13; i++) d(color, a + (12 - i) / 2, top - 9 + i, 10)
      disk(j % 2 ? peach : rose, a + 4, top + 4, 5, 4)
      d(peach, a + 1, top + 3, 7)
    }
    return
  }
  const dir = f.hour < 13 ? 1 : -1
  neighbor(b, f, nell, x - dir * 5, dir, !f.night, shared)
  if (shared) {
    d(cream, x - 4, top + 11, 14, 16)
    for (let j = 0; j < 3; j++) d(bark, x - 2, top + 14 + 3 * j, 9 - j)
    d(rose, x + 5, top + 23, 3, 3)
  }
}

export function mill(b, f, x, y, running) {
  const { d, line, disk } = b
  const hub = y - 49
  if (f.layer === 'land') {
    cabin(b, f, x, y - 8, 15, 81)
    roof(b, x, y - 89, 20, 26)
    windowPane(b, f, x, y - 79, 7)
    // The falls supply the headrace. Return the mill water to the rocky
    // outflow at the foot of the same cliff.
    for (const dx of [-48, -24]) {
      post(b, x + dx, hub - 22, f.ground(x + dx) + 3)
      line(bark, x + dx, hub - 4, x + dx - 14, hub - 21, 3)
    }
    rail(b, x - 77, hub - 22, 66)
    d('#5198a0', x - 77, hub - 24, 64, 3)
    d('#ace1c9', x - 77, hub - 24, 64)
    rail(b, x - 33, hub + 27, 24)
    line(ink, x - 33, hub + 27, x - 26, f.ground(x - 26), 4)
    line('#478192', x - 33, hub + 26, x - 26, f.ground(x - 26) - 1, 2)
    disk(ink, x, hub, 20)
    disk(cedar, x, hub, 18)
    disk(peach, x, hub, 17)
    disk(bark, x, hub, 16)
    disk(ink, x, hub, 14)
    return
  }
  d(bark, x - 18, hub - (running ? 34 : 29), 6, 9)
  d(gold, x - 18, hub - (running ? 34 : 29), 6, 2)
  if (running) {
    d('#478192', x - 33, hub + 25, 23, 3)
    d('#ace1c9', x - 15 - ((f.t * 21) % 17), hub + 25, 4)
    for (let j = 0; j < 7; j++) {
      const u = (f.t * 1.5 + j / 7) % 1
      d('#87d8d2', x - 14 - (j % 4), hub - 21 + 48 * u * u, 2, 5)
      d(cream, x - 14 - (j % 4), hub - 21 + 48 * u * u)
    }
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 - (running ? f.t : 0)
    const u = Math.cos(a),
      v = sin(a)
    line(cedar, x - 1, hub - 1, x + u * 15 - 1, hub + v * 15 - 1, 3)
    line(rose, x, hub, x + u * 15, hub + v * 15)
    d(rose, x + u * 18 - 2, hub + v * 18 - 2, 5, 5)
    d(peach, x + u * 18 - 2, hub + v * 18 - 2, 4)
  }
  disk(ink, x, hub, 6)
  disk(gold, x, hub, 4)
  disk(cream, x, hub, 2)
  if (running) {
    disk(cedar, x - 5, y - 12, 8, 10)
    disk(peach, x - 6, y - 13, 6, 8)
    disk(cream, x - 5, y - 22, 6, 3)
    d(bark, x - 12, y - 20, 14, 2)
  }
  if (!f.night) neighbor(b, f, miller, x + 14, -1, f.hour < 13, running)
}

function plumFruit({ d, disk }, x, y) {
  disk('#502543', x, y, 4)
  disk('#b94a66', x, y, 3)
  d('#fa8781', x - 2, y - 2, 3, 2)
  d(cream, x - 1, y - 2)
  d(mint, x + 1, y - 5, 3, 2)
}
export function orchard(b, f, x, y, picked) {
  const { d, line, disk } = b
  const basket = f.ground(x + 11) - 4
  if (f.layer === 'land') {
    for (let i = -7; i <= 7; i++) {
      const start = y - 81 + Math.abs(i)
      d(i < -5 || i > 4 ? ink : i < -3 ? cedar : bark, x + i, start, 1, f.ground(x + i) - start + 2)
    }
    for (const dir of [-1, 1]) {
      line(ink, x - 3, y - 31, x + dir * 17 - 3, f.ground(x + dir * 17), 8)
      line(cedar, x - 2, y - 30, x + dir * 17 - 2, f.ground(x + dir * 17), 4)
      line(bark, x, y - 30, x + dir * 17, f.ground(x + dir * 17), 3)
    }
    for (const [a, h] of [
      [-39, 72],
      [17, 87],
      [-14, 115],
    ]) {
      line(ink, x - 5, y - 37, x + a - 5, y - h, 10)
      line(cedar, x - 4, y - 38, x + a - 4, y - h, 6)
      line(bark, x - 2, y - 39, x + a - 2, y - h, 5)
    }
    // Carry the lit face of the trunk through the dark forks into the roots.
    d(bark, x - 4, y - 43, 9, 27)
    d(cedar, x - 4, y - 43, 2, 26)
    d(rose, x - 4, y - 39, 1, 7)
    for (const [dx, h, w] of [
      [-22, 108, 25],
      [5, 104, 16],
      [-37, 76, 23],
      [9, 79, 16],
      [-13, 89, 28],
    ]) {
      const a = x + dx,
        v = y - h
      disk(fir, a, v, w, 21)
      for (let j = 0; j < 11; j++) {
        const u = a + sin(5 * j) * (w - 7)
        const z = v - j * 2 + sin(9 * j) * 6
        disk(j < 6 ? '#23575a' : leaf, u, z, 10, 8)
        d(j < 6 ? leaf : mint, u - 5, z - 7, 7, 2)
        d(mint, u + 3, z - 5, 3, 2)
      }
      plumFruit(b, a + 6, v + 6)
      plumFruit(b, a - 5, v - 8)
    }
    footing(b, f, x + 11, basket, 10)
    disk(ink, x + 11, basket - 6, 10, 7)
    for (let j = 0; j < 4; j++) {
      d(cedar, x + 3 - j, basket - 3 - j * 3, 17 + j * 2, 2)
      d(gold, x + 4 - j, basket - 3 - j * 3, 11 + j * 2)
    }
    return
  }
  for (let i = 0; i < 3; i++)
    plumFruit(
      b,
      x + (picked ? 5 + i * 6 : -35 + i * 19),
      picked ? basket - 14 - (i % 2) * 3 : y - 62 - i * 5,
    )
  if (picked) bird(b, x - 22, y - 75, 1, sin(f.t * 4) > 0.6 ? -2 : 0)
}

export function oven(b, f, x, y, baked) {
  const { d, disk } = b
  const sill = Math.min(y - 17, f.ground(x + 33) - 5, f.ground(x - 33) - 5)
  if (f.layer === 'land') {
    flue(b, x - 15, sill - 104, 61)
    disk(ink, x, sill - 20, 33, 48)
    for (let j = 0; j < 10; j++) {
      const w = Math.round(Math.sqrt(1 - (j / 10) ** 2) * 31)
      const v = sill - 7 - 6 * j
      d(bark, x - w, v, w * 2 + 1, 6)
      d(cedar, x - w + 1, v, w * 2 - 2, 5)
      d(rose, x - w + 2, v, w, 2)
      for (let i = 3 + (j % 2) * 6; i < w * 2; i += 13) d(bark, x - w + i, v, 1, 5)
    }
    for (const r of [22, 19, 16]) {
      const color = r === 19 ? rose : ink
      disk(color, x, sill - 16, r)
      d(color, x - r, sill - 16, 2 * r + 1, 16)
    }
    footing(b, f, x, sill, 33)
    for (let j = 0; j < 3; j++) {
      disk(ink, x - 7 + j * 7, sill - 49, 3)
      disk(gold, x - 7 + j * 7, sill - 49, 2)
    }
    return
  }
  const hot = baked || (f.hour >= 5 && f.hour < 10)
  if (hot) {
    steam(b, x - 15, sill - 107, f.t)
    disk('#a93944', x, sill - 15, 14, 12)
    for (let j = -3; j <= 3; j++) {
      const h = 12 + sin(f.t * 5 + j * 4) * 4
      d('#ff8546', x + j * 4 - 1, sill - 5 - h, 4, h)
      d(peach, x + j * 4 - 1, sill - 8 - h / 2, 3, h / 2)
    }
  }
  if (baked) pie(b, x, sill - 5)
  if (f.hour >= 5 && f.hour < 19) neighbor(b, f, cook, x - 24, 1, hot, baked)
}

export function feast(b, f, x, y, ready) {
  const { d, line, disk } = b
  const hall = x - 57,
    sill = f.ground(hall) - 6
  if (f.layer === 'land') {
    flue(b, hall - 35, sill - 124, 68)
    cabin(b, f, hall, sill, 47, 78)
    roof(b, hall, sill - 78, 55, 45, copper, 26)
    for (const dx of [-27, 27]) windowPane(b, f, hall + dx, sill - 46, 10)
    cabin(b, f, hall, sill, 19, 95)
    roof(b, hall, sill - 95, 26, 51, spruce)
    windowPane(b, f, hall, sill - 79, 12)
    for (let j = 0; j < 7; j++) {
      d(ink, hall - 11 + j * 3, sill - 53, 4, 47)
      d(cedar, hall - 10 + j * 3, sill - 52, 2, 45)
    }
    for (const a of [hall - 41, hall + 41]) {
      line(ink, a, sill - 77, a, sill - 55)
      lantern(b, a, sill - 57, f.night)
    }
    for (const dx of [-32, 32]) post(b, hall + dx, sill - 20, f.ground(hall + dx) + 5)
    rail(b, hall - 37, sill - 22, 75)
    for (let i = -2; i <= 2; i++) {
      d(i % 2 ? rose : peach, hall - 5 + i * 11, sill - 22, 11, 11)
      d(cream, hall - 5 + i * 11, sill - 15, 11)
    }
    post(b, x + 9, y - 78, y + 7)
    rail(b, x - 8, y - 78, 24)
    line(rose, x, y - 76, x, y - 28)
    d(ink, x - 7, y - 66, 15, 17)
    disk(gold, x, y - 59, 6, 8)
    d(gold, x - 9, y - 52, 19, 4)
    d(cream, x - 4, y - 61, 2, 8)
    d(peach, x - 9, y - 52, 18)
    disk(gold, x, y - 29, 2)
    return
  }
  if (f.night || ready) steam(b, hall - 35, sill - 127, f.t)
  if (ready) {
    disk('#ffbb4426', x, y - 56, 15)
    for (const dir of [-1, 1]) {
      const ring = Math.round(12 + ((f.t * 7) % 8))
      d(peach, x + dir * ring, y - 61, 1, 8)
      d(gold, x + dir * (ring - 1), y - 63, 1, 2)
      d(gold, x + dir * (ring - 1), y - 53, 1, 2)
    }
    for (const dx of [-23, 0, 23]) pie(b, hall + dx, sill - 23)
    for (let j = 0; j < 5; j++) {
      const a = hall - 28 + j * 14,
        v = sill - 43 + sin(f.t + j) * 4
      d(cream, a - 2, v, 5)
      d(peach, a, v - 2, 1, 5)
    }
  }
  const catX = ready ? hall - 41 : hall + 31
  tabby(b, catX, f.ground(catX), f.t, f.night && !ready)
  if (ready) pie(b, catX + 16, f.ground(catX + 16) - 2)
}
