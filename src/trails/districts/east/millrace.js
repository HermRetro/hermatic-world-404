import { ink, plum, rose, peach, cream } from '../../../art/brush.js'
import { sites } from '../east-sites.js'
import { beam, brass, leaves, mint, post, R, S, sea, sill, timber } from './craft.js'

const inlet = sites.find((s) => s.id === 'race-open').x - 13
const bay = 15
const count = 10

// A run of level troughs steps downhill to the lotus terraces. Use the same
// waterline for the stonework, spillways and plants, including across slabs.
function level(f, i) {
  const u = inlet + i * bay
  return sill(f, u + 7, 7) - 5
}

function channel({ d }, f, filled) {
  let previous = level(f, 0)
  for (let i = 0; i < count; i++) {
    const u = inlet + i * bay,
      y = level(f, i)
    if (f.layer === 'land') {
      const bottom = Math.max(f.ground(u), f.ground(u + bay), f.ground(u + 7))
      d(ink, u, y - 2, bay, bottom - y + 6)
      d(plum, u + 1, y + 4, bay - 1, 5)
      d(rose, u, y + 3, bay, 1)
      d('#685067', u + 2, y + 5, 3, 2)
      if (i === 0 || i === count - 1) d(timber, u + (i === 0 ? 0 : 12), y - 6, 3, 10)
    } else if (i < filled) {
      d(sea, u, y - 1, bay, 4)
      if (i && previous < y) {
        d(sea, u, previous - 1, 3, y - previous + 2)
        d(mint, u, previous, 1, 2)
        d(mint, u + 1, y, 3)
      }
      d(mint, u + 3 + ((f.t * 19 + i * 5) % 9), y - 1, 3)
    }
    previous = y
  }
}

function intake({ d, disk, line }, f, x, y, open) {
  // The inlet rises out of a buried culvert. The brake lifts clear of
  // the lip, sending water down the left-hand paddles into the first bay.
  if (f.layer === 'land') {
    const foot = f.ground(x - 30)
    d(ink, x - 34, y - 3, 9, foot - y + 11)
    d(timber, x - 32, y - 3, 5, foot - y + 11)
    d(brass, x - 32, y - 3, 1, foot - y + 11)
    for (let j = y + 7; j < foot; j += 14) d(rose, x - 34, j, 9, 2)
    post(d, x - 17, y + 1, f.ground(x - 17) + 3)
    line(timber, x - 17, y + 13, x - 29, y + 1, 3)
    beam(d, x - 32, y - 1, 26)
    disk(ink, x - 30, y - 3, 8)
    disk(brass, x - 30, y - 3, 6)
    disk(ink, x - 30, y - 3, 4)
    d(ink, x - 18, y - 14, 4, 20)
    d(brass, x - 18, y - 14, 1, 18)
    return
  }
  if (f.done('race-gate')) {
    d(sea, x - 31, y - 4, 17, 4)
    d(mint, x - 30, y - 4, 15)
  }
  const gate = y - 5 - (open ? Math.min(8, R(f.age('race-open') * 40)) : 0)
  d(timber, x - 16, gate, 6, 8)
  d(peach, x - 15, gate, 4, 2)
  if (!open) return
  const bottom = level(f, 0)
  const drop = R((bottom - y) * Math.min(1, f.age('race-open') * 5))
  if (!drop) return
  d(sea, x - 15, y - 4, 7, 4)
  d(sea, inlet, y - 3, 5, drop + 4)
  for (let i = 0; i < 7; i++) d(mint, inlet + (i % 4), y - 4 + ((i * 31 + f.t * 59) % drop), 2, 4)
  if (drop < bottom - y) return
  for (let i = 0; i < 5; i++) d(mint, inlet + i * 2, bottom - 3 + S(i + f.t * 6) * 3, 2, 2)
}

export function sluice(b, f, x) {
  const { d, disk, line } = b
  const open = f.done('race-open')
  const u = x + 14,
    v = level(f, 0) - 23
  // First lift the brake, then let the surge reach each bay in turn.
  const filled = open ? Math.min(count, Math.max(0, Math.ceil((f.age('race-open') - 0.2) * 7))) : 0
  channel(b, f, filled)
  lotusBeds(b, f, filled)
  intake(b, f, x, v - 29, open)
  if (f.layer === 'land') {
    for (const side of [-1, 1]) {
      const foot = u + side * 13
      line(timber, u, v, foot, f.ground(foot), 4)
    }
    disk(ink, u, v, 25)
    disk(timber, u, v, 24)
    disk(brass, u, v, 22)
    disk(ink, u, v, 20)
    disk(plum, u, v, 18)
    return
  }
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - (open ? f.t : 0)
    const dx = Math.cos(a),
      dy = S(a)
    const end = u + R(dx * 21),
      h = v + R(dy * 21)
    line(rose, u, v, end, h, 2)
    line(timber, end - R(dy * 4), h + R(dx * 4), end + R(dy * 4), h - R(dx * 4), 3)
    d(peach, end - 1, h - 1, 3, 2)
  }
  disk(ink, u, v, 6)
  disk(brass, u, v, 4)
  disk(cream, u - 1, v - 1, 2)
}

function lotusBeds(b, f, filled) {
  if (f.layer === 'land') return
  for (let i = count - 4; i < count; i++) {
    const u = inlet + i * bay + 7,
      h = level(f, i)
    const wet = i < filled
    leaves(b, u, h, wet ? 2 : 1)
    if (wet) {
      b.d('#ff99a2', u - 5, h - 9, 11, 4)
      b.d(cream, u - 2, h - 12, 5, 6)
      b.d(peach, u - 1, h - 8, 3, 3)
    }
  }
}
