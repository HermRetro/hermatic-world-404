import { passage } from './waterfall.js'
import { emit } from '../../lighting/lights.js'
import { cool, gold } from '@hermretro/hermatic-engine/rendering/batch'
import { pixels } from '@hermretro/hermatic-engine/core/pixels'
import { rigging } from '../../scene/rigging.js'
import { cartridges, summit, floorAt, ledges } from '../atlas.js'
import { clamp } from '@hermretro/hermatic-engine/core/math'
import { entrances } from '../../interiors/places.js'
const S = Math.sin
// These locations are taken up by the mouth of a cave that leads indoors.
const outlets = new Set(entrances.map((gate) => gate.site))
const seams = new Set(['main:37', 'main:39', 'main:44', 'main:50', 'main:53'])
function crystal(dot, x, y, n) {
  for (let j = 0; j < n; j++) {
    const w = Math.min(j * 0.68, n * 0.18, (n - j) * 0.55)
    dot('#1f7288', x - w, y - n + j, w * 2 + 1)
    dot('#3aceca', x, y - n + j, w + 1)
    dot('#a8fff3', x - w * 0.65, y - n + j, 1)
  }
}
function observatory(dot, x, y, on, still) {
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
  for (let i = 0; still && i < 38; i++) {
    const h = i > 31 ? 15 : 9
    dot(i > 31 ? amber : '#2c2649', x - 15 - i, y - 78 - i * 0.6 - h / 2, 2, h)
    dot('#ffe2a1', x - 15 - i, y - 78 - i * 0.6 - h / 2, 1)
  }
  dot('#fffccc', x, y - 122, 1, 14)
  dot(amber, x - 3, y - 121, 7, 4)
}

// On buried routes the ladder needs an opening in the cut bank. Shore
// ladders already have open water or a painted cavern behind them.
function shaft(dot, x, top, depth) {
  const height = depth - 62
  dot('#090e22', x - 17, top, 35, height)
  dot('#12122a', x - 12, top + 4, 25, height - 4)
  for (const side of [-1, 1]) {
    const wall = x + side * 17
    dot('#2c223d', wall - 2, top, 5, height)
    for (let j = 0; j < height; j += 18) {
      const w = 3 + Math.round(2 * S(j * side))
      dot('#483146', wall - 2, top + j, w + 1, 12)
      dot('#674252', wall - 2, top + j, w + 1, 2)
    }
    dot('#281a32', wall - 5, top - 7, 10, 14)
    dot('#995754', wall - 3, top - 6, 6, 11)
    dot('#ffc688', wall - 3, top - 6, 6, 2)
  }
  for (let j = 10; j < height; j += 56) {
    dot('#493342', x - 16, top + j, 33, 4)
    dot('#80534d', x - 16, top + j, 33, 1)
    dot('#ce8554', x - 14, top + j + 4, 3, 5)
    dot('#ffe3a2', x - 13, top + j + 5, 2, 3)
  }
}

// Foreshortened steps disappear into the bank. The open lip is flush
// with the trail above and the last tread meets the cave floor below.
function steps(dot, x, base, below, style) {
  const timber = style === 'sunken-wharf' || style === 'root-hollow'
  const edge = timber ? '#ce8a61' : '#8993ae'
  const wall = timber ? '#693d44' : '#474363'
  const y = base(0)
  if (below) {
    for (let i = -21; i <= 21; i++) {
      const h = Math.round(Math.sqrt(441 - i * i) * 1.6) + 4
      dot(wall, x + i, y - h, 1, base(i) - y + h)
      if (Math.abs(i) < 17) dot('#101328', x + i, y - h + 5, 1, base(i) - y + h - 5)
      if (i < 1) dot(edge, x + i, y - h, 1, 2)
    }
  } else {
    for (let i = -19; i <= 19; i++) {
      const lip = base(i)
      dot('#11142b', x + i, lip - 1, 1, Math.max(2, y + 17 - lip))
      if (Math.abs(i) > 14) {
        dot(wall, x + i, lip - 4, 1, Math.max(6, y + 18 - lip))
        dot(edge, x + i, lip - 4, 1, 2)
      }
    }
  }
  for (let j = 0; j < 5; j++) {
    const a = below ? j : 4 - j
    const v = y + (below ? j - 4 : j) * 4
    const w = 7 + 2 * a
    dot(wall, x - w, v, 2 * w + 1, 4)
    dot(a === 4 ? edge : '#805e60', x - w, v, 2 * w + 1)
    dot('#292139', x - w, v + 3, 2 * w + 1)
  }
}

