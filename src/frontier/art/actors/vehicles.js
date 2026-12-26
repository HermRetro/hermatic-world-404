import { ink, cream, peach, rose, red, plum, violet } from '../../../art/brush.js'
import { dyes, pattern } from './pattern.js'

const S = Math.sin,
  R = Math.round

function pennant({ d }, x, y, t) {
  for (let i = 0; i < 17; i++) {
    const top = y + R(S(t * 5 - i / 3) * i * 0.12)
    const h = 6 - Math.floor(i * 0.3)
    d(ink, x - i, top - 1, 1, h + 2)
    d(i === 3 || i === 4 ? cream : '#dc564a', x - i, top, 1, h)
    d(peach, x - i, top)
  }
}

function boat(b, t) {
  const { d, line, disk } = b
  // The boom sits aft of the open cockpit. The leading edge stays bolted to the mast.
  line(ink, -14, -52, 32, -5, 2)
  line(peach, -14, -52, 32, -5)
  line(ink, -15, -51, -31, -2)
  d(ink, -17, -58, 5, 59)
  d(dyes.L, -16, -57, 3, 57)
  d(peach, -14, -57, 1, 57)
  pennant(b, -17, -57, t)
  disk(ink, -15, -59, 2)
  disk(peach, -15, -59, 1)
  const billow = 6 + S(t * 2)
  for (let i = 0; i <= 38; i++) {
    const p = i / 38
    const w = R(2 + p * 25 + billow * S(Math.PI * p))
    const x = -17 - w,
      y = -51 + i
    const stripe = (i >= 10 && i < 15) || (i >= 30 && i < 35)
    d(ink, x - 1, y, w + 1)
    d(stripe ? red : '#de9060', x, y, w)
    if (w > 2) d(stripe ? '#e5644d' : peach, x + 1, y, w - 2)
    if (w > 5) d(stripe ? '#ff9064' : cream, x + 2, y, R(w * 0.64))
    if (i % 6 < 2) d(ink, -18, y, 4)
  }
  d(ink, -46, -13, 31, 4)
  d(rose, -45, -12, 29, 2)
  d(peach, -45, -12, 27)
  for (let i = -5; i <= 5; i++) {
    const span = Math.floor((5 - Math.abs(i)) * 0.65)
    d(dyes.T, -28 - span, -29 + i, 1 + span * 2)
    d(dyes.t, -28, -29 + i, 1 + span)
  }
  d(cream, -29, -29, 2)
  line(ink, -28, -2, -39, 4, 4)
  line(dyes.L, -27, -1, -38, 5, 2)
  d(ink, -40, 2, 6, 6)
  d(red, -39, 3, 4, 4)
  // Raised ends and a thin painted strake at the waterline.
  for (let i = -32; i <= 36; i++) {
    const bow = Math.max(0, i - 17)
    const stern = Math.max(0, -20 - i)
    const y = -2 - R((bow * bow) / 49 + (stern * stern) / 44)
    const base = 7 - R((bow * bow) / 22 + (stern * stern) / 13)
    d(ink, i, y, 1, base - y + 2)
    if (base > y) d(dyes.L, i, y + 1, 1, base - y)
    d(peach, i, y + 1)
    if (base - y > 3) d(rose, i, y + 2, 1, 2)
    if (base - y > 5) d(dyes.B, i, y + 4)
    if (base - y > 7) d(dyes.T, i, base - 2, 1, 2)
    if (i % 6 === 0 && base - y > 4) d(cream, i, y + 3)
  }
  for (const x of [-24, 22]) {
    d(ink, x, -7, 4, 6)
    d(dyes.G, x + 1, -6, 2, 5)
    d(cream, x, -6, 4)
  }
  for (let i = 0; i < 8; i++) {
    const x = -38 + i * 10 + R(S(t * 2 + i) * 3)
    d(i % 3 ? '#83c2c7' : '#c3f5db', x, 6 + R(S(t * 3 + i)), 4 + (i % 4))
    d('#548196', x - 3, 9 + (i % 2), 6)
  }
}

const chimney = pattern(30, -42, [
  '.KKKKKKKKKKKK.',
  'KYGGGGGGGGGGoK',
  'KrooLLLLLLLLBK',
  '.KggVVVPPPPPK.',
  '.KVVPPPPPNNNK.',
  '..KVPPPPNNNK..',
  '...KPPPPNNK...',
  '...KGooGGoK...',
  '...KPPPPNNK...',
  '...KPVPPNNK...',
  '...KPVPPNNK...',
  '...KPVPPNNK...',
  '...KPVPPNNK...',
  '..KYoGGGGGoK..',
  '.KLLBBBBBBBLK.',
  '.KKKKKKKKKKKK.',
])

