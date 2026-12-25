import { ink, peach, cream, plum } from '../../art/brush.js'
import { beam, upright } from './builders.js'

const S = Math.sin,
  C = Math.cos,
  R = Math.round
const brass = '#dc8553',
  stone = '#62364d',
  copper = '#9c4851',
  mint = '#7ce5ca'

function belfry(b, x, h, r) {
  const { d, line, disk, floor } = b
  const y = floor(x) - h
  for (let i = -r - 12; i <= r + 12; i++) {
    const q = Math.abs(i) / (r + 12)
    const roof = y - R((1 - q) ** 1.5 * 56)
    d(ink, x + i, roof, 1, y - roof + 6)
    d(i % 7 ? copper : stone, x + i, roof + 1, 1, y - roof)
    d(brass, x + i, roof, 1, 2)
  }
  for (const s of [-1, 1]) {
    upright(b, x + s * r, y, 6, brass, stone)
    line(ink, x + s * r - 3, y + 40, x + s * 7 - 3, y + 4, 7)
    line(copper, x + s * r - 1, y + 40, x + s * 7 - 1, y + 4, 2)
    for (let i = y + 20; i < floor(x + s * r) - 23; i += 31) beam(b, x + s * r - 9, i, 19, copper)
  }
  beam(b, x - r - 12, y, 2 * r + 25, brass)
  d(ink, x - 1, y - 70, 3, 22)
  disk(peach, x, y - 68, 3)
  return y
}

function bell({ d, disk }, x, y, w) {
  disk(ink, x, y, w, w)
  disk('#a3534b', x, y, w - 2, w - 2)
  for (let i = 0; i < w + 3; i++) {
    const r = w + R(((i * i) / w) * 0.33)
    d(ink, x - r, y + i, 2 * r + 1)
    d('#a3534b', x - r + 1, y + i, 2 * r - 2)
    d(brass, x - r + 2, y + i, r)
    d(peach, x - r + 4, y + i, 2)
  }
  d(peach, x - w - 4, y + w + 1, 2 * w + 9, 3)
  disk(brass, x, y + w + 6, 3)
}

export function tower(b) {
  const { d, left, right } = b
  const center = b.route.find((p) => p.cart >= 0)?.x ?? R((left + right) / 2)
  const ridge = belfry(b, center, 133, 58)
  d(ink, center - 3, ridge, 7, 35)
  bell(b, center, ridge + 32, 15)
  // Wind stirs the exposed clapper.
  b.live(center, ridge + 49, 18, ({ line, disk }, t) => {
    const x = center + R(2 * S(t * 0.9))
    line(ink, center, ridge + 51, x, ridge + 56, 2)
    disk(brass, x, ridge + 56, 3)
  })
}

function carriage({ d, disk }, x, y) {
  for (const j of [-26, 26]) {
    d(ink, x + j - 3, y, 7, 12)
    disk('#493550', x + j, y + 2, 4)
    d(peach, x + j - 1, y + 1, 3, 2)
  }
  d(ink, x - 39, y + 8, 79, 32)
  d('#9a4556', x - 37, y + 10, 75, 27)
  d('#ff996a', x - 36, y + 12, 73, 2)
  d(peach, x - 36, y + 31, 73, 2)
  for (let i = -32; i <= 32; i += 13) {
    d(ink, x + i, y + 16, 10, 12)
    d(i === 7 ? peach : cream, x + i + 1, y + 17, 8, 9)
    d('#d4825f', x + i + 1, y + 17, 8, 2)
  }
  d(cream, x + 37, y + 24, 4, 5)
  d('#ff6954', x - 40, y + 24, 3, 5)
}

/** Where the second of them hangs just now, for whoever paints something on it. It stands at the end of the line first. */
export const second = { x: 8512, y: -871 }

export function railway(b) {
  const { d, line, floor, route, site, live, left, right } = b
  const x = site.x,
    y = floor(x) - 54
  upright(b, x, y, 4, peach, plum)
  d(ink, x - 9, y - 11, 19, 35)
  d('#483a57', x - 7, y - 9, 15, 31)
  live(x, y, 30, ({ disk }, t, elapsed) => {
    const green = elapsed > 0
    disk(green ? ink : '#ff634c', x, y, 6)
    disk(green ? mint : ink, x, y + 14, 6)
    disk(cream, x - 2, y + (green ? 12 : -2), 2)
  })

  // A level high line keeps the carriages in sight from the steepest deck.
  const a = left + 17,
    z = right - 17,
    track = Math.min(...route.map((p) => p.y)) - 127
  for (const [i, p] of route.entries()) {
    // Both the level train track and the low trolley rail use these gantries.
    if (i) {
      const prev = route[i - 1]
      line(ink, prev.x, prev.y - 73, p.x, p.y - 73, 4)
      line('#dda799', prev.x, prev.y - 73, p.x, p.y - 73)
    }
    if (i % 2) continue
    const j = !i ? a : i === route.length - 1 ? z : p.x
    if (j !== p.x) beam(b, Math.min(j, p.x) - 3, p.y - 75, Math.abs(p.x - j) + 7)

    upright(b, j, track - 6, 4, '#817caf', plum)
    for (const side of [-1, 1]) {
      if (j + side * 28 < a || j + side * 28 > z) continue
      line(ink, j, track + 37, j + side * 28, track, 4)
      line('#9382a2', j + 1, track + 37, j + side * 28, track, 2)
    }
  }
  beam(b, a, track, z - a + 1, '#a696bd')
  for (let j = a + 6; j < z - 4; j += 14) d(peach, j, track + 3, 4, 1)
  live(R((a + z) / 2), track, R((z - a) / 2) + 1, (art, t, elapsed) => {
    // Brake gently at either terminus. A cold load starts with the train
    // already in service and never replays the departure.
    const phase = Number.isFinite(elapsed) ? Math.max(0, elapsed - 0.35) : t + 4
    const u = R(x - (x - a - 94) * (0.5 - 0.5 * C(phase * 0.42)))
    for (const dx of [-42, 42]) carriage(art, u + dx, track + 3)
    Object.assign(second, { x: u + 42, y: R(track) + 3 })
  })
}
