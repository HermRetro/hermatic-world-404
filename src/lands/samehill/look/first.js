import { isRight } from '../puzzles/as-it-was.js'
import { bare, middleOf } from './glow.js'

// Around the first fold a path emerges above the mist. Somebody has
// already made the trip. At the last fold the path is still as it was.
// A note struck on any of the stones can bring it back in between.
const R = Math.round
const shadow = '#293956'
const low = '#44567a'
const mist = '#8699b2'
const ivory = '#d3d2bd'
const fire = '#ffcf83'
const body = '#394967'
const west = 100
const period = 80

const tone = (land, name) => (land.kept.hill === 8 && isRight(land, name) ? fire : mist)

function ridge({ d, ctx }, x, y, t) {
  const before = ctx.globalAlpha
  // The near face disappears into colder bands of fog low in the dip.
  for (let u = -168; u < 168; u += 2) {
    const distance = Math.abs(u)
    const v = R(Math.max(0, distance - 71) ** 1.58 * 0.085)
    if (v > 97) continue
    const foot = y + v
    const edge = 5 + R(2 * Math.sin(u * 0.08))
    const cloud = R(7 * Math.cos(u * 0.05 + t * 0.16) + 4 * Math.sin(u * 0.1))
    const bank = 42 + cloud
    if (v < bank) d(low, x + u, foot, 2, bank - v)
    // Taper the slope into the fog in long, gently moving strata.
    for (let i = 0; i < 5; i++) {
      const bottom = bank + (i + 1) * 13
      const top = Math.max(v, bottom - 13)
      if (top >= bottom) continue
      ctx.globalAlpha = (before * (5 - i)) / 6
      d(low, x + u, y + top, 2, bottom - top)
    }
    ctx.globalAlpha = before
    if (v < 35) d(body, x + u, foot, 2, edge + R((35 - v) * 0.6))
    if (v < 49) d(mist, x + u, foot, 2, 1)
    if (v < 32 && u % 12 === 0) {
      const depth = 4 + R(Math.sin(u * 0.29) * 4)
      d(low, x + u, foot + 3, 2, depth)
      d(shadow, x + u + 2, foot + 5, 1, depth + 6)
    }
  }
  for (let n = 0; n < 31; n++) {
    const u = R(13 * Math.sin(t * 0.27 + n * 3.1))
    d(
      n % 3 ? '#647b99' : '#778daa',
      x - 132 + ((n * 38) % 220) + u,
      y + 10 + (n % 19) * 4,
      20 + (n % 6) * 9,
      1 + (n % 2),
    )
  }
}

function post({ d, line }, x, y, rim) {
  d(shadow, x, y - 31, 3, 31)
  d(shadow, x - 12, y - 29, 17, 6)
  for (let n = 0; n < 4; n++) d(shadow, x - 16 + n, y - 26 - n, 1, 2 * n + 1)
  line(rim, x - 14, y - 26, x + 3, y - 26)
  d(rim, x - 13, y - 27)
  d(rim, x - 13, y - 25)
}

function gate({ d, line }, x, y, rim) {
  for (const u of [0, 26]) d(shadow, x + u, y - 21, 3, 21)
  for (const up of [4, 10, 16]) d(shadow, x, y - up, 28, 2)
  line(shadow, x + 1, y - 3, x + 27, y - 16, 2)
  line(rim, x + 1, y - 4, x + 26, y - 17)
  d(rim, x, y - 21, 3)
}

function tea({ d }, x, y, land, t) {
  for (const u of [-11, 9]) d(shadow, x + u, y - 15, 3, 15)
  for (const up of [7, 12, 15]) d(shadow, x - 14, y - up, 29, 3)
  d(tone(land, 'bench'), x - 14, y - 7, 29)
  d(ivory, x - 10, y - 12, 5, 5)
  d(ivory, x - 5, y - 11, 2, 3)
  d('#456594', x - 10, y - 10, 5)
  const steam = tone(land, 'cup')
  for (let i = 0; i < 4; i++) {
    const v = R((t * 5 + i * 4) % 16)
    d(steam, x - 8 + R(2 * Math.sin(v * 0.4)), y - 14 - v, 2, 2)
  }
  d(steam, x - 11, y - 13, 7)
}

// The traveller walks west through the gate, warms her hands by
// the lamp and sets off again. The open gate is seen edge to edge.
function traveller({ d }, x, y, t) {
  const step = R(Math.sin(t * 10) * 2)
  d(shadow, x - 3 + step, y - 5, 2, 5)
  d(shadow, x + 1 - step, y - 5, 2, 5)
  d(shadow, x - 4, y - 12, 8, 9)
  d(shadow, x - 4, y - 18, 7, 7)
  d(shadow, x - 6, y - 16, 10, 2)
  d(ivory, x - 3, y - 13)
  d('#cfa190', x - 5, y - 11, 8, 1)
}

const foldGap = (col) => (col > 140 ? west + period : west) - col

export function inTheMist(s, land) {
  const { w } = s
  const { hill } = land.kept
  const { remembered = -10 } = land.state
  const age = w.time - remembered
  const col = middleOf(s, land)
  if (col < 79 || col > 202 || w.hero.old || w.hero.y > land.top + 30 * 16) return 0
  const gap = foldGap(col)
  const visible = Math.min(1, (22 - Math.abs(gap)) / 8)
  const echo = age < 0 ? 0 : Math.max(0, Math.min(1, age * 2, 9 - age))
  return Math.max(0, visible) * Math.max(echo, hill === 1 ? 0.73 : hill === 8 ? 1 : 0)
}

function show(b, s) {
  const { w } = s
  const land = w.lands.get('samehill')
  const gap = foldGap(middleOf(s, land))
  const strength = inTheMist(s, land)
  if (strength <= 0) return
  const x = R((s.left + s.right) / 2 + gap * 6)
  const y = R(s.foot)
  const before = b.ctx.globalAlpha
  b.ctx.globalAlpha = before * strength
  const t = w.reduced ? 5 : s.t
  ridge(b, x, y, t)
  post(b, x - 60, y, tone(land, 'arrow'))
  gate(b, x + 52, y, tone(land, 'gate'))
  // A sapling in the place of the tall tree.
  b.d(shadow, x - 38, y - 22, 3, 22)
  b.disk(body, x - 40, y - 24, 7, 6)
  b.disk(shadow, x - 35, y - 17, 5, 4)
  const rim = tone(land, 'lamp')
  b.d(shadow, x + 26, y - 36, 2, 36)
  b.d(shadow, x + 23, y - 38, 8, 10)
  b.d(rim, x + 23, y - 39, 8)
  b.d(fire, x + 25, y - 36, 4, 6)
  s.shine(x + 27, y - 33, 23, 0xffab64, strength * (rim === fire ? 0.85 : 0.4))
  tea(b, x, y, land, t)
  const u = t % 17
  const along = u < 6 ? 82 - 9 * u : u < 8 ? 28 : 28 - (u - 8) * 12
  if (along >= -78) {
    b.ctx.globalAlpha *= Math.min(1, u, (78 + along) / 10)
    traveller(b, x + R(along), y, u >= 6 && u < 8 ? 0 : t)
  }
  b.ctx.globalAlpha = before
}

export const firstHill = () => bare(show)
