import { waterfall } from './waterfall.js'
import { runoff } from './scenery/runoff.js'
import { emit } from './lighting/lights.js'
import { cool, gold } from '@hermretro/hermatic-engine/rendering/batch'
import { pixels } from '@hermretro/hermatic-engine/core/pixels'
import { campfire } from './campfire.js'
import { cartridges, regions, summit, floorAt } from './atlas.js'
import { clamp } from '@hermretro/hermatic-engine/core/math'
const S = Math.sin
function crystal(dot, x, y, n) {
  for (let j = 0; j < n; j++) {
    const w = Math.min(j * 0.68, n * 0.18, (n - j) * 0.55)
    dot('#1f7288', x - w, y - n + j, w * 2 + 1)
    dot('#3aceca', x, y - n + j, w + 1)
    dot('#a8fff3', x - w * 0.65, y - n + j, 1)
  }
}
function observatory(dot, x, y, on) {
  const amber = on ? '#fffba8' : '#f9af67'
  dot('#141b39', x - 51, y - 62, 102, 62)
  dot('#454573', x - 49, y - 60, 98, 60)
  for (let j = 0; j < 47; j++) {
    const w = Math.sqrt(47 * 47 - j * j)
    dot('#1b1a3c', x - w - 1, y - 62 - j, 2 * w + 3)
    dot('#63619b', x - w, y - 62 - j, w * 2)
    dot('#857caa', x - w, y - 62 - j, w * 0.55)
    for (const d of [-1, -0.67, 0.4, 0.89]) dot(amber, x + w * d, y - 62 - j, 2)
  }
  for (let i = -2; i <= 2; i++) {
    const a = x + i * 19
    dot('#1d2246', a - 6, y - 42, 13, 42)
    dot('#1d2246', a - 4, y - 45, 9, 3)
    if (i) {
      dot(amber, a - 4, y - 41, 9, 24)
      dot('#714664', a, y - 41, 1, 24)
      dot('#714664', a - 4, y - 33, 9)
    }
    dot('#8882ae', a - 9, y - 57, 3, 57)
  }
  for (const j of [62, 57, 9]) {
    dot('#1b1836', x - 54, y - j, 108, 5)
    dot(amber, x - 53, y - j, 106, 2)
  }
  for (let i = 0; i < 38; i++) {
    const h = i > 31 ? 15 : 9
    dot(i > 31 ? amber : '#2c2649', x - 15 - i, y - 78 - i * 0.6 - h / 2, 2, h)
    dot('#ffe2a1', x - 15 - i, y - 78 - i * 0.6 - h / 2, 1)
  }
  dot('#fffccc', x, y - 122, 1, 14)
  dot(amber, x - 3, y - 121, 7, 4)
}

