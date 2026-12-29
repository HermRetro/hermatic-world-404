import { contour } from '@hermretro/hermatic-engine/physics/collision'

import { brush } from '../../art/brush.js'
import { limb, smooth } from '../../lands/kit/behind/marks.js'
import { moth } from '../inside/hollow.js'
import { cedar, heartwood, sprig } from '../scenery/boughs.js'
import { halo } from '../scenery/light.js'
import { palette } from '../scenery/palettes.js'
import { woodcut } from '../scenery/woodcut.js'
import { lineOf } from '../life/craft.js'

const { sin, cos, round, min } = Math
const husk = '#1e223c',
  mint = '#a5f4cd',
  gold = '#ffcd7e'

export const keys = ['silk-roost', 'silk-brood']
const [turn, brood] = keys
const settle = 1.4
const elapsed = (g, key) => (g.reduced ? Infinity : g.time - (g.foundAt[key] ?? -100))

// The climbing route follows the outer grain of the Lantern Tree.
// Sag is part of the silk's contact line, even at the tips.
export function build(districts) {
  const site = districts.get('whispering-pines')
  const x = site.left
  function sling(trail, a, z, y, sag, secret, opens = null) {
    const samples = []
    for (let i = 0; i <= 12; i++) {
      const u = i / 12
      samples.push([x + a + (z - a) * u, y + 4 * u * (1 - u) * sag])
    }
    const w = contour(samples, {
      id: 'silk-' + a,
      trail,
      site,
      secret,
      opens,
      living: true,
      support: site.floor,
    })
    site.path.geometry.push(w)
    site.journey.decks.push(w)
    return w
  }
  site.grove = [
    sling('Cradle Thread', 5432, 5526, -271, 6, 'silk'),
    sling('Needle Eye', 5562, 5665, -316, 4, 'silk', turn),
    sling('Second Spindle', 5438, 5520, -361, 6, turn),
    sling('The Night Nursery', 5262, 5399, -405, 4, turn),
    sling('Moth Crossing', 5110, 5219, -362, 9, brood),
  ]
}

// The brood opens one cocoon at a time in the quiet. Running or jumping
// startles them, but never retracts an existing length of silk.
export function update(g, dt) {
  if (!g.site.grove || g.finds.has(brood)) return
  if (g.hero.ground !== g.site.grove[3] || Math.abs(g.hero.vx) > 1) {
    g.brooding = 0
    return
  }
  g.brooding = (g.brooding ?? 0) + dt
  if (g.brooding >= settle) {
    g.finds.add(brood)
    g.foundAt[brood] = g.time
  }
}

// A sheltering fork, behind Fox Track all the way to the forest floor.
// The ends of its three dead twigs hold the outside eyelets of the web.
function twig(b, c, ...points) {
  limb(b, c.shade, points, 2)
  limb(b, c.wood, points)
  limb(
    b,
    c.grain,
    points.map(([x, y, r]) => [x - r * 0.56, y, r * 0.24]),
  )
}
const trees = new WeakMap()
function fir(p) {
  const cut = woodcut(384, 576, 3197, -5450, 490)
  const b = cut.b
  const c = cedar(p)
  twig(
    b,
    c,
    [5697, -160, 18],
    [5658, -196, 14],
    [5627, -216, 14],
    [5576, -231, 12],
    [5557, -245, 10],
    [5542, -265, 8],
    [5534, -299, 6],
    [5538, -355, 4],
    [5546, -389, 1],
  )
  twig(b, c, [5532, -269, 6], [5550, -318, 3], [5551, -341, 1])
  twig(b, c, [5535, -333, 4], [5522, -354, 2], [5527, -375, 1])
  twig(b, c, [5691, -255, 10], [5679, -276, 8], [5668, -322, 4], [5679, -349, 1])
  twig(b, c, [5698, -262, 14], [5711, -328, 10], [5745, -354, 5], [5801, -374, 1])
  for (let y = 60; y >= -450; y--) {
    const u = (y + 450) / 510
    const x = round(5701 + 10 * sin(y * 0.022) - 35 * (1 - u) ** 6)
    const flare = 22 * smooth((y + 47) / 71)
    heartwood(b.d, p, x, y, round(3 + 19 * u ** 0.7 + flare), y + 774)
  }
  for (const [x, y, side, k] of [
    [5670, -449, 1, 0.52],
    [5670, -446, -1, 0.46],
    [5672, -438, -1, 0.72],
    [5670, -433, 1, 0.82],
    [5675, -425, -1, 1.12],
    [5677, -419, 1, 1.15],
    [5680, -409, 1, 0.95],
    [5682, -402, -1, 0.95],
    [5686, -378, 1, 1.24],
    [5689, -360, -1, 0.72],
    [5754, -360, 1, 0.93],
    [5796, -371, 1, 0.54],
    [5546, -389, -1, 0.87],
    [5543, -384, 1, 0.57],
    [5526, -374, -1, 0.91],
    [5524, -360, -1, 0.55],
    [5533, -300, 1, 0.58],
    [5557, -242, -1, 0.7],
    [5643, -196, -1, 0.92],
  ])
    sprig(b, c, x, y, side, k)
  return cut.finish()
}