function train(b, t, distance = 0) {
  const { d, disk, line } = b
  for (let i = 0; i < 6; i++) {
    const p = (i / 6 + t * 0.56) % 1
    const x = 36 - p * p * 39,
      y = -42 - 22 * p + S(8 * p) * 2
    disk(p > 0.75 ? '#ffdece26' : '#ecc6c161', x, y, 3 + p * 6, 3 + p * 3)
    disk('#ffecd940', x - 1, y - 2, 2 + p * 4, 2 + p * 2)
  }
  // Open cab, with a copper roof and a shallow bunker at the rear.
  d(ink, -28, -48, 49, 6)
  d('#a34245', -27, -47, 47, 3)
  d(rose, -25, -49, 43, 3)
  d(peach, -24, -49, 41)
  for (const x of [-23, 13]) {
    d(ink, x, -43, 6, 44)
    d(red, x + 1, -43, 4, 42)
    d('#f18b54', x + 2, -42, 1, 39)
    for (const y of [-42, -12]) d(peach, x, y, 6, 2)
  }
  for (let i = 0; i < 4; i++) {
    disk(ink, -33 + i * 4, -15 - (i % 3), 3)
    d(violet, -34 + i * 4, -17 - (i % 3), 2)
  }
  d(ink, -37, -15, 20, 16)
  d('#9f4047', -36, -14, 18, 12)
  d(peach, -36, -13, 18)
  d(dyes.B, -34, -11, 14, 7)
  d(red, -33, -10, 12, 5)
  d(dyes.G, -29, -8, 5)
  chimney(b)
  disk(ink, 24, -28, 5)
  disk(dyes.G, 24, -28, 4)
  d(cream, 22, -31, 3)
  d(ink, 15, -28, 33, 28)
  d(dyes.t, 16, -27, 30, 25)
  d(dyes.T, 16, -26, 30, 5)
  d(dyes.M, 17, -25, 29)
  d('#20324b', 16, -10, 31, 8)
  for (const x of [17, 29, 41]) {
    d(ink, x, -28, 4, 26)
    d(dyes.L, x + 1, -27, 2, 23)
    d(peach, x + 1, -26, 2, 5)
    d(dyes.G, x + 1, -21, 1, 10)
  }
  d(ink, 45, -26, 6, 24)
  d(plum, 46, -25, 4, 20)
  d(violet, 46, -24, 4, 4)
  d(ink, 49, -23, 7, 9)
  d(dyes.G, 50, -22, 5, 7)
  d(cream, 53, -21, 3, 5)
  disk('#ffb55329', 55, -19, 8 + S(t * 4))
  d(ink, 19, -17, 27, 3)
  d(peach, 19, -17, 26)
  d(ink, -39, -3, 94, 7)
  d(red, -38, -2, 92, 4)
  d(peach, -38, -2, 92)
  for (let x = -35; x < 55; x += 5) d(dyes.B, x, 0)
  for (let i = 0; i < 3; i++) {
    line(ink, 45 + i * 3, 0, 50 + i * 4, 7, 3)
    line(rose, 46 + i * 3, 1, 51 + i * 4, 8)
  }
  d(ink, 49, 8, 13, 2)
  d(dyes.G, 50, 8, 10)
  for (const x of [-24, -7, 10, 27, 42]) {
    const r = x === 42 ? 6 : 8,
      y = 9 - r
    disk(ink, x, y, r)
    disk(rose, x, y, r - 1)
    disk(dyes.B, x, y, r - 2)
    for (let i = -1; i < 3; i++) {
      const angle = distance / r + (i * Math.PI) / 4
      const dx = R(Math.cos(angle) * (r - 2)),
        dy = R(S(angle) * (r - 2))
      line(red, x - dx, y - dy, x + dx, y + dy)
    }
    disk(ink, x, y, 3)
    disk(dyes.G, x, y, 2)
    d(cream, x - 1, y - 1, 2)
  }
  // The four driving wheels share the same crank angle. The smaller lead
  // wheel runs free, and the coupling rod stays still when she brakes.
  const u = -R(3 * S(distance / 8))
  const v = 1 + R(3 * Math.cos(distance / 8))
  d(ink, u - 26, v - 2, 56, 4)
  d(dyes.g, u - 25, v - 1, 54, 2)
  d(dyes.s, u - 24, v - 1, 52)
  for (const x of [-24, -7, 10, 27]) d(plum, x + u, v - 1, 2, 2)
}

function grip({ d }, y) {
  d(ink, -16, y, 32, 5)
  d(rose, -15, y + 1, 30, 3)
  d(peach, -15, y + 1, 30)
  for (const x of [-14, 9]) {
    d(dyes.B, x, y + 1, 5, 3)
    d(dyes.G, x, y + 1, 2, 3)
  }
}

function glider(b, t) {
  const { d, line } = b
  for (const x of [-38, 30]) {
    line(ink, x, -45, x / 3, -18, 2)
    line(peach, x, -45, x / 3, -18)
    line(ink, 1, -56, x / 3, -18, 2)
    line(rose, 1, -56, x / 3, -18)
  }
  grip(b, -20)
  pennant(b, -45, -44, t)
  // The spars meet above the rider. Each fabric panel sags between two battens.
  for (let x = -46; x <= 40; x++) {
    const u = Math.abs((x - 5) / (x < 5 ? 51 : 35))
    const seam = u * 3
    const flutter = S(t * 3 + x * 0.11) * u * u
    const top = R(-61 + 17 * u + flutter * 2)
    const hem = R(-46 + 3 * u + Math.abs(S(seam * Math.PI)) * 3 + flutter * 2)
    const warm = Math.floor(seam) % 2 === 0
    d(ink, x, top, 1, hem - top + 2)
    d(warm ? red : dyes.t, x, top + 1, 1, hem - top)
    d(warm ? '#e6734b' : dyes.T, x, top + 1, 1, Math.max(1, hem - top - 2))
    d(warm ? peach : dyes.M, x, top + 1, 1, Math.max(1, R((hem - top) * 0.45)))
    d(cream, x, top + 1)
    if (Math.abs(seam - R(seam)) < 0.05) d(dyes.B, x, top + 1, 1, hem - top)
  }
  d(ink, 3, -62, 5, 18)
  d(dyes.G, 4, -61, 3, 16)
  d(cream, 4, -60, 1, 12)
}
function rope(b) {
  const { d, line, disk } = b
  for (const x of [-13, 12]) {
    line(ink, 0, -33, x, -20, 3)
    line(peach, 1, -32, x + 1, -19)
  }
  disk(ink, 0, -32, 4)
  disk(dyes.L, 0, -32, 3)
  d(peach, -2, -34, 5)
  d(dyes.G, -2, -32, 5)
  grip(b, -21)
}
export const vehicles = { boat, train, glider, rope }
