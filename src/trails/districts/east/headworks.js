import { sluiceTop } from '../../court.js'
import { cream, ink, peach, plum, rose } from '../../../art/brush.js'
import { base, beam, brass, leaves, mint, post, sea, sill, timber } from './craft.js'

function basin(b, f, x, y, full) {
  const { d } = b
  if (f.layer === 'land') {
    base(b, f, x, y, 19)
    d(ink, x - 18, y - 14, 37, 13)
    d('#372e46', x - 16, y - 11, 33, 8)
    for (const a of [x - 19, x + 16]) {
      d(plum, a, y - 14, 4, 12)
      d(rose, a, y - 14, 4)
    }
  } else if (full) {
    d(sea, x - 15, y - 10, 31, 7)
    for (let i = 0; i < 4; i++) d(mint, x - 15 + i * 7 + ((f.t * 8 + i) % 4), y - 10, 3)
  }
}

export function spring(b, f, x, y, cleared) {
  const { d, line, disk, rock } = b
  const v = sill(f, x, 19)
  if (f.layer === 'land') {
    rock(x, v + 16, 27, 65)
    rock(x - 20, v + 18, 15, 51)
    rock(x + 22, v + 14, 13, 43)
    for (const i of [-2, -1, 0, 1, 2]) leaves(b, x + i * 6, v - 47 + Math.abs(i) * 4, 1)
    disk(ink, x, v - 29, 8, 6)
    disk('#234756', x, v - 29, 5, 3)
    d(mint, x - 4, v - 29, 6)
  } else if (!cleared) {
    for (const side of [-1, 1]) {
      line(ink, x - 12, v - 28 + 9 * side, x + 12, v - 28 - 9 * side, 4)
      line(rose, x - 12, v - 28 + 9 * side, x + 12, v - 28 - 9 * side)
    }
    leaves(b, x - 5, v - 20, 3)
    d(cream, x + 5, v - 27 + ((f.t * 7) % 19), 1, 3)
  } else {
    d(sea, x - 5, v - 29, 11, 22)
    for (let i = 0; i < 6; i++) d(mint, x - 5 + i * 2, v - 29 + ((f.t * 41 + i * 7) % 17), 1, 4)
    for (let i = 0; i < 5; i++) d(cream, x + i * 4 - 9, v - 13 + Math.sin(f.t * 4 + i) * 2, 2)
  }
  basin(b, f, x, v, cleared)
}

export function chain(b, f, x, y, taken) {
  const { d, disk } = b
  const v = sill(f, x, 19)
  const full = f.done('race-spring')
  basin(b, f, x, v, full)
  if (f.layer === 'land') {
    post(d, x + 14, v - 32, v)
    beam(d, x - 4, v - 33, 22)
    disk(ink, x, v - 30, 6)
    disk(brass, x, v - 30, 4)
    return
  }
  const top = v - 6 - (full ? Math.round(7 * Math.min(1, f.age('race-spring') * 2)) : 0)
  d(ink, x - 2, top, 4, 5)
  d(timber, x - 13, top, 24, 4)
  d(peach, x - 12, top, 22)
  d(ink, x + 5, v - 30, 1, top - v + 30)
  if (!taken) {
    for (let i = 0; i < 4; i++) {
      disk(ink, x - 9 + i * 4, top - 3, 4, 3)
      d(full ? peach : rose, x - 10 + i * 4, top - 5, 3, 2)
      d(brass, x - 8 + i * 4, top - 4, 1, 3)
    }
  }
}

export function winch(b, f, x, y, loaded) {
  const { d, line, disk } = b
  const v = sill(f, x, 20)
  if (f.layer === 'land') {
    base(b, f, x, v, 20)
    for (const i of [-17, 17]) {
      post(d, x + i, v - 52, v)
      line(timber, x + i, v - 34, x, v - 49, 3)
    }
    beam(d, x - 23, v - 53, 47)
    disk(ink, x, v - 43, 9)
    disk(rose, x, v - 43, 7)
    disk(timber, x, v - 43, 5)
    d(peach, x - 2, v - 45, 4, 4)
    return
  }
  const lift = loaded ? 20 * Math.min(1, f.age('race-weight') * 2) : 0
  const top = v - 19 - (f.done('race-gate') ? 0 : Math.round(lift))
  if (loaded) {
    for (let j = v - 50; j < top; j += 4) {
      d(ink, x - 9, j, 4, 5)
      d(peach, x - 8, j, 2, 3)
    }
    d(timber, x + 7, v - 45, 2, 42)
    d(brass, x + 8, v - 45, 1, 41)
  }
  d(ink, x - 14, top, 14, 16)
  d('#76647a', x - 13, top + 2, 11, 12)
  d(rose, x - 13, top + 1, 11, 2)
  d(brass, x - 9, top + 1, 3, 13)
}

export function gate(b, f, x, y, raised) {
  const { d, disk } = b
  const v = sill(f, x, 14)
  if (f.layer === 'land') {
    base(b, f, x, v, 19)
    for (const i of [-15, 15]) post(d, x + i, v - 45, v)
    beam(d, x - 21, sluiceTop(f.ground), 43)
    d(ink, x - 12, v - 26, 25, 23)
    disk(ink, x, v - 40, 5)
    disk(brass, x, v - 40, 3)
    return
  }
  if (f.done('race-spring')) {
    d(sea, x - 12, v - 23, 25, 20)
    for (let j = -10; j <= 10; j += 4) d(mint, x + j, v - 23 + ((f.t * 37 + j + 12) % 15), 2, 4)
  }
  const top = v - 26 - (raised ? Math.round(Math.min(17, f.age('race-gate') * 34)) : 0)
  d(ink, x - 1, v - 44, 3, top - v + 44)
  d(f.done('race-weight') ? peach : timber, x, v - 44, 1, top - v + 44)
  for (let i = 0; i < 5; i++) {
    d(ink, x - 12, top + i * 5, 25, 5)
    d(timber, x - 11, top + i * 5, 23, 4)
    d(rose, x - 11, top + i * 5, 18)
  }
  for (const dx of [-10, 7]) d(brass, x + dx, top, 3, 23)
}
