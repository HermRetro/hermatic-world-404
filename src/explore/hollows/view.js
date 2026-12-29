import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { lookout } from './echoes.js'
import { brush } from '../../art/brush.js'
import { hull, limb } from '../../lands/kit/behind/marks.js'
import { traces } from '../adventure/pocket.js'
import { horizon } from './horizon.js'
import { backstreet, scenes } from './streets.js'
import { interiorSpan, openingArt, dark, blue, fire, hot } from './marks.js'
import { chamber, level, currents, available, farWall } from './travel.js'
import { routeOpen, sections } from './paths.js'
const { sin, round, abs } = Math
const surfaces = {
  cage: ['#ab6650', hot],
  mill: ['#905952', hot],
  pipe: ['#407186', blue],
  raft: ['#a96946', hot],
  stone: ['#4c465d', '#ceab85'],
  bark: ['#805044', '#dbe780'],
  root: ['#704357', '#eba581'],
  cap: ['#ae5140', '#ffb47e'],
  flower: ['#ac4368', '#ffe3ac'],
  ice: ['#516ea0', '#c1f5ff'],
  crystal: ['#9276bf', blue],
  ore: ['#504363', '#e09070'],
  film: ['#924946', hot],
  tile: ['#834555', '#ffba91'],
  paper: ['#747b9e', '#fcf0cd'],
  awning: ['#a35154', '#ffc399'],
  iron: ['#754656', fire],
}