export function back(ctx, g, site, ox, oy, W) {
  const x = site.left + 5450 - ox,
    y = -490 - oy
  if (!site.grove || x > W + 250 || x < -384 || y > ctx.canvas.height + 10 || y < -576) return
  const p = palette(site, g.night)
  if (!trees.has(p)) trees.set(p, fir(p))
  ctx.drawImage(trees.get(p), x, y)
  bower(ctx, p, site.left - ox, -oy)
}

const ties = [
  [
    [5378, -336],
    [5534, -308],
  ],
  [
    [5551, -336],
    [5678, -347],
  ],
  [
    [5375, -394],
    [5545, -385],
  ],
  [
    [5247, -441],
    [5381, -433],
  ],
  [
    [5083, -397],
    [5247, -441],
  ],
]

// A continuous bright selvage is a landing. The finer suspension threads
// stay dark and tilt well away from the walking line.
function hammock(b, deck, i) {
  const a = deck.left - deck.site.left,
    z = deck.right - deck.site.left
  const { d, disk } = b
  for (const [j, [x, y]] of ties[i].entries()) {
    const u = j ? z : a
    lineOf(b, '#497f80', x, y, u, deck.top, 3, 2)
    lineOf(b, '#65958d', x, y, u + (j ? -14 : 14), deck.top + 3, 6)
    disk('#2d565d', x, y, 4)
    d(mint, x - 1, y - 1, 3, 2)
  }
  for (let x = a; x <= z; x++) {
    const u = x - a
    const y = round(deck.surface(x + deck.site.left))
    const v = sin((Math.PI * u) / (z - a))
    const h = round(6 + v * (i === 3 ? 16 : 5) + 2 * sin(u * 0.42) ** 2)
    d(husk, x, y, 1, h + 2)
    d('#285866', x, y + 1, 1, h - 1)
    d('#4a9b8a', x, y + 2, 1, h * 0.49)
    d('#82d1ae', x, y + 2 + v * (h * 0.39) * sin(u * 0.5) ** 2)
    if (u % 11 < 3) d('#73b9a3', x, y + h - 3, 1, 2)
    d(mint, x, y, 1, 2)
    if (u % 13 < 3) d('#fff3b5', x, y)
    if (u % 23 === 11) {
      const end = y + h + 3 + sin(x * 0.49) * 3
      d('#498b80', x, y + h, 1, end - y - h)
      disk(mint, x, end, 1, 2)
    }
  }
}

// The mother winds her hammocks into a living branch of the host tree.
// Stamp the web once per strand, leaving only the brood and motes in motion.
const webs = new WeakMap()
function web(ctx, deck, i) {
  const a = deck.left - deck.site.left,
    z = deck.right - deck.site.left
  const [[x1, y1], [x2, y2]] = ties[i]
  const x = min(x1, a) - 6,
    y = min(y1, y2) - 6
  if (!webs.has(deck)) {
    const cut = woodcut(Math.max(x2, z) + 6 - x, deck.top + 44 - y, 305 + i, -x, -y)
    hammock(cut.b, deck, i)
    webs.set(deck, cut.finish())
  }
  ctx.drawImage(webs.get(deck), x, y)
}

const branches = new WeakMap()
function bower(ctx, p, x, y) {
  if (!branches.has(p)) {
    const cut = woodcut(240, 180, 410, -5200, 500)
    const b = cut.b,
      c = cedar(p)
    twig(
      b,
      c,
      [5324, -348, 18],
      [5353, -377, 13],
      [5375, -398, 10],
      [5382, -416, 7],
      [5381, -433, 6],
      [5368, -453, 5],
      [5352, -461, 4],
      [5318, -465, 4],
      [5285, -461, 3],
      [5260, -455, 2],
      [5247, -441, 1],
    )
    for (const [x, y, s, k] of [
      [5364, -456, 1, 0.88],
      [5380, -436, 1, 0.57],
      [5351, -462, -1, 0.44],
      [5328, -464, 1, 0.61],
      [5300, -464, -1, 0.64],
      [5260, -455, -1, 0.88],
      [5247, -441, -1, 0.43],
    ])
      sprig(b, c, x, y, s, k)
    branches.set(p, cut.finish())
  }
  ctx.drawImage(branches.get(p), x + 5200, y - 500)
}