export function objects(ctx, p, g, t, animate) {
  const dot = pixels(ctx)
  const { source: s, x, y } = p
  // A fixture can sit well away from the center of its discovery point.
  const base = (dx) => y + floorAt(s.x + dx, s.trail) - s.y
  if (s.id === summit.id) {
    observatory(dot, x, y, g.restored)
    for (const side of [-1, 1]) emit(ctx, x + side * 29, y - 30, 46, gold, g.restored ? 1 : 0.45)
    if (g.restored) emit(ctx, x, y - 118, 87, gold, 1.25)
  }
  if (s.style === 'star-rail') {
    // A suspended rail with a bright, moving trolley under each carriage.
    const anchor = x - (((s.x % 110) - 55) * p.w) / (s.right - s.left)
    emit(ctx, x, y - 71, 41, gold, 0.75)
    dot('#8c78a9', anchor - p.w * 0.83, y - 71, p.w * 1.66, 2)
    dot('#ffe4af', x - 4, y - 74, 9, 6)
    for (const side of [-1, 1]) {
      for (let j = 0; j < 69; j++) dot('#655b85', x + side * j * p.w * 0.005, y - 69 + j, 1)
    }
  }
  if (s.style === 'sky-garden' || s.style === 'pine-crown') {
    for (let j = 0; j < 4; j++) {
      const stem = p.left + 4 + j * 4
      const root = base(stem - x)
      const height = 11 + 6 * S(s.id + j)
      dot('#3c816b', stem, root - height, 2, height)
      dot('#7dcf87', stem - 3, root - height + 4, 4, 2)
      const petal = s.style === 'sky-garden' ? '#ffadd7' : '#b4f493'
      dot(petal, stem - 2, root - height, 6, 3)
      dot(petal, stem, root - height - 2, 2, 7)
      dot('#ffeb86', stem, root - height + 1, 2)
    }
  }
  if (s.style === 'sunken-wharf') {
    for (const j of [p.left + 3, p.left + p.w - 7]) {
      const foot = base(j + 3 - x)
      for (let i = 0; i < 6; i++)
        dot(i > 0 && i < 4 ? '#b57250' : '#432e43', j + i, foot - 14, 1, base(j + i - x) - foot + 14)
      for (let k = 0; k < 3; k++) dot('#ffc277', j - 1, foot - 12 + k * 2, 8)
    }
  }
  if (s.style === 'bell-tower' && s.requiresBells) {
    for (let i = -1; i <= 1; i += 2) {
      for (let j = -4; j <= 4; j++) {
        const dx = i * 23 + j
        dot(j < -2 ? '#f3a76c' : '#423359', x + dx, y - 73, 1, base(dx) - y + 73)
      }
      const lit = g.bells & (i === -1 ? 1 : 2)
      dot(lit ? '#9bffda' : '#493449', x + i * 23 - 3, y - 82, 7, 9)
      if (lit) emit(ctx, x + i * 23, y - 78, 35, cool)
    }
    dot('#603554', x - 28, y - 73, 57, 5)
    dot('#ffbc79', x - 28, y - 73, 57, 1)
  }
  if (s.ladder) {
    for (const i of [-7, 6]) {
      dot('#231e35', x + i - 1, y - s.ladder, 4, s.ladder)
      dot('#e89b65', x + i, y - s.ladder, 2, s.ladder)
    }
    for (let j = 5; j < s.ladder; j += 9) {
      dot('#623948', x - 6, y - j, 13, 3)
      dot('#ffd599', x - 6, y - j, 13)
    }
  }
  if ((!s.trail && regions[s.region].terrain === 'cave') || s.style === 'crystal-deep') {
    for (let j = 0; j < 3; j++) {
      const u = p.left + 5 + j * 4
      crystal(dot, u, base(u - x), 12 + 12 * Math.abs(S(s.id + j)))
    }
  }
  if (s.door !== null) {
    waterfall(ctx, dot, s, x, y, t, Math.abs(s.x - g.hero.x) < 33)
    if (!s.trail) runoff(ctx, dot, s, x, y, t)
  }
  if (s.camp) campfire(ctx, p, g, t, animate)
  if (s.bell) {
    ctx.save()
    const offset = s.bell === 1 ? -38 : 30
    ctx.translate(offset, 0)
    const ink = g.bells & s.bell ? '#a3ffe5' : '#ffc576'
    for (let i = -20; i < -16; i++) {
      const foot = base(offset + i)
      dot('#24233f', x + i, y - 66, 1, foot - y + 66)
      if (i === -19) dot('#734557', x + i, y - 62, 1, foot - y + 61)
    }
    dot('#342441', x - 20, y - 66, 26, 4)
    dot(ink, x, y - 63, 1, 12)
    dot('#452f42', x - 7, y - 52, 15, 15)
    dot(ink, x - 5, y - 53, 11, 13)
    dot(ink, x - 8, y - 42, 17, 3)
    dot(ink, x - 1, y - 38, 3, 3)
    if (g.bells & s.bell) {
      emit(ctx, x, y - 46, 47, cool)
      for (const side of [-1, 1]) {
        const wave = 10 + Math.round((t * 16) % 12)
        dot('#a3ffe5', x + wave * side, y - 51, 1, 8)
        dot('#a3ffe5', x + (wave - 1) * side, y - 53, 1, 2)
      }
    }
    ctx.restore()
  }
  if ((s.cart >= 0 && !g.carts.has(s.cart)) || (s.id === summit.id && !g.restored)) {
    const a = y - 38 + S(t * 3) * 2
    emit(ctx, x, a + 10, 43, s.cart >= 0 ? cool : gold, 0.76)
    const color = cartridges[s.cart]?.color ?? '#ffcb79'
    dot('#241c37', x - 10, a, 21, 23)
    dot(color, x - 9, a + 1, 19, 20)
    dot('#563f62', x - 7, a + 3, 15, 3)
    dot('#151c34', x - 6, a + 8, 13, 9)
    for (let j = 0; j < 5; j++) dot('#ffe4a8', x - 6 + j * 3, a + 19, 2, 3)
    for (let j = 0; j < 7; j++) dot(color, x - 3 + j, a + 10 + ((j * (s.cart + 3)) % 5), 1, 2)
    if (s.requiresBells && g.bells !== 3) dot('#82425b', x - 12, a + 11, 25, 3)
    if (s.id === summit.id) for (let j = 0; j < 16; j++) dot('#332039', x + S(j * 0.6) * 2, a + j, 2)
  }
  if (!animate || s.door !== null || s.camp || s.ladder || s.cart >= 0 || !s.trail) return
  const d = Math.hypot(g.hero.x - s.x, g.hero.y - s.y)
  const near = clamp((85 - d) / 60, 0, 1)
  const a = p.left + 9
  for (let j = 0; j < 6; j++) {
    const root = base(a + j - x)
    dot('#87b47c', a + j, root - 5, 1, 5)
    dot('#ffbc81', a + j + near * 4, root - 5 + S(t + j) * 2 + near * 3, 2, 2)
  }
  if (s.id % 4 === 0) {
    const b = x + 16 + near * 35 + S(t * 2) * 6,
      c = y - 14 - near * 41 + S(t * 4) * 5
    for (const side of [-1, 1]) dot('#ffe9a9', b + side * (2 + S(t * 17)), c, 3, 4)
    dot('#342a49', b + 1, c + 1, 1, 4)
  } else if (s.id % 4 === 1) {
    const b = a - 55 * near,
      c = base(a - x) - 5 - near * 55
    dot('#28213e', b, c, 8, 5)
    dot('#28213e', b, c - 2, 4, 4)
    dot('#ffd47b', b - 2, c, 2)
    dot('#5d5271', b + 3, c + (near ? S(t * 16) * 5 : 1), 5, 2)
  } else if (s.id % 4 === 2 && near < 0.9) {
    const b = p.left + p.w - 13,
      c = base(b + 4 - x) - 7 + near * 6
    dot('#c78c7a', b, c, 8, 7)
    dot('#ffd5a4', b + 1, c - 5, 2, 6)
    dot('#ffd5a4', b + 5, c - 4, 2, 6)
    dot('#241735', b + 1, c + 2)
    dot('#241735', b + 5, c + 2)
  }
}

export function air(ctx, t, h, reduced, still) {
  if (reduced) return
  const dot = pixels(ctx)
  if (still < 1) return
  for (let i = 0; i < 9; i++) {
    const a = t * (0.43 + i * 0.025) + i * 17
    const u = h.x + S(a) * 42,
      v = h.y - 27 + S(a * 1.3) * 28
    ctx.globalAlpha = (S(t * 3 + i) + 1) * 0.38 * Math.min(1, still - 1)
    dot('#ffd679', u - 1, v - 1, 3, 3)
    dot('#fffdd5', u, v)
  }
  ctx.globalAlpha = 1
}
