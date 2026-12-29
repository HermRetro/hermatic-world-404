import { cream, ink, peach } from '../../art/brush.js'
import { brass, glint } from '../puzzles/details.js'

const S = Math.sin
const R = Math.round
const cool = '#75dfdb'

// A tool leaves a mark on the mechanism until the next turn can use it.
// Keep those marks to the side of the working faces, even on a tall stack.
function fittings(b, f) {
  const { d, disk, line } = b
  const { spring, brace, hero, echo, link } = f.away
  if (spring) {
    const x = spring.x - f.ox - 29,
      y = spring.y + 14
    const left = 3 - Math.floor(spring.age)
    line(ink, x - 1, y - 1, x + 22, y - 1, 4)
    d(brass, x, y, 22, 2)
    for (const dir of [-1, 1]) {
      const k = f.reduced ? 5 : 2 + R(3 * Math.abs(Math.cos(spring.age * 6)))
      disk(ink, x, y + dir * k, 6, 5)
      disk(peach, x, y + dir * k, 4, 3)
      disk(ink, x, y + dir * k, 2, 1)
    }
    for (let i = 0; i < 3; i++) d(i < left ? glint : '#736384', x + 8 + i * 5, y - 2, 3, 5)
  }
  if (brace) {
    const x = brace.x - f.ox,
      y = brace.y
    if (brace.tool === 'ink') {
      d(ink, x - 34, y - 29, 12, 24)
      d('#8773df', x - 32, y - 27, 8, 20)
      d(ink, x - 31, y - 25, 6, 9)
      d(ink, x - 30, y - 14, 5, 5)
      d('#d0cbff', x - 32, y - 27, 8)
    } else {
      line(ink, x, y + 6, x + 18, y + 6, 4)
      line(cool, x, y + 7, x + 19, y + 7)
      disk(ink, x + 19, y + 6, 9)
      disk(peach, x + 19, y + 6, 7)
      disk('#5895b8', x + 19, y + 6, 5)
      line(glint, x + 16, y + 6, x + 19, y + 3, 2)
    }
  }
  if (echo) {
    const x = hero.x - f.ox + hero.dir * 15,
      y = hero.y - 21,
      r = [4, 3, 6][echo.index]
    disk(ink, x, y, r + 1)
    disk(glint, x, y, r)
    disk('#346686', x, y, r - 1)
    d(cream, x - 2, y - 2, 2)
    line(glint, x, y + r, x - hero.dir * 7, hero.y - 12)
  }
  if (link) {
    const x = link.x - f.ox,
      y = link.y + 27
    const u = hero.x - f.ox,
      v = hero.y - 13
    // Draw only the visible part of a tether laid along the ground.
    tether(b, f, x, u, y, v)
    disk(ink, x, y, 6)
    disk(cool, x, y, 4)
    disk(cream, x, y, 2)
  }
}

export function tether({ d }, f, x, u, y, v, age = 0) {
  const span = u - x
  if (!span) return
  const from = Math.max(0, R(Math.min(x, u))),
    to = Math.min(f.W, R(Math.max(x, u)))
  for (let a = from; a <= to; a++) {
    const p = (a - x) / span
    const level = Math.min(
      f.ground(a + f.ox) - 2,
      y + (v - y) * p + 4 * p * (1 - p) * Math.min(32, Math.abs(span) / 4),
    )
    d(ink, a, level - 1, 1, 4)
    const live = age && Math.abs(p - age / 0.5) < 0.07
    d(live ? cream : a % 6 < 3 ? cool : '#51838d', a, level, 1, 2)
  }
}

function stroke(b, f) {
  const { cast, hero } = f.away
  if (!cast || f.away.ride === 'boat' || f.away.ride === 'train') return
  const { d, line, disk } = b
  const x = hero.x - f.ox + hero.dir * 6,
    y = hero.y - 16
  const { tool, age, missed } = cast
  const u = cast.x - f.ox,
    v = cast.y
  const progress = f.reduced ? 1 : Math.min(1, age * 9)
  const a = R(x + (u - x) * progress),
    h = R(y + (v - y) * progress)
  if (missed) {
    // A short, broken trail ends before the object that was out of reach.
    for (let j = 1; j <= 4; j++) d('#f1ad89', x + hero.dir * (4 * j), y - 2 + R((j * j) / 3), 2)
    return
  }
  if (tool === 'bobbin') {
    line(ink, x - 1, y - 1, a - 1, h - 1, 3)
    line(peach, x, y, a, h)
    disk(ink, a, h, 4)
    disk(cream, a, h, 3)
    disk(ink, a, h - 1, 2)
  } else if (tool === 'fork' || tool === 'flag' || tool === 'umbrella') {
    for (let j = 0; j < 8; j++) {
      const p = (j + progress) / 9
      const offset = S(p * 15) * 3
      d(tool === 'flag' ? peach : glint, x + (a - x) * p, y + (h - y) * p + offset, 2, 2)
    }
  }
}

function crossing(b, f) {
  const { d, disk, line } = b
  const {
    ox,
    t,
    away: { hero, canopy, caught, ride },
  } = f
  const u = hero.x - ox,
    v = hero.y
  if (canopy && ride === 'glider') {
    // A small drag chute behind the wing rather than a second wing
    // over her head, where it would be cut off by the sky.
    const x = u - hero.dir * 64,
      y = v - 24
    for (const s of [-1, 1]) {
      line(ink, u - hero.dir * 11, v - 19, x, y + s * 12, 2)
      line(cream, u - hero.dir * 11, v - 19, x, y + s * 12)
    }
    for (let j = -13; j <= 13; j++) {
      const w = R(5 + 9 * Math.sqrt(1 - (j / 13) ** 2))
      const left = hero.dir === 1 ? x - w : x
      d(ink, left - 1, y + j, w + 2)
      if (Math.abs(j) < 13) {
        const band = Math.abs(j)
        const bright = band < 4
        d(bright ? '#e78658' : '#397898', left, y + j, w)
        const edge = hero.dir === 1 ? left : left + w - 1
        const gap = band === 4 || band === 9
        if (!gap) d(bright ? cream : '#7fcde0', left + 2, y + j, w - 4)
        d(bright ? peach : '#a2ece4', edge, y + j)
        d(ink, x - (hero.dir === 1 ? 2 : 0), y + j, 2)
      }
    }
  }
  if (!caught || f.reduced || f.id === 'coast') return
  const { x, y, age } = caught
  if (f.id === 'rail') {
    for (let j = 0; j < 3; j++) {
      const p = age - j * 0.13
      if (p < 0 || p > 0.64) continue
      const r = 13 + R(p * 27)
      for (let i = 0; i < 24; i++)
        d('#ffeac299', x - ox + r * S(i * 0.262), y - 48 + r * Math.cos(i * 0.262), 2, 2)
    }
  } else {
    const p = Math.min(1, age / 0.86)
    for (let j = 0; j < 3 && p < 1; j++) {
      const a = x - ox + (hero.x - x) * p + S(j * 2 + t * 9) * (1 - p) * 13
      const h = y - 20 + (hero.y - y) * p - 36 * p * (1 - p)
      disk('#fbb96777', a, h, 4)
      d(cream, a, h, 2, 2)
    }
  }
}

export function responses(b, f) {
  fittings(b, f)
  stroke(b, f)
  crossing(b, f)
}