// A sliding bolt on each side of the cartridge. Each retreats into its
// own pillar when the matching bell rings, even after a saved game.
function cradle(dot, x, y, base, bells) {
  for (let i = -21; i <= 21; i++) {
    const foot = base(i)
    dot('#241c37', x + i, y - 14, 1, foot - y + 16)
    dot(i % 9 ? '#54384d' : '#352541', x + i, y - 9, 1, foot - y + 9)
  }
  dot('#b57250', x - 20, y - 13, 41, 3)
  dot('#ffc576', x - 19, y - 13, 39)
  dot('#241c37', x - 11, y - 16, 23, 4)
  for (const side of [-1, 1]) {
    const u = x + side * 16
    const open = bells & (side < 0 ? 1 : 2)
    dot('#241c37', u - 4, y - 31, 9, 18)
    dot('#86505a', u - 3, y - 30, 7, 14)
    dot('#ffc576', u - 3, y - 30, 7)
    const bolt = u + (open ? 0 : -side * 6)
    dot('#241c37', bolt - 4, y - 28, 9, 7)
    dot(open ? '#9bffda' : '#d67b52', bolt - 3, y - 27, 7, 5)
    dot(open ? '#efffca' : '#ffcf7a', bolt - 3, y - 27, 7)
    dot('#82425b', bolt - 1, y - 26, 2, 2)
    dot('#54384d', u - 1, y - 19, 3, 2)
  }
}