function structure(b, w, l, r, active) {
  const { disk, d, line } = b
  const { kind: k, left: a, right: z } = w
  const m = (a + z) / 2,
    y = round(w.surface(m))
  const [c, rim] = surfaces[k]
  if (w.bed) return
  if (!active && k !== 'crystal' && k !== 'flower') return
  if (k === 'bark') {
    const dir = m < 548 ? 1 : -1
    const start = dir === 1 ? a : z
    const u = w.surface(start)
    const trunk = start - 53 * dir
    const branch = [
      [trunk, u + 153, 37],
      [start + 26 * dir, u + 59, 25],
      [m, y + 16, 14],
      [start + (z - a) * 0.93 * dir, w.surface(start + (z - a) * 0.93 * dir) + 4, 3],
    ]
    limb(b, dark, branch, 4)
    limb(b, '#482738', branch)
    limb(
      b,
      '#68403b',
      branch.map(([x, v, h]) => [x, v - h * 0.46, h * 0.35]),
    )
    limb(b, '#231931', [
      [trunk - 8, -430, 25],
      [trunk - 21, u + 66, 47],
      [trunk, u + 173, 43],
      [trunk - 28, 1170, 53],
    ])
    for (let k = 0; k < 5; k++)
      limb(b, k % 2 ? '#45283a' : '#372234', [
        [trunk - 34 + 10 * k, -420, 3],
        [trunk - 40 + 10 * k, u + 66, 5],
        [trunk - 21 + 10 * k, u + 173, 5],
        [trunk - 44 + 10 * k, 1164, 1],
      ])
    for (let j = 0; j < 9; j++) {
      const x = m - 19 + j * 7
      d('#436352', x, w.surface(x) + 8, 2, 16 + 17 * sin(j * 6.71))
    }
  } else if (k === 'cap' || k === 'flower') {
    // Root each blossom in the branch below it. Caps grow up from
    // the cave floor, so no stalk ends mid-air above the next landing.
    const start = { bud1: [380, 740], bud2: [294, 396], bud3: [703, 307], sprout: [591, 1041] }[
      w.key
    ] ?? [m + 31, 1056]
    const h = start[1] - y
    const stem = Array.from({ length: 17 }, (_, i) => {
      const u = i / 16
      const bend = (k === 'cap' ? 8 : 17) * sin(Math.PI * u * 2) * sin(Math.PI * u)
      return [m + (start[0] - m) * u * u - bend, y + h * u, 4 + 9 * u]
    })
    limb(b, '#14233a', stem, 2)
    limb(b, k === 'cap' ? '#60404a' : '#36524a', stem)
    limb(
      b,
      k === 'cap' ? '#9d6253' : '#6e9457',
      stem.map(([x, y, r]) => [x - r * 0.4, y, r * 0.26]),
    )
    if (k === 'flower') {
      for (const j of [-1, 1]) {
        const [x, v] = stem[j < 0 ? 6 : 9]
        limb(b, '#365d4e', [
          [x, v, 3],
          [x + 17 * j, v - 12, 8],
          [x + 31 * j, v - 17, 7],
          [x + 48 * j, v - 20, 1],
        ])
        line('#699351', x, v, x + 17 * j, v - 11)
        line('#699351', x + 17 * j, v - 11, x + 44 * j, v - 19)
      }
    }
    if (k === 'cap') {
      disk('#602e42', m, y + 8, (z - a) / 2, 8)
      for (let j = 0; j < 9; j++) line('#a05752', m, y + 27, a + 6 + (j * (z - a - 12)) / 8, y + 7, 2)
    } else
      for (let j = -2; j <= 2; j++) {
        const x = m + (active ? j * 22 : j * 4)
        disk('#762e5a', x, y + (active ? 12 : 1), active ? 20 : 7, active ? 11 : 20 - abs(j) * 4)
        disk(c, x, y + (active ? 8 : 1), active ? 17 : 5, active ? 8 : 17 - abs(j) * 4)
      }
  } else if (k === 'ice' || k === 'crystal') {
    if (k === 'ice') {
      // Snow rests on staggered rock faces. The refracted path is the
      // only set of facets with light passing through both sides.
      const foot = y + 198
      const offset = ((w.left % 3) - 1) * 22
      hull(b, '#283858', [
        [a, w.surface(a) + 2],
        [z, w.surface(z) + 2],
        [z - 17, y + 37],
        [m + offset + 25, y + 87],
        [m + offset + 14, foot],
        [m - 29, foot],
        [m - 49, y + 83],
        [a + 19, y + 48],
      ])
      hull(b, '#3c5481', [
        [a + 3, w.surface(a) + 5],
        [m + 8, y + 8],
        [m - 37, y + 110],
        [a + 21, y + 43],
      ])
      for (let i = 0; i < 5; i++)
        line('#384e75', m - 21 + i * 8, y + 36, m - 33 + i * 9, y + 136 + 26 * sin(i))
      for (let i = 0; i < 36; i++) d('#283858', m - 30 + offset * 0.5, foot + i * 2, 62 - i * 1.7, 2)
    }
    for (let j = a; j < z - 16; j += 19) {
      const top = w.surface(j)
      const bottom = top + 19 + abs(sin(j * 39)) * 37
      hull(b, active ? '#283458' : '#55619e55', [
        [j, top + 2],
        [j + 21, top + 3],
        [j + 6, bottom],
      ])
      line(active ? c : '#7088a85e', j + 3, top + 2, j + 6, bottom - 6, 2)
    }
  } else if (k === 'cage') {
    const ledge = level(sections.get(w.hollow), 'notch')
    for (const x of [a + 5, z - 7]) {
      const ceiling = round(ledge.surface(x)) + 8
      d(dark, x - 2, ceiling, 6, y - ceiling)
      d(c, x, ceiling, 2, y - ceiling)
      d(dark, x - 7, ceiling, 15, 5)
      d(c, x - 6, ceiling + 1, 13, 2)
      for (let j = 0; j < 6 && y - j * 10 > ceiling + 4; j++) d(c, x - 4, y - j * 10, 10, 2)
    }
    // Open lifting cradle. Its old roof swept straight through
    // the upper stop and read as a second, unwalkable platform.
    d(dark, a, y - 15, z - a, 3)
    d('#5b3b4b', a, y - 14, z - a)
    for (const x of [a + 5, z - 7]) {
      disk(dark, x, y - 24, 7)
      disk(fire, x, y - 24, 4)
      disk(hot, x, y - 24, 2)
      line('#6a4655', x, y - 21, x + (x < m ? 17 : -17), y, 3)
    }
  } else if (k === 'raft') {
    for (let j = a + 9; j <= z - 8; j += 17) {
      disk(dark, j, y + 8, 9)
      disk(c, j, y + 8, 7)
      disk('#593c46', j, y + 8, 3)
    }
  } else if (k === 'film') {
    d(dark, a, y + 6, z - a, 15)
    for (let j = a + 5; j < z - 10; j += 15) d('#9c685c', j, y + 12, 8, 4)
    for (const x of [a + 11, z - 11]) {
      d('#291932', x - 4, y + 13, 8, 80)
      line('#2b1b32', x, y + 41, x + (x < m ? 24 : -24), y + 15, 4)
      disk(dark, x, y + 14, 10)
      disk('#ab6753', x, y + 14, 7)
      disk('#292039', x, y + 14, 4)
    }
  } else if (k === 'paper') {
    // Folded edges of suspended proofs, clipped to the drying line.
    // On the viaduct the sheet is pinned flat over the shop windows.
    const fold = w.key === 'edge' ? 13 : Math.min(32, (z - a) / 4)
    hull(b, '#424267', [
      [a, y + 4],
      [m + 2, y + fold],
      [z, y + 5],
      [m + 8, y + 13],
    ])
    hull(b, '#c9b9ac', [
      [a, y + 5],
      [m + 3, y + fold - 4],
      [m - 9, y + 8],
    ])
    hull(b, '#807295', [
      [z, y + 5],
      [m + 4, y + fold],
      [m + 16, y + 8],
    ])
    for (const x of [a + 6, z - 7]) {
      d('#35243e', x, -415, 1, y + 415)
      d('#703952', x - 2, y - 5, 5, 13)
      d('#ffc479', x - 1, y - 4, 2, 4)
    }
  } else if (k === 'awning') {
    for (const x of [a + 7, z - 9]) {
      const v = round(w.surface(x))
      d('#19152e', x - 2, -388, 4, v + 390)
      d('#754557', x, -388, 1, v + 390)
      disk(dark, x, v - 3, 5)
      disk('#cf895d', x, v - 3, 2)
    }
    for (let j = a + 5; j < z - 4; j += 10) {
      const v = w.surface(j) + 9
      disk((j - a) % 20 === 5 ? '#7f354b' : '#a76650', j, v, 5, 5)
    }
  } else if (k === 'iron') {
    if (w.hollow === 'sign') {
      for (const x of [a + 18, z - 18]) {
        d('#191831', x - 3, y + 20, 7, Math.max(1, 478 - y))
        d('#614050', x, y + 21, 1, Math.max(1, 464 - y))
        line(dark, x, y + 48, x + (x < m ? 28 : -28), y + 17, 4)
      }
    }
    for (let j = a + 3; j < z - 20; j += 21) {
      line(c, j, y + 5, j + 11, y + 16, 2)
      line(c, j + 11, y + 16, j + 20, y + 5, 2)
    }
    d(dark, a, y + 16, z - a, 4)
  } else if (k !== 'tile') {
    for (const j of [a + 12, z - 12]) {
      const v = round(w.surface(j))
      d(dark, j - 4, v, 10, Math.max(32, 1180 - v))
      d('#442f47', j, v, 4, Math.max(32, 1180 - v))
      line(dark, j, v + 46, j + (j < m ? 36 : -36), v + 4, 5)
      d(c, j - 5, v + 15, 12, 4)
    }
  }
  if (!active && k !== 'flower')
    for (let i = Math.max(l, a); i < Math.min(z, r); i += 12) d(rim + '66', i, w.surface(i), 5)
}

