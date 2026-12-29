// The bell at the large mole wakes its kit. Follow the kit up the Root
// Cellar to a second, buried bell. The prism can then light the far bank.
import { contour } from '@hermretro/hermatic-engine/physics/collision'
import { brush } from '../../art/brush.js'
import { remember } from '../adventure/tools.js'
import { bell } from '../adventure/fair.js'
import { jewel } from '../adventure/pocket.js'
import { halo } from '../scenery/light.js'
import { colony, kit, passage, basket } from './hearths.js'

export const keys = ['hearth-row', 'lamp-bridge', 'market-lamps']
const [dug, span, warm] = keys
const { abs, sin, round, max } = Math
const chime = 2536,
  lens = 2210,
  loft = -214

// These foundations share the exact cross-section and checkpoint logic
// of the existing stair of clay shelves. The low street never closes.
export function build(districts) {
  const site = districts.get('burrows')
  const cut = site.passages.find((p) => p.id === 'nursery')
  function deck(name, a, z, v, secret) {
    const y = cut.datum + v
    const w = contour(
      [
        [cut.start + a, y],
        [cut.start + z, y],
      ],
      {
        id: 'nursery-' + name,
        site,
        cut,
        index: cut.steps.length,
        trail: cut.name,
        living: true,
        secret,
      },
    )
    cut.steps.push(w)
  }
  deck('scoop', 2551, 2687, -169, dug)
  deck('loft', 2421, 2515, loft, dug)
  deck('hearth', 2044, 2233, loft, dug)
  deck('bridge', 2233, 2421, loft, span)
}

export function updateBelow(g, cut) {
  const h = g.hero
  const x = h.x - cut.start
  if (
    g.echo?.at === g.time &&
    g.finds.has('mole-run') &&
    Math.hypot(x - chime, h.y - cut.datum + 125) < 76
  )
    remember(g, dug)
  // The chasm is wider than a running jump. The high window on the
  // other bank only lines up with the western edge of the loft.
  const beam = g.beam
  if (
    g.finds.has(dug) &&
    beam?.at === g.time &&
    abs(beam.y - cut.datum - loft + 21) < 15 &&
    beam.x >= cut.start + lens &&
    beam.end <= cut.start + lens
  )
    remember(g, span)
  if (g.finds.has(span) && h.ground?.id === 'nursery-hearth' && x < 2156) remember(g, warm)
}

function near(g, cut, b) {
  return abs(g.hero.x - cut.start - 2280) < b.ctx.canvas.width / 2 + 602
}

export function backBelow(b, g, cut, c, t) {
  if (!near(g, cut, b)) return
  b.ctx.save()
  b.ctx.translate(cut.start, cut.datum)
  colony(b, c, g, t, g.finds.has(dug), g.finds.has(span), g.finds.has(warm))
  b.ctx.restore()
}

function guide(b, g, t, start) {
  const woke = g.finds.has('mole-run')
  if (!woke) {
    // From the east, the muffled second bell sends a ripple of loose
    // earth back towards the large mole. Little tracks remain at rest.
    const ago = g.echo && abs(g.echo.x - start - chime) < 78 ? g.time - g.echo.at : Infinity
    for (const [u, h] of [
      [2070, -42],
      [2255, -83],
      [2449, -125],
    ]) {
      for (let i = 0; i < 4; i++) {
        const a = u + i * 8
        const toss = g.reduced ? 0 : max(0, 1 - abs((chime - a) / 175 - ago) * 5)
        b.disk(toss > 0 ? '#f3b76e' : '#855052', a, h - 2 - 9 * toss, 3, i % 2 ? 1 : 2)
      }
    }
    // A loose stock bell on the right of the adult's excavation.
    b.d('#6c4151', 1887, 76, 4, 68)
    b.d('#46273c', 1878, 76, 23, 5)
    b.d('#9d625c', 1888, 81, 2, 12)
    bell(b, 1889, 103, 1.25)
    return
  }
  // A signal travels to the next refuge. Interrupted journeys and
  // reduced motion always leave fresh spoil and a visible destination.
  const trail = [
    [1910, 144],
    [2010, -42],
    [2150, -42],
    [2188, -83],
    [2380, -83],
    [2412, -125],
    [2503, -125],
  ]
  const age = g.reduced ? Infinity : g.time - (g.foundAt['mole-run'] ?? -20)
  let u = max(0, age - 0.25) * 121
  for (let i = 1; i < trail.length; i++) {
    const [x, y] = trail[i - 1],
      [z, v] = trail[i]
    const length = Math.hypot(z - x, v - y)
    if (u < length) {
      const p = u / length
      const arc = y === v ? 0 : sin(p * Math.PI) * 34
      const a = x + (z - x) * p,
        h = y + (v - y) * p - arc
      // The first climb is through the earth, where only the soil moves.
      if (i === 1) {
        const earth = 144 - (max(0, a - 1902) * 136) / 164
        for (let j = 0; j < 7; j++)
          b.disk('#9d625c', a - j * 3, earth - 2 - abs(sin(j + t * 13)) * 6, 3, 2)
      } else kit(b, a, h, 1, t, true)
      return
    }
    u -= length
    if (i % 2 === 0)
      for (let j = 0; j < 4; j++) {
        const a = z - 42 + j * 9
        b.disk('#ad6953', a, v - 2, j % 2 ? 3 : 2, j % 2 ? 2 : 3)
      }
  }
  if (!g.finds.has(dug)) kit(b, 2503, -125, 1, t, false)
}

export function drawBelow(b, g, cut, c, t) {
  if (!near(g, cut, b)) return
  const opened = g.finds.has(dug),
    joined = g.finds.has(span)
  const { ctx, d, disk } = b
  ctx.save()
  ctx.translate(cut.start, cut.datum)
  guide(b, g, t, cut.start)
  if (!opened) {
    d(c.ink, chime - 2, -178, 5, 22)
    d(c.face, chime, -178, 2, 21)
    bell(b, chime, -149, 1.5, g.finds.has('mole-run'))
  } else {
    for (const w of cut.steps) {
      if (!w.living || !g.finds.has(w.secret)) continue
      const a = w.left - cut.start,
        z = w.right - cut.start
      passage(b, c, a, z, w.top - cut.datum, w.secret === span)
    }
    const h = loft - 21
    d(c.ink, lens - 4, h, 9, 21)
    d(c.face, lens - 1, h, 3, 19)
    jewel(b, lens, h, 10, joined)
    if (joined) halo(ctx, lens, h, 32, c.glow)
    if (!g.reduced) {
      const age = g.time - (g.foundAt[dug] ?? -10)
      if (age < 0.9)
        for (let i = 0; i < 27; i++) {
          const x = chime + sin(i * 4) * (22 + age * 128)
          const y = -138 - (72 + (i % 4) * 10) * Math.sin((age * Math.PI) / 0.9)
          disk(i % 3 ? c.stone : c.glow, x, y, (1 - age) * 4)
        }
    }
  }
  ctx.restore()
}

// Descendants of the small light bulbs under the town are carried
// up to the seed exchange. Suspend them from the existing eave.
export function draw(ctx, g, site, ox, oy, W, t) {
  if (site.id !== 'burrows' || !g.finds.has(warm)) return
  const house = site.homes.find((p) => p.plan === 'seed')
  const x = house.x - ox,
    y = round(house.y) - oy
  if (x + 180 < 0 || x - 180 > W) return
  const b = brush(ctx)
  for (const side of [-1, 1]) {
    const at = x + side * 112,
      height = y - 73
    basket(b, at, height, t + side)
  }
}