export function objects(ctx, p, g, t, animate, trip = null) {
  const dot = pixels(ctx)
  const { source: s, x, y } = p
  // A fixture can sit well away from the center of its discovery point.
  const base = (dx) => y + floorAt(s.x + dx, s.trail) - s.y
  if (s.id === summit.id) {
    // Once its dome turns, the road paints the telescope that turns with it.
    observatory(dot, x, y, g.restored, !g.wild?.on(null, 'road/home-unfinished'))
    for (const side of [-1, 1]) emit(ctx, x + side * 29, y - 30, 46, gold, g.restored ? 1 : 0.45)
    if (g.restored) emit(ctx, x, y - 118, 87, gold, 1.25)
  }
  if (s.style === 'sky-garden' || s.style === 'pine-crown') {
    for (let j = 0; j < 4; j++) {
      const stem = (s.access ? x - 31 : p.left + 4) + j * 4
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
    // The last dock section ends 38 px from its centre, inside the survey column.
    const posts = s.access ? [x - 32, x + 26] : [p.left + 3, p.left + p.w - 7]
    for (const j of posts) {
      const foot = base(j + 3 - x)
      for (let i = 0; i < 6; i++)
        dot(i > 0 && i < 4 ? '#b57250' : '#432e43', j + i, foot - 14, 1, base(j + i - x) - foot + 14)
      for (let k = 0; k < 3; k++) dot('#ffc277', j - 1, foot - 12 + k * 2, 8)
    }
  }
  if (s.style === 'bell-tower' && s.requiresBells) {
    // The belfry already has two columns. Inlay each with its own bell light
    // and leave the central clapper room to swing above the cartridge.
    for (const side of [-1, 1]) {
      const u = x + side * 58
      const lit = g.bells & (side === -1 ? 1 : 2)
      dot('#241c37', u - 5, y - 60, 11, 15)
      dot(lit ? '#9bffda' : '#704252', u - 3, y - 58, 7, 11)
      if (lit) emit(ctx, u, y - 53, 35, cool)
    }
  }
  if (s.tunnel != null) {
    steps(dot, x, base, s.ascent > 0, s.style || ledges[s.tunnel].style)
  } else if (s.ascent && s.access !== 'ladder') {
    const h = g.hero
    const riding = h.climbing?.access === 'lift' && h.x === s.x
    const travel = riding ? clamp(s.y - h.y, 0, s.ascent) : g.trail === s.liftTrail ? s.ascent : 0
    rigging(dot, x, y, s.ascent, s.access, travel, s.liftTrail === 'Star Rail')
    if (s.access === 'lift') emit(ctx, x, y - travel - 51, 30, gold, 0.72)
  } else if (s.ascent) {
    if (s.trail && s.style !== 'sunken-wharf' && s.ascent > 80) shaft(dot, x, y - s.ascent, s.ascent)
    for (const i of [-7, 6]) {
      dot('#231e35', x + i - 1, y - s.ascent, 4, s.ascent)
      dot('#e89b65', x + i, y - s.ascent, 2, s.ascent)
    }
    for (let j = 5; j < s.ascent; j += 9) {
      dot('#623948', x - 6, y - j, 13, 3)
      dot('#ffd599', x - 6, y - j, 13)
    }
  }
  // Small seams between the cavern mouths. Crystal Deep already paints its
  // own mineral beds and the gate and prism have their own flanking shards.
  if (seams.has(s.key) && s.door === null) {
    for (let j = 0; j < 3; j++) {
      const u = p.left + 5 + j * 4
      crystal(dot, u, base(u - x), 12 + 12 * Math.abs(S(s.id + j)))
    }
  }
  if (s.door !== null) {
    const reach = trip?.anchor.x === s.x && Math.abs(trip.anchor.y - s.y) < 16 ? trip.reach : 0
    passage(ctx, dot, s, x, y, animate ? t : 0, g.hero, reach)
  }
  if (s.bell) {
    // A low pull cord brings the mill bell within reach without putting the
    // bracket in the sweep of the sails. The east bell faces the sundial.
    const mill = s.bell === 1
    const side = mill ? -1 : 1
    const center = x + (mill ? -66 : 26)
    const post = center - x + side * 18
    const top = y - (mill ? 42 : 68)
    const lit = g.bells & s.bell
    const metal = lit ? '#a3ffe5' : '#ffc576'
    for (let i = -3; i <= 3; i++) {
      const dx = post + i
      dot(
        i === -2 ? '#bf7161' : Math.abs(i) === 3 ? '#24233f' : '#734557',
        x + dx,
        top,
        1,
        base(dx) - top,
      )
    }
    const left = center + (side === 1 ? -5 : -23)
    dot('#24233f', left, top, 29, 6)
    dot('#bf7161', left + 1, top + 1, 27, 2)
    for (let j = 0; j < 13; j++) dot('#734557', x + post - side * j - 1, top + 17 - j, 3, 3)
    dot('#241c37', center - 1, top + 6, 3, 7)
    dot(metal, center, top + 6, 1, 7)
    for (let j = 0; j < 14; j++) {
      const r = j < 3 ? 3 + j : j < 10 ? 6 : 6 + Math.floor((j - 9) / 2)
      dot('#342441', center - r - 1, top + 13 + j, 2 * r + 3)
      dot(metal, center - r, top + 13 + j, 2 * r + 1)
      dot(lit ? '#429c97' : '#b3654e', center + 1, top + 13 + j, r)
    }
    dot('#241c37', center - 9, top + 25, 19, 5)
    dot(metal, center - 8, top + 26, 17, 3)
    dot(metal, center - 1, top + 29, 3, 3)
    if (mill) {
      for (let j = 0; j < 39; j++) dot('#734557', center + j, y - 11 + S((j * Math.PI) / 38) * 3, 1, 2)
      dot(metal, x - 29, y - 14, 4, 9)
    }
    if (lit) emit(ctx, center, top + 21, 39, cool)
  }
  if ((s.cart >= 0 && !g.carts.has(s.cart)) || (s.id === summit.id && !g.restored)) {
    const locked = s.requiresBells && g.bells !== 3
    const a = locked ? y - 39 : y - (s.requiresBells ? 44 : 38) + S(t * 3) * 2
    emit(ctx, x, a + 10, 43, s.cart >= 0 ? cool : gold, 0.76)
    const color = cartridges[s.cart]?.color ?? '#ffcb79'
    dot('#241c37', x - 10, a, 21, 23)
    dot(color, x - 9, a + 1, 19, 20)
    dot('#563f62', x - 7, a + 3, 15, 3)
    dot('#151c34', x - 6, a + 8, 13, 9)
    for (let j = 0; j < 5; j++) dot('#ffe4a8', x - 6 + j * 3, a + 19, 2, 3)
    for (let j = 0; j < 7; j++) dot(color, x - 3 + j, a + 10 + ((j * (s.cart + 3)) % 5), 1, 2)
    if (s.id === summit.id) for (let j = 0; j < 16; j++) dot('#332039', x + S(j * 0.6) * 2, a + j, 2)
  }
  if (s.requiresBells) cradle(dot, x, y, base, g.bells)
  if (!animate || s.door !== null || outlets.has(s) || s.camp || s.access || s.cart >= 0 || !s.trail)
    return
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