function motes(b, deck, t, age) {
  const a = deck.left - deck.site.left,
    z = deck.right - deck.site.left
  const { d } = b

  for (let j = 0; j < 15; j++) {
    const x = a + (z - a) * ((j * 0.37) % 1)
    const y = deck.surface(x + deck.site.left) - age * (22 + j)
    d(j % 2 ? gold : mint, x + sin(j * 2 + t * 5) * 4, y, 2, 2)
  }
}

// The opened envelopes and smaller, free-flying moths persist after
// leaving the area. The unhurried reveal also works with motion off.
function nursery(b, g, t) {
  const { ctx, d, disk } = b
  const free = g.finds.has(brood)
  const calm = free ? 1 : min(1, (g.brooding ?? 0) / settle)
  for (let i = 0; i < 3; i++) {
    const x = 5286 + i * 32,
      y = -435 - 9 * (i % 2)
    const ready = calm >= (i + 1) / 3
    d(husk, x - 1, -461, 3, y + 461)
    d('#94bd93', x, -461, 1, y + 461)
    disk(husk, x, y, 11, 15)
    disk('#894a52', x, y, 9, 13)
    for (let j = -10; j <= 10; j += 4) {
      const w = round(8 * Math.sqrt(1 - (j / 13) ** 2))
      d(ready ? mint : gold, x - w, y + j, w * 2, 2)
    }
    if (ready) {
      disk('#372039', x, y + 2, 5, 9)
      halo(ctx, x, y, 36, mint)
    }
    if (!free) continue
    const lift = smooth((elapsed(g, brood) - i * 0.18) / 1.1)
    if (!lift) continue
    const u = x + lift * sin(t * 0.91 + i * 2) * 11,
      v = y - lift * (64 - 10 * cos(t * 1.7 + i * 3))
    const w = round(1 + lift * (4 + 2 * sin(i + 8 * t)))
    for (const q of [-1, 1]) {
      disk('#356d68', u + q * w, v - 3, w + 1, 5)
      disk(mint, u + q * w, v - 4, w, 4)
      disk(gold, u + q * w * 0.68, v + 2, w * 0.61, 4)
      d(husk, u + q * (w + 1), v - 5, 2, 2)
    }
    disk(husk, u, v, 2, 5)
    d(gold, u - 1, v - 4, 2, 4)
    halo(ctx, u, v, 24, mint)
  }
}

function guide(ctx, g, site, t) {
  const stage = smooth((elapsed(g, 'silk') - 0.1) / 2.5)
  const home = g.finds.has(turn) ? smooth(elapsed(g, turn) / 2.4) : 0
  const west = g.finds.has(brood) ? smooth(elapsed(g, brood) / 2.1) : 0
  // Stay in sight at the split husk. Then fly ahead to the far landing.
  const lead = smooth((g.hero.x - site.left - 5375) / 80)
  const lift = stage * (1 - home) * (1 - lead)
  const x = 5286 + stage * (317 + sin(t * 0.71) * 35) - lift * 131 - home * 161 - west * 283
  const y = -287 - stage * (107 + 10 * sin(t * 2.1)) + lift * 52 - home * 62 + west * 6
  halo(ctx, x, y, 100, mint)
  moth(ctx, x, y, round(smooth(elapsed(g, 'silk') / 0.56) * (7 + 5 * sin(t * 5))))
}

export function draw(ctx, g, site, ox, oy, W, t) {
  if (
    !site.grove ||
    !g.finds.has('silk') ||
    ox > site.left + 5780 ||
    ox + W < site.left + 4950 ||
    oy > -192 ||
    oy + ctx.canvas.height < -637
  )
    return
  ctx.save()
  ctx.translate(site.left - ox, -oy)
  const b = brush(ctx)

  for (const [i, w] of site.grove.entries()) {
    if (!g.finds.has(w.secret)) continue
    const age = elapsed(g, w.secret)
    web(ctx, w, i)
    if (age < 1.4) motes(b, w, t, age)
  }
  if (g.finds.has(turn)) nursery(b, g, t)
  guide(ctx, g, site, t)
  ctx.restore()
}
