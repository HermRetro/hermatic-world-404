import { cream, ink, peach } from '../../art/brush.js'

// Three views in the restored glass. Each has a little of what is happening
// there now, even when the land itself is still beyond the horizon.
const R = Math.round
const S = Math.sin

function sky({ d, disk }, tones, y) {
  for (const [i, tone] of tones.entries()) d(tone, -82, -88 + i * 24, 165, 24)
  disk(peach, 29, y, 18)
  disk(cream, 29, y, 16)
  for (let i = 0; i < 93; i++) d(i % 5 ? '#989cbc' : cream, ((i * 37) % 164) - 82, ((i * 73) % 86) - 88)
  for (let i = 0; i < 12; i++) {
    const x = ((i * 41) % 167) - 85
    const v = ((i * 29) % 47) + y - 12
    d('#514664', x, v, 10 + i, 2)
    d('#78607a', x - 5, v + 2, 17 + i)
  }
}

function marsh(b, w, t) {
  const { d, line, disk } = b
  sky(b, ['#15223c', '#2a3b56', '#46587a', '#687d88', '#bd9b81', '#cfb188'], -19)
  for (let x = -82; x <= 82; x++) {
    const y = R(3 + 5 * S(x / 23) - 2 * S(x / 7))
    d('#425463', x, y, 1, 22)
    d('#22364b', x, 10 + R(3 * S(x / 17)), 1, 12)
  }
  const found = w?.found.has('marsh/lower-ebb')
  d('#243b50', -82, 19, 165, 70)
  for (let i = 0; i < 55; i++)
    d(i % 5 ? '#4e7382' : '#acbbbb', ((i * 31) % 152) - 78, 20 + ((i * 47) % 55), 2 + (i % 7))
  for (let i = 0; i < 11; i++) {
    const x = -61 + i * 12
    const y = 12 + R(S(i) * 2)
    d(ink, x - 1, y - 5, 3, 9)
    disk(ink, x, y - 7, 2)
    d(ink, x + 2, y - 10, 1, 9)
    disk(i === 5 && found ? peach : ink, x + 1, y - 10, 5, 2)
  }
  // The same three peaks she can find in the rain on the Long Water.
  const roof = (x) => -23 + Math.abs(((x + 98) % 39) - 19)
  for (let i = 0; i < 76; i++) {
    const x = ((i * 43) % 155) - 77
    const edge = roof(x)
    const phase = (i * 0.619 + t * 0.83) % 1
    const y = -86 + R((edge + 86) * phase)
    line('#c5dedd', x + 1, y - 4, x, y)
    if (phase > 0.6) d('#d6f5e3', x - 1, edge, 3)
  }
  if (found) {
    d('#552c3e', -6, -14, 11, 10)
    d(peach, -5, -13, 9, 8)
    d(ink, -1, -13, 1, 8)
    for (let i = 0; i < 9; i++) d(peach, -6 + (i % 3), 21 + i * 3, 7 - (i >> 1))
  }
  for (const dir of [-1, 1])
    for (let i = 0; i < 22; i++) {
      const x = dir * (42 + ((i * 11) % 38))
      const y = 15 + ((i * 7) % 40)
      line(ink, x, 88, x - 7 * dir, y)
      if (i % 2) d('#a06953', x - 7 * dir - 1, y, 3, 7)
    }
}

function harbour(b, w, t) {
  const { d, disk, line } = b
  sky(b, ['#293059', '#484878', '#806086', '#c77c74', '#ffa174', '#ffd18d'], -36)
  d('#635073', -82, 36, 165, 53)
  for (let i = 0; i < 19; i++) {
    const x = ((i * 71) % 177) - 88
    disk(i % 2 ? '#b1737c' : '#93667f', x, 32 + ((i * 11) % 17), 19, 13)
  }
  const y = -21 + R(3 * S(t))
  for (const dir of [-1, 1]) line(ink, -27 + dir * 13, y + 14, -27 + dir * 6, y + 33)
  disk(ink, -27, y, 20, 24)
  for (const [r, color] of /** @type {[number,string][]} */ ([
    [18, '#b04d54'],
    [14, peach],
    [8, '#cc5856'],
  ]))
    disk(color, -27, y, r, 22)
  d(ink, -34, y + 31, 15, 10)
  d('#bb715f', -33, y + 32, 13, 6)
  d(peach, -34, y + 31, 15)
  d(ink, 40, -12, 3, 78)
  for (let v = 0; v < 9; v++) d('#be4f59', 43, -10 + v, 17 - 2 * v)
  for (let v = 0; v < 45; v++) d(ink, -82, 44 + v, 165 - v)
  d(peach, -82, 44, 165, 2)
  const x = R(18 * S(t * 0.27))
  disk('#292946', x, -58, 24, 8)
  line('#292946', x + 15, -56, x + 34, -60, 4)
  for (const dir of [-1, 1]) line('#292946', x + 30, -59, x + 39, -60 + dir * 6, 3)
  d(w?.on?.(null, 'harbour/whale') || w?.found.has('harbour/whale') ? cream : '#8b7190', x - 14, -58, 4, 3)
}

function aerials(b, w, t) {
  const { d, disk, line } = b
  sky(b, ['#151931', '#242749', '#37385d', '#61476e', '#986075', '#bd836e'], -27)
  for (let i = 0; i < 3; i++) {
    const x = [-56, 42, -17][i]
    const height = [49, 77, 102][i]
    const c = i < 2 ? '#393451' : ink
    for (const dir of [-1, 1]) line(c, x + dir * 13, 48, x, 48 - height, 3)
    for (let j = 0; j < height - 10; j += 9) {
      const half = R(13 * (1 - j / height))
      line(c, x - half, 48 - j, x + half, 48 - j, 2)
      line(c, x - half, 48 - j, x + half - 1, 39 - j)
    }
    d(c, x, 32 - height, 2, 19)
    disk(peach, x, 32 - height, 2)
  }
  for (let i = 0; i < 3; i++) {
    const radius = 5 + ((t * 7 + i * 6) % 18)
    for (let j = -9; j <= 9; j++)
      for (const dir of [-1, 1])
        d('#d9c3b6', -17 + dir * R(Math.cos(j / 15) * radius), -70 + R(S(j / 15) * radius))
  }
  d(ink, -82, 43, 165, 46)
  d(ink, -9, 23, 45, 20)
  d('#c47368', -11, 21, 49, 3)
  for (let i = 0; i < 4; i++)
    d(i || w?.on(null, 'deadair/carrier') ? peach : '#393451', -4 + i * 9, 27, 6, 9)
}

const scenes = { marsh, harbour, deadair: aerials }
export function distantView(b, g, land, x, t) {
  const { ctx } = b
  ctx.save()
  ctx.translate(x, 0)
  ctx.beginPath()
  ctx.rect(-82, -88, 165, 177)
  ctx.clip()
  scenes[land](b, g.wild, g.world.reduced ? 0 : t)
  ctx.restore()
}