function trim(b, w, l, r) {
  const { d } = b
  const [face, light] = surfaces[w.kind]
  const organic = ['root', 'bark', 'stone', 'ice', 'ore', 'cap'].includes(w.kind)
  for (let x = Math.max(l, w.left); x <= Math.min(w.right, r); x++) {
    const y = round(w.surface(x))
    const tooth = organic ? round(2 * sin(x * 0.211) + 2 * sin(x * 5)) : 0
    const depth = w.bed ? 20 : 8
    d(dark, x, y, 1, w.bed ? 445 : depth + tooth + 2)
    if (w.bed) {
      const seam = 22 + tooth + 9 * sin(x * 0.023)
      d('#262139', x, y + 10, 1, seam)
      if (organic) {
        const fleck = sin(x * 26.71) + sin(x * 2.13)
        if (fleck > 1.52) d('#3b3046', x, y + seam + 3, 2, 2)
        if (x % 21 === 0) d('#463548', x, y + 14, 2, 4 + 3 * sin(x))
      } else {
        const joint = x % 31 === 0
        d(joint ? dark : '#42283f', x, y + 11, 1, 8)
        if (x % 31 === 4) d('#975554', x, y + 13, 2, 2)
      }
    }
    d(face, x, y + 1, 1, (w.bed ? 10 : 5) + tooth)
    d(light, x, y, 1, 2)
    if (organic && sin(x * 132) > 0.74) d(light, x, y - 2, 1, 3)
    if (!organic && x % 19 === 1) d(dark, x, y + 2, 1, 5)
  }
}

// Tree limbs and their stems are static. Keep a single painted cross
// section and invalidate it only when a branch actually changes.
let tree
function trunks(ctx, g, r, l, u, W, H) {
  const key = Number(g.finds.has('pollen')) + 2 * Number(g.finds.has('mole-run'))
  if (tree?.key !== key) {
    const page = canvas(r.width + 340, 1640)
    const c = page.getContext('2d')
    c.translate(170, 405)
    const b = brush(c)
    for (const w of r.floors)
      if (w.key !== 'nursery' || routeOpen(g, w)) structure(b, w, -170, r.width + 170, routeOpen(g, w))
    tree = { key, page }
  }
  ctx.drawImage(tree.page, l + 170, u + 405, W, H, l, u, W, H)
}
export function interiors(ctx, g, l, u, W, H, t) {
  const b = brush(ctx),
    r = chamber(g),
    right = l + W
  ctx.save()
  ctx.translate(-l, -u)
  horizon(b, g, t, l, u, W, H)
  backstreet(b, g, t)

  const floors = available(g).filter(
    (w) =>
      w.left < right + 80 &&
      w.right > l - 80 &&
      (['bark', 'paper', 'awning', 'cage'].includes(w.kind) || w.top < u + H + 142) &&
      (w.bottom > u - 362 || w.kind === 'bark' || ['mill', 'pipe', 'ore', 'iron'].includes(w.kind)),
  )
  if (r.id === 'tree') trunks(ctx, g, r, l, u, W, H)
  for (const p of r.doors) {
    if (p.x < l - interiorSpan || p.x > right + interiorSpan) continue
    if (p.x > farWall(g)) continue
    openingArt(b, p, g, t, level(r, p.foot))
  }
  if (r.id !== 'tree') for (const w of floors) structure(b, w, l, right, routeOpen(g, w))
  scenes(b, g, t)
  lookout(b, g, t)
  for (const [x, span, base, top] of currents(g)) {
    for (let i = 0; i < (base - top) / 10; i++) {
      const y = base - ((i * 71 + t * 72) % (base - top)),
        X = x + sin(i * 4 + t) * span * 0.73
      b.d(i % 3 ? blue + '91' : hot, X, y, 2, i % 3 ? 7 : 2)
      if (!(i % 3)) b.line(hot, X, y, X + 3, y + 3)
    }
  }
  for (const w of floors) if (routeOpen(g, w)) trim(b, w, l, right)
  traces(b, g, t)
  ctx.restore()
}
export function iris(ctx, g, pos, W, H) {
  if (!g.iris || g.reduced) return
  const r = abs(g.iris.age - 0.26) * 4.1 * Math.hypot(W, H)
  ctx.fillStyle = dark
  ctx.beginPath()
  ctx.rect(0, 0, W, H)
  ctx.moveTo(pos.x + r, pos.y - 19)
  ctx.arc(pos.x, pos.y - 19, r, 0, Math.PI * 2, true)
  ctx.fill('evenodd')
}
